"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { motion } from "framer-motion";
import { Room } from "@/types";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardFooter } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { 
  Users, 
  Calendar, 
  Loader2, 
  Search,
  Filter,
  Building2,
  MapPin,
  ArrowRight,
  CheckCircle2,
  Wrench,
  Monitor,
  Video,
  Wifi,
} from "lucide-react";
import { toast } from "@/components/ui/use-toast";
import { cn } from "@/lib/utils";

const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { staggerChildren: 0.05 },
  },
};

const itemVariants = {
  hidden: { opacity: 0, y: 20 },
  visible: { opacity: 1, y: 0 },
};

export default function RoomsPage() {
  const [rooms, setRooms] = useState<Room[]>([]);
  const [filteredRooms, setFilteredRooms] = useState<Room[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("ALL");
  const [capacityFilter, setCapacityFilter] = useState<string>("ALL");

  useEffect(() => {
    fetchRooms();
  }, []);

  useEffect(() => {
    filterRooms();
  }, [rooms, searchQuery, statusFilter, capacityFilter]);

  const fetchRooms = async () => {
    try {
      const response = await fetch("/api/rooms");
      if (!response.ok) throw new Error("Failed to fetch rooms");
      const data = await response.json();
      setRooms(data);
      setFilteredRooms(data);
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

  const filterRooms = () => {
    let filtered = [...rooms];

    if (searchQuery) {
      filtered = filtered.filter(
        (room) =>
          room.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
          room.description?.toLowerCase().includes(searchQuery.toLowerCase())
      );
    }

    if (statusFilter !== "ALL") {
      filtered = filtered.filter((room) => room.status === statusFilter);
    }

    if (capacityFilter !== "ALL") {
      const [min, max] = capacityFilter.split("-").map(Number);
      filtered = filtered.filter((room) => {
        if (max) {
          return room.capacity >= min && room.capacity <= max;
        }
        return room.capacity >= min;
      });
    }

    setFilteredRooms(filtered);
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "AVAILABLE":
        return (
          <Badge variant="outline" className="bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-900/30 dark:text-emerald-400 dark:border-emerald-800 gap-1">
            <CheckCircle2 className="h-3.5 w-3.5" />
            Available
          </Badge>
        );
      case "MAINTENANCE":
        return (
          <Badge variant="outline" className="bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-900/30 dark:text-amber-400 dark:border-amber-800 gap-1">
            <Wrench className="h-3.5 w-3.5" />
            Maintenance
          </Badge>
        );
      default:
        return <Badge variant="outline">{status}</Badge>;
    }
  };

  const getAmenities = (capacity: number) => {
    const amenities = [
      { icon: Wifi, label: "WiFi" },
      ...(capacity >= 10 ? [{ icon: Monitor, label: "Projector" }] : []),
      ...(capacity >= 20 ? [{ icon: Video, label: "Video Conf" }] : []),
    ];
    return amenities;
  };

  const availableCount = rooms.filter((r) => r.status === "AVAILABLE").length;
  const maintenanceCount = rooms.filter((r) => r.status === "MAINTENANCE").length;

  return (
    <motion.div 
      variants={containerVariants}
      initial="hidden"
      animate="visible"
      className="space-y-8"
    >
      {/* Header */}
      <motion.div variants={itemVariants} className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold tracking-tight">Meeting Rooms</h1>
            <p className="text-muted-foreground mt-1">
              Browse and book from {availableCount} available rooms
            </p>
          </div>
          <div className="flex gap-3">
            <Badge variant="secondary" className="gap-1.5 px-3 py-1.5">
              <CheckCircle2 className="h-3.5 w-3.5 text-emerald-500" />
              {availableCount} Available
            </Badge>
            {maintenanceCount > 0 && (
              <Badge variant="secondary" className="gap-1.5 px-3 py-1.5">
                <Wrench className="h-3.5 w-3.5 text-amber-500" />
                {maintenanceCount} Maintenance
              </Badge>
            )}
          </div>
        </div>

        {/* Filters */}
        <div className="flex flex-col lg:flex-row gap-4 lg:items-center">
          <div className="relative flex-1 max-w-md">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search rooms by name or description..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10"
            />
          </div>
          <div className="flex gap-3">
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger className="w-[160px]">
                <Filter className="h-4 w-4 mr-2" />
                <SelectValue placeholder="All Status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="ALL">All Status</SelectItem>
                <SelectItem value="AVAILABLE">Available</SelectItem>
                <SelectItem value="MAINTENANCE">Maintenance</SelectItem>
              </SelectContent>
            </Select>
            <Select value={capacityFilter} onValueChange={setCapacityFilter}>
              <SelectTrigger className="w-[160px]">
                <Users className="h-4 w-4 mr-2" />
                <SelectValue placeholder="Any Capacity" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="ALL">Any Capacity</SelectItem>
                <SelectItem value="1-5">1-5 people</SelectItem>
                <SelectItem value="6-15">6-15 people</SelectItem>
                <SelectItem value="16-30">16-30 people</SelectItem>
                <SelectItem value="31">31+ people</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>
      </motion.div>

      {/* Rooms Grid */}
      {isLoading ? (
        <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
          {[1, 2, 3, 4, 5, 6].map((i) => (
            <Card key={i} className="overflow-hidden">
              <Skeleton className="aspect-[16/10]" />
              <CardContent className="p-5 space-y-3">
                <Skeleton className="h-6 w-2/3" />
                <Skeleton className="h-4 w-full" />
                <Skeleton className="h-4 w-1/2" />
              </CardContent>
            </Card>
          ))}
        </div>
      ) : filteredRooms.length === 0 ? (
        <div className="text-center py-20">
          <div className="h-20 w-20 mx-auto mb-6 rounded-full bg-muted flex items-center justify-center">
            <Building2 className="h-10 w-10 text-muted-foreground" />
          </div>
          <h3 className="text-xl font-semibold mb-2">No rooms found</h3>
          <p className="text-muted-foreground mb-6">
            Try adjusting your filters or search query
          </p>
          <Button
            variant="outline"
            onClick={() => {
              setSearchQuery("");
              setStatusFilter("ALL");
              setCapacityFilter("ALL");
            }}
          >
            Clear Filters
          </Button>
        </div>
      ) : (
        <motion.div 
          variants={containerVariants}
          className="grid gap-6 md:grid-cols-2 xl:grid-cols-3"
        >
          {filteredRooms.map((room) => (
            <motion.div key={room.id} variants={itemVariants}>
              <Card
                className={cn(
                  "group overflow-hidden card-hover",
                  room.status !== "AVAILABLE" && "opacity-60"
                )}
              >
                {/* Image */}
                <div className="relative aspect-[16/10] overflow-hidden">
                  <Image
                    src={room.image || "/placeholder-room.jpg"}
                    alt={room.name}
                    fill
                    sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                    className="object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-black/20 to-transparent" />
                  
                  <div className="absolute top-4 left-4">
                    {getStatusBadge(room.status)}
                  </div>

                  <div className="absolute bottom-4 left-4 flex items-center gap-2 text-white">
                    <div className="flex items-center gap-1.5 bg-black/30 backdrop-blur-sm px-2.5 py-1 rounded-full">
                      <Users className="h-4 w-4" />
                      <span className="text-sm font-medium">{room.capacity} people</span>
                    </div>
                  </div>
                </div>

                <CardContent className="p-5">
                  <h3 className="text-lg font-semibold mb-2 group-hover:text-primary transition-colors">
                    {room.name}
                  </h3>
                  <p className="text-sm text-muted-foreground line-clamp-2 mb-4">
                    {room.description || "No description available"}
                  </p>

                  {/* Amenities */}
                  <div className="flex flex-wrap gap-2">
                    <Badge variant="secondary" className="gap-1 text-xs">
                      <MapPin className="h-3 w-3" />
                      Main Floor
                    </Badge>
                    {getAmenities(room.capacity).map((amenity) => (
                      <Badge key={amenity.label} variant="secondary" className="gap-1 text-xs">
                        <amenity.icon className="h-3 w-3" />
                        {amenity.label}
                      </Badge>
                    ))}
                  </div>
                </CardContent>

                <CardFooter className="px-5 pb-5 pt-0">
                  {room.status === "AVAILABLE" ? (
                    <Link href={`/bookings?roomId=${room.id}`} className="w-full">
                      <Button className="w-full gap-2 btn-press">
                        <Calendar className="h-4 w-4" />
                        Book Now
                        <ArrowRight className="h-4 w-4 ml-auto transition-transform group-hover:translate-x-1" />
                      </Button>
                    </Link>
                  ) : (
                    <Button className="w-full" variant="secondary" disabled>
                      <Wrench className="h-4 w-4 mr-2" />
                      Under Maintenance
                    </Button>
                  )}
                </CardFooter>
              </Card>
            </motion.div>
          ))}
        </motion.div>
      )}
    </motion.div>
  );
}
