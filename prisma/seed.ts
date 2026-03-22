import { PrismaClient, UserRole, RoomStatus } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  console.log("Start seeding...");

  // Create admin user
  const adminPassword = await bcrypt.hash("admin123", 10);
  const admin = await prisma.user.upsert({
    where: { email: "admin@example.com" },
    update: {},
    create: {
      email: "admin@example.com",
      name: "Admin User",
      password: adminPassword,
      role: UserRole.ADMIN,
    },
  });
  console.log(`Created admin user: ${admin.email}`);

  // Create regular user
  const userPassword = await bcrypt.hash("user123", 10);
  const user = await prisma.user.upsert({
    where: { email: "user@example.com" },
    update: {},
    create: {
      email: "user@example.com",
      name: "Regular User",
      password: userPassword,
      role: UserRole.USER,
    },
  });
  console.log(`Created user: ${user.email}`);

  // Create sample rooms
  const rooms = [
    {
      name: "Conference Room A",
      description: "Large conference room with projector and whiteboard. Perfect for team meetings and presentations.",
      capacity: 20,
      image: "https://images.unsplash.com/photo-1497366216548-37526070297c?w=800&auto=format&fit=crop",
      status: RoomStatus.AVAILABLE,
    },
    {
      name: "Meeting Room B",
      description: "Medium-sized meeting room suitable for up to 10 people. Equipped with video conferencing.",
      capacity: 10,
      image: "https://images.unsplash.com/photo-1497366811353-6870744d04b2?w=800&auto=format&fit=crop",
      status: RoomStatus.AVAILABLE,
    },
    {
      name: "Focus Room C",
      description: "Small private room ideal for 1-on-1 meetings or focused work sessions.",
      capacity: 4,
      image: "https://images.unsplash.com/photo-1497366754035-f200968a6e72?w=800&auto=format&fit=crop",
      status: RoomStatus.AVAILABLE,
    },
    {
      name: "Training Room",
      description: "Spacious room with training equipment, perfect for workshops and training sessions.",
      capacity: 30,
      image: "https://images.unsplash.com/photo-1504384308090-c894fdcc538d?w=800&auto=format&fit=crop",
      status: RoomStatus.MAINTENANCE,
    },
    {
      name: "Executive Boardroom",
      description: "Premium boardroom with luxury furnishings, ideal for executive meetings and client presentations.",
      capacity: 15,
      image: "https://images.unsplash.com/photo-1517502884422-41eaead166d4?w=800&auto=format&fit=crop",
      status: RoomStatus.AVAILABLE,
    },
  ];

  for (const room of rooms) {
    try {
      const createdRoom = await prisma.room.create({
        data: room,
      });
      console.log(`Created room: ${createdRoom.name}`);
    } catch (error) {
      console.log(`Room "${room.name}" may already exist, skipping...`);
    }
  }

  console.log("Seeding finished.");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
