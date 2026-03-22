import { withAuth } from "next-auth/middleware";
import { NextResponse } from "next/server";

export default withAuth(
  function middleware(req) {
    const token = req.nextauth.token;
    const { pathname } = req.nextUrl;

    // Admin routes protection
    if (pathname.startsWith("/admin") && token?.role !== "ADMIN") {
      return NextResponse.redirect(new URL("/dashboard", req.url));
    }

    return NextResponse.next();
  },
  {
    callbacks: {
      authorized: ({ token, req }) => {
        const { pathname } = req.nextUrl;

        // Public routes - always accessible
        if (
          pathname.startsWith("/login") ||
          pathname.startsWith("/register") ||
          pathname.startsWith("/api/auth") ||
          pathname.startsWith("/api/register") ||
          pathname === "/"
        ) {
          return true;
        }

        // API routes need auth
        if (pathname.startsWith("/api/")) {
          return !!token;
        }

        // Dashboard and other protected routes
        if (
          pathname.startsWith("/dashboard") ||
          pathname.startsWith("/rooms") ||
          pathname.startsWith("/bookings") ||
          pathname.startsWith("/admin")
        ) {
          return !!token;
        }

        return true;
      },
    },
  }
);

export const config = {
  matcher: [
    "/dashboard/:path*",
    "/rooms/:path*",
    "/bookings/:path*",
    "/admin/:path*",
    "/api/rooms/:path*",
    "/api/bookings/:path*",
    "/api/upload/:path*",
  ],
};
