# RoomBook - Meeting Room Reservation System

A modern meeting room booking application built with Next.js 14, Prisma, PostgreSQL, and Tailwind CSS.

## Features

- 🔐 **Authentication** - Secure login/register with NextAuth.js
- 📅 **Room Booking** - Step-by-step booking wizard with real-time availability
- 📊 **Dashboard** - Overview of upcoming and past bookings
- 🗓️ **Calendar View** - Weekly calendar showing room availability
- 🏢 **Room Management** - Admin panel for CRUD operations on rooms
- 📷 **Image Upload** - Cloudinary integration for room photos
- 🌙 **Dark Mode** - System-based theme switching
- 🌍 **i18n** - Multi-language support (English & Thai)
- 📱 **Responsive** - Mobile-friendly design with collapsible sidebar

## Tech Stack

- **Framework**: Next.js 14 (App Router)
- **Language**: TypeScript
- **Database**: PostgreSQL (Neon)
- **ORM**: Prisma
- **Auth**: NextAuth.js v4
- **Styling**: Tailwind CSS + shadcn/ui
- **Image Storage**: Cloudinary
- **Animations**: Framer Motion
- **i18n**: next-intl
- **Deployment**: Vercel

## Getting Started

### Prerequisites

- Node.js 18+
- npm or yarn
- PostgreSQL database (we recommend [Neon](https://neon.tech))

### Installation

1. **Clone the repository**
   ```bash
   git clone https://github.com/YOUR_USERNAME/classroom.git
   cd classroom
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Configure environment variables**
   ```bash
   cp .env.example .env
   ```
   
   Fill in your credentials in `.env`:
   - `DATABASE_URL` - PostgreSQL connection string
   - `NEXTAUTH_SECRET` - Random secret (run `openssl rand -base64 32`)
   - `NEXTAUTH_URL` - Your app URL (http://localhost:3000 for dev)
   - `CLOUDINARY_*` - Cloudinary credentials

4. **Set up the database**
   ```bash
   npx prisma db push
   ```

5. **Seed sample data** (optional)
   ```bash
   npm run db:seed
   ```

6. **Start the development server**
   ```bash
   npm run dev
   ```

### Default Accounts (after seeding)

| Role  | Email             | Password |
|-------|-------------------|----------|
| Admin | admin@example.com | admin123 |
| User  | user@example.com  | user123  |

## Deployment

### Deploy to Vercel

1. **Push to GitHub**
   ```bash
   git init
   git add .
   git commit -m "Initial commit"
   git branch -M main
   git remote add origin https://github.com/YOUR_USERNAME/classroom.git
   git push -u origin main
   ```

2. **Deploy on Vercel**
   - Go to [vercel.com](https://vercel.com)
   - Import your GitHub repository
   - Add the following environment variables:
     - `DATABASE_URL`
     - `NEXTAUTH_SECRET`
     - `NEXTAUTH_URL` (your Vercel domain, e.g., `https://your-app.vercel.app`)
     - `CLOUDINARY_CLOUD_NAME`
     - `CLOUDINARY_API_KEY`
     - `CLOUDINARY_API_SECRET`
   - Click Deploy

3. **After first deploy**
   ```bash
   npx prisma db push
   npm run db:seed
   ```

### Environment Variables for Vercel

| Variable | Description |
|----------|-------------|
| `DATABASE_URL` | PostgreSQL connection string (with `?sslmode=require`) |
| `NEXTAUTH_SECRET` | Auth secret key |
| `NEXTAUTH_URL` | Your production URL |
| `CLOUDINARY_CLOUD_NAME` | Cloudinary cloud name |
| `CLOUDINARY_API_KEY` | Cloudinary API key |
| `CLOUDINARY_API_SECRET` | Cloudinary API secret |

## Project Structure

```
classroom/
├── app/
│   ├── (auth)/           # Login & Register pages
│   ├── (dashboard)/      # Protected dashboard pages
│   │   ├── admin/        # Admin panel (rooms & bookings management)
│   │   ├── bookings/     # Booking wizard & calendar
│   │   ├── dashboard/    # Main dashboard
│   │   └── rooms/        # Room listing
│   ├── [locale]/         # i18n pages (en/th)
│   ├── api/              # API routes
│   │   ├── auth/         # NextAuth endpoints
│   │   ├── bookings/     # Booking CRUD + availability check
│   │   ├── rooms/        # Room CRUD
│   │   ├── register/     # User registration
│   │   └── upload/       # Image upload (Cloudinary)
│   └── globals.css       # Global styles & CSS variables
├── components/
│   ├── ui/               # shadcn/ui components
│   ├── header.tsx        # App header with user menu
│   ├── sidebar.tsx       # Navigation sidebar (basic)
│   └── providers.tsx     # Session & Theme providers
├── lib/
│   ├── auth.ts           # NextAuth configuration
│   ├── cloudinary.ts     # Cloudinary config
│   ├── db.ts             # Prisma client singleton
│   ├── utils.ts          # Utility functions
│   └── validations.ts    # Zod schemas
├── prisma/
│   ├── schema.prisma     # Database schema
│   └── seed.ts           # Database seed data
├── messages/             # i18n translation files
├── types/                # TypeScript type definitions
├── middleware.ts          # Auth middleware
└── vercel.json           # Vercel deployment config
```

## Scripts

| Script | Description |
|--------|-------------|
| `npm run dev` | Start development server |
| `npm run build` | Build for production |
| `npm run start` | Start production server |
| `npm run lint` | Run ESLint |
| `npm run db:generate` | Generate Prisma client |
| `npm run db:migrate` | Run database migrations |
| `npm run db:push` | Push schema to database |
| `npm run db:studio` | Open Prisma Studio |
| `npm run db:seed` | Seed database with sample data |

## License

MIT
