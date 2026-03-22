import { NextResponse } from "next/server";
import { getServerSession } from "next-auth/next";
import { authOptions } from "@/lib/auth";
import { db } from "@/lib/db";

// Force dynamic rendering - this route uses headers
export const dynamic = "force-dynamic";

// GET /api/bookings/check-availability - Check if a time slot is available
export async function GET(req: Request) {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { searchParams } = new URL(req.url);
    const roomId = searchParams.get("roomId");
    const date = searchParams.get("date");
    const startTime = searchParams.get("startTime");
    const endTime = searchParams.get("endTime");
    const excludeBookingId = searchParams.get("excludeBookingId");

    if (!roomId || !date) {
      return NextResponse.json(
        { error: "Missing required parameters" },
        { status: 400 }
      );
    }

    // If checking a specific time slot
    if (startTime && endTime) {
      const startDateTime = new Date(`${date}T${startTime}`);
      const endDateTime = new Date(`${date}T${endTime}`);

      // Check for conflicting bookings
      const where: any = {
        roomId,
        status: { in: ["CONFIRMED", "PENDING"] },
        OR: [
          {
            AND: [
              { startTime: { lte: startDateTime } },
              { endTime: { gt: startDateTime } },
            ],
          },
          {
            AND: [
              { startTime: { lt: endDateTime } },
              { endTime: { gte: endDateTime } },
            ],
          },
          {
            AND: [
              { startTime: { gte: startDateTime } },
              { endTime: { lte: endDateTime } },
            ],
          },
        ],
      };

      if (excludeBookingId) {
        where.id = { not: excludeBookingId };
      }

      const conflictingBooking = await db.booking.findFirst({
        where,
        include: { room: true },
      });

      return NextResponse.json({
        available: !conflictingBooking,
        conflictingBooking: conflictingBooking
          ? {
              id: conflictingBooking.id,
              startTime: conflictingBooking.startTime,
              endTime: conflictingBooking.endTime,
            }
          : null,
      });
    }

    // Return all bookings for the date (for calendar/availability view)
    const startOfDay = new Date(`${date}T00:00:00`);
    const endOfDay = new Date(`${date}T23:59:59`);

    const bookings = await db.booking.findMany({
      where: {
        roomId,
        status: { in: ["CONFIRMED", "PENDING"] },
        OR: [
          {
            AND: [
              { startTime: { gte: startOfDay } },
              { startTime: { lte: endOfDay } },
            ],
          },
          {
            AND: [
              { endTime: { gte: startOfDay } },
              { endTime: { lte: endOfDay } },
            ],
          },
        ],
      },
      select: {
        id: true,
        startTime: true,
        endTime: true,
        status: true,
      },
      orderBy: { startTime: "asc" },
    });

    return NextResponse.json({
      bookings,
      availableSlots: calculateAvailableSlots(bookings, startOfDay, endOfDay),
    });
  } catch (error) {
    console.error("Error checking availability:", error);
    return NextResponse.json(
      { error: "Failed to check availability" },
      { status: 500 }
    );
  }
}

// Helper function to calculate available time slots
function calculateAvailableSlots(
  bookings: { startTime: Date; endTime: Date }[],
  startOfDay: Date,
  endOfDay: Date
) {
  const slots = [];
  const slotDuration = 30; // 30 minutes
  let currentTime = new Date(startOfDay);
  currentTime.setHours(8, 0, 0, 0); // Start from 8 AM

  const endTime = new Date(endOfDay);
  endTime.setHours(20, 0, 0, 0); // End at 8 PM

  while (currentTime < endTime) {
    const slotEnd = new Date(currentTime.getTime() + slotDuration * 60000);
    
    // Check if this slot conflicts with any booking
    const isBooked = bookings.some((booking) => {
      const bookingStart = new Date(booking.startTime);
      const bookingEnd = new Date(booking.endTime);
      return (
        (currentTime >= bookingStart && currentTime < bookingEnd) ||
        (slotEnd > bookingStart && slotEnd <= bookingEnd) ||
        (currentTime <= bookingStart && slotEnd >= bookingEnd)
      );
    });

    slots.push({
      time: currentTime.toTimeString().slice(0, 5),
      available: !isBooked,
    });

    currentTime = slotEnd;
  }

  return slots;
}
