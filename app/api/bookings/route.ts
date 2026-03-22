import { NextResponse } from "next/server";
import { getServerSession } from "next-auth/next";
import { authOptions } from "@/lib/auth";
import { db } from "@/lib/db";
import { bookingSchema } from "@/lib/validations";

// GET /api/bookings - Get bookings
// All authenticated users can see bookings for calendar view (with limited info)
export async function GET(req: Request) {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { searchParams } = new URL(req.url);
    const roomId = searchParams.get("roomId");
    const startDate = searchParams.get("startDate");
    const endDate = searchParams.get("endDate");
    const calendarView = searchParams.get("calendarView") === "true";

    // Build where clause
    const where: any = {};

    if (roomId) {
      where.roomId = roomId;
    }

    if (startDate && endDate) {
      where.AND = [
        { startTime: { gte: new Date(startDate) } },
        { endTime: { lte: new Date(endDate) } },
      ];
    }

    // For calendar view, show all confirmed/pending bookings (not cancelled)
    // For regular view, show user's own bookings
    if (calendarView) {
      where.status = { in: ["CONFIRMED", "PENDING"] };
    } else {
      // Non-calendar view - only show user's own bookings
      where.userId = session.user.id;
    }

    const bookings = await db.booking.findMany({
      where,
      include: {
        // For calendar view, only include minimal user info (not names/emails)
        user: calendarView
          ? { select: { id: true } } // Only user ID for privacy
          : { select: { id: true, name: true, email: true } },
        room: true,
      },
      orderBy: { startTime: "asc" },
    });

    // For calendar view, sanitize the data to hide sensitive info
    if (calendarView) {
      const sanitizedBookings = bookings.map((booking) => ({
        id: booking.id,
        roomId: booking.roomId,
        startTime: booking.startTime,
        endTime: booking.endTime,
        status: booking.status,
        room: booking.room,
        // Hide user details - only show that it's booked
        isBooked: true,
      }));
      return NextResponse.json(sanitizedBookings);
    }

    return NextResponse.json(bookings);
  } catch (error) {
    console.error("Error fetching bookings:", error);
    return NextResponse.json(
      { error: "Failed to fetch bookings" },
      { status: 500 }
    );
  }
}

// POST /api/bookings - Create a new booking
export async function POST(req: Request) {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await req.json();
    const result = bookingSchema.safeParse(body);

    if (!result.success) {
      return NextResponse.json(
        { error: "Invalid input", details: result.error.flatten().fieldErrors },
        { status: 400 }
      );
    }

    const { roomId, date, startTime, endTime } = result.data;

    // Parse dates
    const startDateTime = new Date(`${date}T${startTime}`);
    const endDateTime = new Date(`${date}T${endTime}`);

    // Check for booking conflicts
    const conflictingBooking = await db.booking.findFirst({
      where: {
        roomId,
        status: { in: ["CONFIRMED", "PENDING"] },
        OR: [
          {
            // New booking starts during an existing booking
            AND: [
              { startTime: { lte: startDateTime } },
              { endTime: { gt: startDateTime } },
            ],
          },
          {
            // New booking ends during an existing booking
            AND: [
              { startTime: { lt: endDateTime } },
              { endTime: { gte: endDateTime } },
            ],
          },
          {
            // New booking completely contains an existing booking
            AND: [
              { startTime: { gte: startDateTime } },
              { endTime: { lte: endDateTime } },
            ],
          },
        ],
      },
    });

    if (conflictingBooking) {
      return NextResponse.json(
        { error: "This time slot is already booked. Please select a different time." },
        { status: 409 }
      );
    }

    // Check if room is available
    const room = await db.room.findUnique({
      where: { id: roomId },
    });

    if (!room) {
      return NextResponse.json({ error: "Room not found" }, { status: 404 });
    }

    if (room.status !== "AVAILABLE") {
      return NextResponse.json(
        { error: "Room is not available for booking" },
        { status: 400 }
      );
    }

    const booking = await db.booking.create({
      data: {
        userId: session.user.id,
        roomId,
        startTime: startDateTime,
        endTime: endDateTime,
        status: "CONFIRMED",
      },
      include: {
        room: true,
        user: {
          select: { name: true, email: true },
        },
      },
    });

    return NextResponse.json(booking, { status: 201 });
  } catch (error) {
    console.error("Error creating booking:", error);
    return NextResponse.json(
      { error: "Failed to create booking" },
      { status: 500 }
    );
  }
}
