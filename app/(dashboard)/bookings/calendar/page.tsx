"use client";

import { useEffect, useState, useMemo } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { Room } from "@/types";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import {
  ChevronLeft,
  ChevronRight,
  CalendarDays,
  Loader2,
  Plus,
  Building2,
  Clock,
  Lock,
  Calendar,
  Filter,
} from "lucide-react";
import { toast } from "@/components/ui/use-toast";
import { format, addDays, startOfWeek, isSameDay, isToday } from "date-fns";
import { cn } from "@/lib/utils";

interface CalendarBooking {
  id: string;
  roomId: string;
  startTime: string;
  endTime: string;
  status: string;
  room?: Room;
  isBooked: boolean;
}

const timeSlots = Array.from({ length: 11 }, (_, i) => `${(i + 8).toString().padStart(2, "0")}:00`);

export default function CalendarPage() {
  const [rooms, setRooms] = useState<Room[]>([]);
  const [bookings, setBookings] = useState<CalendarBooking[]>([]);
  const [selectedRoomId, setSelectedRoomId] = useState<string>("ALL");
  const [currentDate, setCurrentDate] = useState(new Date());
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    fetchRooms();
  }, []);

  useEffect(() => {
    fetchBookings();
  }, [currentDate, selectedRoomId]);

  const fetchRooms = async () => {
    try {
      const response = await fetch("/api/rooms");
      if (!response.ok) throw new Error("Failed to fetch rooms");
      const data = await response.json();
      setRooms(data);
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to load rooms",
        variant: "destructive",
      });
    }
  };

  const fetchBookings = async () => {
    try {
      setIsLoading(true);
      const startOfCurrentWeek = startOfWeek(currentDate);
      const endOfWeek = addDays(startOfCurrentWeek, 6);

      let url = `/api/bookings?startDate=${startOfCurrentWeek.toISOString()}&endDate=${endOfWeek.toISOString()}&calendarView=true`;
      if (selectedRoomId !== "ALL") {
        url += `&roomId=${selectedRoomId}`;
      }

      const response = await fetch(url);
      if (!response.ok) throw new Error("Failed to fetch bookings");
      const data = await response.json();
      setBookings(data);
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to load bookings",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const startOfCurrentWeek = startOfWeek(currentDate);
  const weekDays = useMemo(() => 
    Array.from({ length: 7 }, (_, i) => addDays(startOfCurrentWeek, i)),
    [startOfCurrentWeek]
  );

  const goToPreviousWeek = () => setCurrentDate(addDays(currentDate, -7));
  const goToNextWeek = () => setCurrentDate(addDays(currentDate, 7));
  const goToToday = () => setCurrentDate(new Date());

  const getBookingsForSlot = (day: Date, time: string) => {
    const [hours, minutes] = time.split(":").map(Number);
    const slotStart = new Date(day);
    slotStart.setHours(hours, minutes, 0, 0);
    const slotEnd = new Date(slotStart);
    slotEnd.setHours(hours + 1);

    return bookings.filter((booking) => {
      const bookingStart = new Date(booking.startTime);
      const bookingEnd = new Date(booking.endTime);
      return (
        isSameDay(bookingStart, day) &&
        bookingStart < slotEnd &&
        bookingEnd > slotStart &&
        booking.status !== "CANCELLED"
      );
    });
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight flex items-center gap-3">
            <CalendarDays className="h-8 w-8 text-primary" />
            Booking Calendar
          </h1>
          <p className="text-muted-foreground mt-1">
            View room availability and existing bookings
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <Select value={selectedRoomId} onValueChange={setSelectedRoomId}>
            <SelectTrigger className="w-[200px]">
              <Filter className="h-4 w-4 mr-2" />
              <SelectValue placeholder="All Rooms" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="ALL">All Rooms</SelectItem>
              {rooms.map((room) => (
                <SelectItem key={room.id} value={room.id}>
                  {room.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <div className="flex items-center gap-1 bg-muted rounded-lg p-1">
            <Button variant="ghost" size="icon" className="h-9 w-9" onClick={goToPreviousWeek}>
              <ChevronLeft className="h-4 w-4" />
            </Button>
            <Button variant="ghost" size="sm" className="h-9 px-4" onClick={goToToday}>
              Today
            </Button>
            <Button variant="ghost" size="icon" className="h-9 w-9" onClick={goToNextWeek}>
              <ChevronRight className="h-4 w-4" />
            </Button>
          </div>
          <Link href="/bookings">
            <Button className="gap-2">
              <Plus className="h-4 w-4" />
              New Booking
            </Button>
          </Link>
        </div>
      </div>

      {/* Legend */}
      <div className="flex flex-wrap gap-4 text-sm bg-muted/50 p-3 rounded-lg">
        <div className="flex items-center gap-2">
          <div className="w-4 h-4 rounded bg-red-100 border border-red-300 dark:bg-red-900/30 dark:border-red-800" />
          <span className="text-muted-foreground">Booked</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-4 h-4 rounded bg-emerald-50 border border-emerald-200 dark:bg-emerald-900/30 dark:border-emerald-800" />
          <span className="text-muted-foreground">Available</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-4 h-4 rounded bg-primary/10 border border-primary/20" />
          <span className="text-muted-foreground">Today</span>
        </div>
      </div>

      {/* Calendar */}
      <Card className="overflow-hidden">
        <CardHeader className="border-b bg-muted/30">
          <div className="flex items-center justify-between">
            <div>
              <CardTitle>{format(startOfCurrentWeek, "MMMM yyyy")}</CardTitle>
              <CardDescription>
                Week of {format(startOfCurrentWeek, "MMM d")} -{" "}
                {format(addDays(startOfCurrentWeek, 6), "MMM d, yyyy")}
              </CardDescription>
            </div>
          </div>
        </CardHeader>
        <CardContent className="p-0">
          {isLoading ? (
            <div className="flex justify-center py-20">
              <Loader2 className="h-10 w-10 animate-spin text-primary" />
            </div>
          ) : (
            <div className="overflow-x-auto">
              <div className="min-w-[800px]">
                {/* Header Row */}
                <div className="grid grid-cols-8 border-b">
                  <div className="p-4 font-semibold text-sm text-muted-foreground border-r bg-muted/30 flex items-center">
                    <Clock className="h-4 w-4 mr-2" />
                    Time
                  </div>
                  {weekDays.map((day, index) => (
                    <div
                      key={index}
                      className={cn(
                        "p-4 text-center border-r last:border-r-0",
                        isToday(day) && "bg-primary/5"
                      )}
                    >
                      <div
                        className={cn(
                          "text-xs font-medium uppercase tracking-wider mb-1",
                          isToday(day) ? "text-primary" : "text-muted-foreground"
                        )}
                      >
                        {format(day, "EEE")}
                      </div>
                      <div
                        className={cn(
                          "text-2xl font-bold",
                          isToday(day) && "text-primary"
                        )}
                      >
                        {format(day, "d")}
                      </div>
                    </div>
                  ))}
                </div>

                {/* Time Slots */}
                {timeSlots.map((time) => (
                  <div key={time} className="grid grid-cols-8 border-b last:border-b-0">
                    <div className="p-4 text-sm font-medium text-muted-foreground border-r bg-muted/30 flex items-center">
                      {time}
                    </div>
                    {weekDays.map((day, dayIndex) => {
                      const slotBookings = getBookingsForSlot(day, time);
                      const isBooked = slotBookings.length > 0;

                      return (
                        <div
                          key={dayIndex}
                          className={cn(
                            "p-2 border-r last:border-r-0 min-h-[80px] transition-colors",
                            isToday(day) ? "bg-primary/[0.02]" : "hover:bg-muted/50",
                            isBooked && "bg-red-50/50 dark:bg-red-900/10"
                          )}
                        >
                          {isBooked ? (
                            <div className="h-full min-h-[64px] rounded-lg border border-red-200 bg-red-100 dark:bg-red-900/20 dark:border-red-800 p-2 flex flex-col items-center justify-center text-center">
                              <Lock className="h-4 w-4 text-red-600 dark:text-red-400 mb-1" />
                              <span className="text-xs font-medium text-red-700 dark:text-red-300">
                                Booked
                              </span>
                              {slotBookings.length > 1 && (
                                <span className="text-[10px] text-red-600/70 dark:text-red-400/70">
                                  {slotBookings.length} bookings
                                </span>
                              )}
                            </div>
                          ) : (
                            <Link
                              href={`/bookings?date=${format(day, "yyyy-MM-dd")}&startTime=${time}`}
                              className="block h-full"
                            >
                              <div className="h-full min-h-[64px] rounded-lg border-2 border-dashed border-emerald-200 dark:border-emerald-800 hover:border-emerald-400 dark:hover:border-emerald-600 hover:bg-emerald-50/50 dark:hover:bg-emerald-900/20 transition-all flex flex-col items-center justify-center group cursor-pointer">
                                <Plus className="h-5 w-5 text-emerald-400 group-hover:text-emerald-600 dark:group-hover:text-emerald-400 mb-1" />
                                <span className="text-xs text-emerald-600/70 dark:text-emerald-400/70 group-hover:text-emerald-700 dark:group-hover:text-emerald-300">
                                  Book
                                </span>
                              </div>
                            </Link>
                          )}
                        </div>
                      );
                    })}
                  </div>
                ))}
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Info Card */}
      <Card className="bg-muted/50">
        <CardContent className="p-4">
          <div className="flex items-start gap-3">
            <div className="h-10 w-10 rounded-lg bg-primary/10 flex items-center justify-center flex-shrink-0">
              <Lock className="h-5 w-5 text-primary" />
            </div>
            <div>
              <p className="font-medium">Privacy Notice</p>
              <p className="text-sm text-muted-foreground">
                For privacy reasons, you can see when rooms are booked but not who made the booking.
              </p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
