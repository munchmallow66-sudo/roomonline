"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useSession } from "next-auth/react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import {
  Calendar,
  Home,
  LayoutDashboard,
  Settings,
  Users,
  Building2,
  Menu,
  X,
} from "lucide-react";
import { useState } from "react";

interface SidebarProps {
  className?: string;
}

export function Sidebar({ className }: SidebarProps) {
  const { data: session } = useSession();
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);

  const isAdmin = session?.user?.role === "ADMIN";

  const navigation = [
    {
      name: "Home",
      href: "/",
      icon: Home,
      active: pathname === "/",
    },
    {
      name: "Dashboard",
      href: "/dashboard",
      icon: LayoutDashboard,
      active: pathname === "/dashboard",
    },
    {
      name: "Rooms",
      href: "/rooms",
      icon: Building2,
      active: pathname === "/rooms",
    },
    {
      name: "Book Room",
      href: "/bookings",
      icon: Calendar,
      active: pathname === "/bookings",
    },
    {
      name: "Calendar",
      href: "/bookings/calendar",
      icon: Calendar,
      active: pathname === "/bookings/calendar",
    },
  ];

  const adminNavigation = [
    {
      name: "Manage Rooms",
      href: "/admin/rooms",
      icon: Settings,
      active: pathname === "/admin/rooms",
    },
    {
      name: "All Bookings",
      href: "/admin/bookings",
      icon: Users,
      active: pathname === "/admin/bookings",
    },
  ];

  const NavItem = ({ item }: { item: typeof navigation[0] }) => (
    <Link href={item.href} onClick={() => setMobileOpen(false)}>
      <Button
        variant={item.active ? "secondary" : "ghost"}
        className={cn(
          "w-full justify-start gap-3 h-11 px-3 transition-all duration-200",
          item.active
            ? "bg-primary/10 text-primary hover:bg-primary/15 font-medium"
            : "text-muted-foreground hover:text-foreground hover:bg-accent"
        )}
      >
        <item.icon className={cn("h-5 w-5", item.active && "text-primary")} />
        <span>{item.name}</span>
        {item.active && (
          <div className="ml-auto w-1.5 h-1.5 rounded-full bg-primary" />
        )}
      </Button>
    </Link>
  );

  const SidebarContent = () => (
    <div className="flex flex-col h-full">
      {/* Logo */}
      <div className="px-4 py-5 border-b">
        <Link href="/" className="flex items-center gap-3 group">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-primary-500 to-primary-600 flex items-center justify-center shadow-lg shadow-primary/20 group-hover:shadow-primary/30 transition-shadow">
            <Calendar className="h-5 w-5 text-white" />
          </div>
          <div className="flex flex-col">
            <span className="font-bold text-lg leading-tight tracking-tight">
              RoomBook
            </span>
            <span className="text-xs text-muted-foreground">
              Meeting Rooms
            </span>
          </div>
        </Link>
      </div>

      <ScrollArea className="flex-1 py-4 px-3">
        <div className="space-y-1">
          {navigation.map((item) => (
            <NavItem key={item.name} item={item} />
          ))}
        </div>

        {isAdmin && (
          <>
            <div className="mt-8 mb-2 px-3">
              <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                Admin
              </p>
            </div>
            <div className="space-y-1">
              {adminNavigation.map((item) => (
                <NavItem key={item.name} item={item} />
              ))}
            </div>
          </>
        )}
      </ScrollArea>

      {/* Bottom section */}
      <div className="p-4 border-t">
        <div className="rounded-xl bg-gradient-to-br from-primary/5 to-primary/10 p-4 border border-primary/10">
          <p className="text-sm font-medium mb-1">Need help?</p>
          <p className="text-xs text-muted-foreground mb-3">
            Contact support for assistance
          </p>
          <Button variant="outline" size="sm" className="w-full text-xs">
            Contact Support
          </Button>
        </div>
      </div>
    </div>
  );

  return (
    <>
      {/* Mobile Menu Button */}
      <Button
        variant="ghost"
        size="icon"
        className="lg:hidden fixed top-4 left-4 z-50"
        onClick={() => setMobileOpen(!mobileOpen)}
      >
        {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
      </Button>

      {/* Mobile Sidebar */}
      {mobileOpen && (
        <div
          className="lg:hidden fixed inset-0 z-40 bg-black/50 backdrop-blur-sm"
          onClick={() => setMobileOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside
        className={cn(
          "fixed lg:sticky top-0 left-0 z-40 h-screen w-72 bg-card border-r transition-transform duration-300 ease-smooth",
          mobileOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0",
          className
        )}
      >
        <SidebarContent />
      </aside>
    </>
  );
}
