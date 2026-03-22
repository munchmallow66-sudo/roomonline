"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { motion, AnimatePresence } from "framer-motion";
import { bookingSchema, BookingInput } from "@/lib/validations";
import { Room } from "@/types";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Separator } from "@/components/ui/separator";
import {
  AlertCircle,
  Loader2,
  Calendar,
  Clock,
  Building2,
  Users,
  CheckCircle2,
  ArrowRight,
  ArrowLeft,
  Info,
  XCircle,
  Sparkles,
} from "lucide-react";
import { toast } from "@/components/ui/use-toast";
import { cn } from "@/lib/utils";
import { format, addDays, isWeekend, isSameDay } from "date-fns";

interface ExistingBooking {
  id: string;
  startTime: string;
  endTime: string;
  status: string;
}

const steps = [
  { number: 1, title: "Select Room", icon: Building2, description: "Choose a meeting room" },
  { number: 2, title: "Choose Date", icon: Calendar, description: "Pick your date" },
  { number: 3, title: "Pick Time", icon: Clock, description: "Select time slot" },
];

export default function BookingPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const preselectedRoomId = searchParams.get("roomId");
  const preselectedDate = searchParams.get("date");
  const preselectedStartTime = searchParams.get("startTime");

  const [rooms, setRooms] = useState<Room[]>([]);
  const [selectedRoom, setSelectedRoom] = useState<Room | null>(null);
  const [existingBookings, setExistingBookings] = useState<ExistingBooking[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isCheckingAvailability, setIsCheckingAvailability] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [step, setStep] = useState(1);

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    formState: { errors },
  } = useForm<BookingInput>({
    resolver: zodResolver(bookingSchema),
    defaultValues: {
      roomId: preselectedRoomId || "",
      date: preselectedDate || "",
      startTime: preselectedStartTime || "",
      endTime: "",
    },
  });

  const selectedRoomId = watch("roomId");
  const selectedDate = watch("date");
  const selectedStartTime = watch("startTime");
  const selectedEndTime = watch("endTime");

  useEffect(() => {
    fetchRooms();
  }, []);

  useEffect(() => {
    if (selectedRoomId) {
      const room = rooms.find((r) => r.id === selectedRoomId);
      setSelectedRoom(room || null);
    }
  }, [selectedRoomId, rooms]);

  useEffect(() => {
    if (selectedRoomId && selectedDate) {
      fetchExistingBookings();
    }
  }, [selectedRoomId, selectedDate]);

  const fetchRooms = async () => {
    try {
      setIsLoading(true);
      const response = await fetch("/api/rooms?status=AVAILABLE");
      if (!response.ok) throw new Error("Failed to fetch rooms");
      const data = await response.json();
      setRooms(data);
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to load rooms",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const fetchExistingBookings = async () => {
    if (!selectedRoomId || !selectedDate) return;
    try {
      setIsCheckingAvailability(true);
      const response = await fetch(`/api/bookings/check-availability?roomId=${selectedRoomId}&date=${selectedDate}`);
      if (!response.ok) throw new Error("Failed to fetch bookings");
      const data = await response.json();
      setExistingBookings(data.bookings || []);
    } catch (error) {
      console.error("Error fetching existing bookings:", error);
    } finally {
      setIsCheckingAvailability(false);
    }
  };

  const onSubmit = async (data: BookingInput) => {
    try {
      setIsSubmitting(true);
      setError("");

      const response = await fetch("/api/bookings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });

      const result = await response.json();

      if (!response.ok) {
        setError(result.error || "Failed to create booking");
        return;
      }

      toast({
        title: "Success!",
        description: "Your booking has been confirmed.",
      });

      router.push("/dashboard");
      router.refresh();
    } catch (error) {
      setError("Something went wrong. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const timeSlots = [];
  for (let hour = 8; hour <= 20; hour++) {
    timeSlots.push(`${hour.toString().padStart(2, "0")}:00`);
    if (hour < 20) {
      timeSlots.push(`${hour.toString().padStart(2, "0")}:30`);
    }
  }

  const isTimeSlotBooked = (time: string) => {
    if (!selectedDate) return false;
    const slotTime = new Date(`${selectedDate}T${time}`);
    return existingBookings.some((booking) => {
      const bookingStart = new Date(booking.startTime);
      const bookingEnd = new Date(booking.endTime);
      return slotTime >= bookingStart && slotTime < bookingEnd;
    });
  };

  const hasTimeConflict = () => {
    if (!selectedStartTime || !selectedEndTime || !selectedDate) return false;
    const start = new Date(`${selectedDate}T${selectedStartTime}`);
    const end = new Date(`${selectedDate}T${selectedEndTime}`);
    return existingBookings.some((booking) => {
      const bookingStart = new Date(booking.startTime);
      const bookingEnd = new Date(booking.endTime);
      return start < bookingEnd && end > bookingStart;
    });
  };

  const quickDates = Array.from({ length: 14 }, (_, i) => addDays(new Date(), i));
  const today = new Date().toISOString().split("T")[0];

  const canProceed = () => {
    if (step === 1) return selectedRoomId;
    if (step === 2) return selectedDate;
    return selectedStartTime && selectedEndTime && !hasTimeConflict();
  };

  const handleNext = () => {
    if (step < 3) setStep(step + 1);
  };

  const handleBack = () => {
    if (step > 1) setStep(step - 1);
  };

  return (
    <div className="max-w-5xl mx-auto space-y-8">
      {/* Header */}
      <div className="text-center space-y-2">
        <h1 className="text-3xl font-bold tracking-tight">Book a Room</h1>
        <p className="text-muted-foreground">Follow the steps below to reserve your meeting space</p>
      </div>

      {/* Progress Steps */}
      <div className="relative">
        <div className="flex items-center justify-center gap-2">
          {steps.map((s, index) => (
            <div key={s.number} className="flex items-center">
              <div
                className={cn(
                  "flex items-center gap-2 px-4 py-2.5 rounded-full transition-all duration-300",
                  step >= s.number
                    ? "bg-primary text-primary-foreground shadow-md shadow-primary/20"
                    : "bg-muted text-muted-foreground"
                )}
              >
                <div
                  className={cn(
                    "w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold",
                    step >= s.number ? "bg-white/20" : "bg-muted-foreground/20"
                  )}
                >
                  {step > s.number ? <CheckCircle2 className="h-4 w-4" /> : s.number}
                </div>
                <span className="text-sm font-medium hidden sm:block">{s.title}</span>
              </div>
              {index < steps.length - 1 && (
                <div
                  className={cn(
                    "w-8 h-0.5 mx-2 transition-all duration-300",
                    step > s.number ? "bg-primary" : "bg-muted"
                  )}
                />
              )}
            </div>
          ))}
        </div>
      </div>

      <div className="grid lg:grid-cols-5 gap-8">
        {/* Main Form */}
        <Card className="lg:col-span-3">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              {step === 1 && <Building2 className="h-5 w-5 text-primary" />}
              {step === 2 && <Calendar className="h-5 w-5 text-primary" />}
              {step === 3 && <Clock className="h-5 w-5 text-primary" />}
              {steps[step - 1].title}
            </CardTitle>
            <CardDescription>{steps[step - 1].description}</CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
              <AnimatePresence mode="wait">
                {error && (
                  <motion.div
                    initial={{ opacity: 0, y: -10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -10 }}
                  >
                    <Alert variant="destructive">
                      <AlertCircle className="h-4 w-4" />
                      <AlertDescription>{error}</AlertDescription>
                    </Alert>
                  </motion.div>
                )}
              </AnimatePresence>

              {/* Step 1: Room Selection */}
              {step === 1 && (
                <div className="space-y-4">
                  <Label>Select a Room</Label>
                  {isLoading ? (
                    <div className="space-y-3">
                      {[1, 2, 3].map((i) => (
                        <div key={i} className="h-20 rounded-lg border bg-muted/50 animate-pulse" />
                      ))}
                    </div>
                  ) : (
                    <div className="grid gap-3">
                      {rooms.map((room) => (
                        <div
                          key={room.id}
                          onClick={() => setValue("roomId", room.id)}
                          className={cn(
                            "flex items-start gap-4 p-4 rounded-xl border-2 cursor-pointer transition-all duration-200",
                            selectedRoomId === room.id
                              ? "border-primary bg-primary/5 shadow-md"
                              : "border-border hover:border-primary/30 hover:bg-accent"
                          )}
                        >
                          <div className="w-12 h-12 rounded-lg bg-primary/10 flex items-center justify-center flex-shrink-0">
                            <Building2 className="h-6 w-6 text-primary" />
                          </div>
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center justify-between">
                              <h4 className="font-semibold">{room.name}</h4>
                              {selectedRoomId === room.id && (
                                <CheckCircle2 className="h-5 w-5 text-primary" />
                              )}
                            </div>
                            <p className="text-sm text-muted-foreground line-clamp-2 mt-1">
                              {room.description}
                            </p>
                            <div className="flex items-center gap-4 mt-2 text-sm text-muted-foreground">
                              <span className="flex items-center gap-1">
                                <Users className="h-4 w-4" />
                                {room.capacity} people
                              </span>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                  {errors.roomId && (
                    <p className="text-sm text-destructive flex items-center gap-1">
                      <AlertCircle className="h-3 w-3" />
                      Please select a room
                    </p>
                  )}
                </div>
              )}

              {/* Step 2: Date Selection */}
              {step === 2 && (
                <div className="space-y-4">
                  <Label>Select Date</Label>
                  
                  <div className="grid grid-cols-7 gap-2">
                    {quickDates.map((date) => (
                      <button
                        key={date.toISOString()}
                        type="button"
                        onClick={() => setValue("date", format(date, "yyyy-MM-dd"))}
                        className={cn(
                          "flex flex-col items-center p-3 rounded-xl border-2 transition-all duration-200",
                          selectedDate === format(date, "yyyy-MM-dd")
                            ? "border-primary bg-primary text-primary-foreground shadow-md"
                            : "border-border hover:border-primary/30 hover:bg-accent",
                          isWeekend(date) && "opacity-50"
                        )}
                      >
                        <span className="text-xs font-medium uppercase">
                          {format(date, "EEE")}
                        </span>
                        <span className="text-xl font-bold">{format(date, "d")}</span>
                      </button>
                    ))}
                  </div>

                  <Separator />

                  <div className="space-y-2">
                    <Label className="text-sm text-muted-foreground">Or select a custom date</Label>
                    <Input
                      type="date"
                      min={today}
                      value={selectedDate}
                      onChange={(e) => setValue("date", e.target.value)}
                      className="h-12"
                    />
                  </div>
                  
                  {errors.date && (
                    <p className="text-sm text-destructive flex items-center gap-1">
                      <AlertCircle className="h-3 w-3" />
                      {errors.date.message}
                    </p>
                  )}
                </div>
              )}

              {/* Step 3: Time Selection */}
              {step === 3 && (
                <div className="space-y-6">
                  {isCheckingAvailability ? (
                    <div className="flex items-center justify-center py-12">
                      <Loader2 className="h-8 w-8 animate-spin text-primary" />
                      <span className="ml-3 text-muted-foreground">Checking availability...</span>
                    </div>
                  ) : (
                    <>
                      {existingBookings.length > 0 && (
                        <Alert className="bg-amber-50 border-amber-200 dark:bg-amber-900/20 dark:border-amber-800">
                          <Info className="h-4 w-4 text-amber-600 dark:text-amber-400" />
                          <AlertDescription className="text-amber-700 dark:text-amber-300">
                            This room has {existingBookings.length} existing booking
                            {existingBookings.length > 1 ? "s" : ""} on this date.
                          </AlertDescription>
                        </Alert>
                      )}

                      <div className="space-y-4">
                        <div className="grid grid-cols-2 gap-4">
                          <div className="space-y-2">
                            <Label>Start Time</Label>
                            <Select
                              value={selectedStartTime}
                              onValueChange={(value) => setValue("startTime", value)}
                            >
                              <SelectTrigger className="h-12">
                                <Clock className="h-4 w-4 mr-2 text-muted-foreground" />
                                <SelectValue placeholder="Select start" />
                              </SelectTrigger>
                              <SelectContent>
                                {timeSlots.map((time) => {
                                  const isBooked = isTimeSlotBooked(time);
                                  return (
                                    <SelectItem
                                      key={time}
                                      value={time}
                                      disabled={isBooked}
                                      className={cn(isBooked && "text-destructive line-through")}
                                    >
                                      {time} {isBooked && "(Booked)"}
                                    </SelectItem>
                                  );
                                })}
                              </SelectContent>
                            </Select>
                          </div>

                          <div className="space-y-2">
                            <Label>End Time</Label>
                            <Select
                              value={selectedEndTime}
                              onValueChange={(value) => setValue("endTime", value)}
                            >
                              <SelectTrigger className="h-12">
                                <Clock className="h-4 w-4 mr-2 text-muted-foreground" />
                                <SelectValue placeholder="Select end" />
                              </SelectTrigger>
                              <SelectContent>
                                {timeSlots.map((time) => {
                                  const isBooked = isTimeSlotBooked(time);
                                  return (
                                    <SelectItem
                                      key={time}
                                      value={time}
                                      disabled={isBooked}
                                      className={cn(isBooked && "text-destructive line-through")}
                                    >
                                      {time} {isBooked && "(Booked)"}
                                    </SelectItem>
                                  );
                                })}
                              </SelectContent>
                            </Select>
                          </div>
                        </div>

                        {hasTimeConflict() && (
                          <Alert variant="destructive">
                            <XCircle className="h-4 w-4" />
                            <AlertDescription>
                              This time slot conflicts with an existing booking.
                            </AlertDescription>
                          </Alert>
                        )}

                        {selectedStartTime && selectedEndTime && !hasTimeConflict() && (
                          <Alert className="bg-emerald-50 border-emerald-200 dark:bg-emerald-900/20 dark:border-emerald-800">
                            <CheckCircle2 className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
                            <AlertDescription className="text-emerald-700 dark:text-emerald-300">
                              <span className="font-semibold">{selectedStartTime} - {selectedEndTime}</span>
                              <br />
                              <span className="text-sm">This time slot is available!</span>
                            </AlertDescription>
                          </Alert>
                        )}
                      </div>
                    </>
                  )}
                </div>
              )}

              {/* Navigation Buttons */}
              <div className="flex gap-3 pt-4">
                {step > 1 && (
                  <Button
                    type="button"
                    variant="outline"
                    onClick={handleBack}
                    className="flex-1 h-12"
                  >
                    <ArrowLeft className="h-4 w-4 mr-2" />
                    Back
                  </Button>
                )}
                {step < 3 ? (
                  <Button
                    type="button"
                    onClick={handleNext}
                    disabled={!canProceed()}
                    className="flex-1 h-12 gap-2"
                  >
                    Continue
                    <ArrowRight className="h-4 w-4" />
                  </Button>
                ) : (
                  <Button
                    type="submit"
                    disabled={isSubmitting || !canProceed() || hasTimeConflict()}
                    className="flex-1 h-12 gap-2"
                  >
                    {isSubmitting ? (
                      <>
                        <Loader2 className="h-4 w-4 animate-spin" />
                        Confirming...
                      </>
                    ) : (
                      <>
                        <CheckCircle2 className="h-4 w-4" />
                        Confirm Booking
                      </>
                    )}
                  </Button>
                )}
              </div>
            </form>
          </CardContent>
        </Card>

        {/* Sidebar Summary */}
        <div className="lg:col-span-2 space-y-4">
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-lg">Booking Summary</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {/* Room Info */}
              <div className="space-y-2">
                <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider">Room</p>
                {selectedRoom ? (
                  <div className="flex items-start gap-3">
                    <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center">
                      <Building2 className="h-5 w-5 text-primary" />
                    </div>
                    <div>
                      <p className="font-medium">{selectedRoom.name}</p>
                      <p className="text-sm text-muted-foreground">
                        <Users className="h-3 w-3 inline mr-1" />
                        {selectedRoom.capacity} people
                      </p>
                    </div>
                  </div>
                ) : (
                  <p className="text-sm text-muted-foreground italic">Not selected</p>
                )}
              </div>

              <Separator />

              {/* Date Info */}
              <div className="space-y-2">
                <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider">Date</p>
                {selectedDate ? (
                  <div className="flex items-center gap-2">
                    <Calendar className="h-4 w-4 text-primary" />
                    <span className="font-medium">
                      {format(new Date(selectedDate), "EEEE, MMMM d, yyyy")}
                    </span>
                  </div>
                ) : (
                  <p className="text-sm text-muted-foreground italic">Not selected</p>
                )}
              </div>

              <Separator />

              {/* Time Info */}
              <div className="space-y-2">
                <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider">Time</p>
                {selectedStartTime && selectedEndTime ? (
                  <div className="flex items-center gap-2">
                    <Clock className="h-4 w-4 text-primary" />
                    <span className="font-medium">
                      {selectedStartTime} - {selectedEndTime}
                    </span>
                  </div>
                ) : (
                  <p className="text-sm text-muted-foreground italic">Not selected</p>
                )}
              </div>

              {selectedRoom && selectedDate && existingBookings.length > 0 && (
                <>
                  <Separator />
                  <div className="space-y-2">
                    <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider">
                      Existing Bookings
                    </p>
                    <div className="space-y-1.5">
                      {existingBookings.slice(0, 3).map((booking) => (
                        <div
                          key={booking.id}
                          className="flex items-center gap-2 text-sm text-amber-600 bg-amber-50 dark:bg-amber-900/20 px-2 py-1.5 rounded-md"
                        >
                          <Clock className="h-3 w-3" />
                          {format(new Date(booking.startTime), "HH:mm")} -{" "}
                          {format(new Date(booking.endTime), "HH:mm")}
                        </div>
                      ))}
                      {existingBookings.length > 3 && (
                        <p className="text-xs text-muted-foreground">
                          +{existingBookings.length - 3} more
                        </p>
                      )}
                    </div>
                  </div>
                </>
              )}
            </CardContent>
          </Card>

          {/* Help Card */}
          <Card className="bg-gradient-to-br from-primary/5 to-primary/10 border-primary/20">
            <CardContent className="pt-6">
              <div className="flex items-start gap-3">
                <Sparkles className="h-5 w-5 text-primary mt-0.5" />
                <div>
                  <p className="font-medium text-sm">Need help?</p>
                  <p className="text-sm text-muted-foreground mt-1">
                    View the calendar to see all available slots.
                  </p>
                  <Link href="/bookings/calendar">
                    <Button variant="link" className="p-0 h-auto text-sm mt-2">
                      Open Calendar
                    </Button>
                  </Link>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
