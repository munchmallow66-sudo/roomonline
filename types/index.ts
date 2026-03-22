import { BookingStatus, RoomStatus, UserRole } from "@prisma/client";

export interface User {
  id: string;
  name: string | null;
  email: string;
  role: UserRole;
  image: string | null;
  createdAt: Date;
}

export interface Room {
  id: string;
  name: string;
  description: string | null;
  capacity: number;
  image: string | null;
  status: RoomStatus;
  createdAt: Date;
  updatedAt: Date;
}

export interface Booking {
  id: string;
  userId: string;
  roomId: string;
  startTime: Date;
  endTime: Date;
  status: BookingStatus;
  createdAt: Date;
  updatedAt: Date;
  user?: User;
  room?: Room;
}

export interface BookingWithRelations extends Booking {
  user: User;
  room: Room;
}
