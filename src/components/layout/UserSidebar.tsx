"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Home,
  TrendingUp,
  Bookmark,
  Trophy,
  Settings,
  ShieldAlert,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { useAuth } from "@/contexts/AuthContext";

export function UserSidebar() {
  const pathname = usePathname();
  const { profile, user } = useAuth();

  const links = [
    { href: "/", label: "Home", icon: Home },
    { href: "/popular", label: "Popular Markets", icon: TrendingUp },
    { href: "/leaderboard", label: "Leaderboard", icon: Trophy },
  ];

  if (user) {
    links.push({ href: "/saved", label: "Saved", icon: Bookmark });
    links.push({ href: "/settings", label: "User Settings", icon: Settings });
  }

  if (profile?.role === "admin") {
    links.push({ href: "/admin/settings", label: "Admin Settings", icon: ShieldAlert });
  }

  return (
    <aside className="hidden w-60 shrink-0 border-r border-gray-200 bg-white dark:border-border-dark dark:bg-gray-900 lg:block">
      <nav className="flex flex-col gap-1 p-4">
        {links.map(({ href, label, icon: Icon }) => {
          const active = pathname === href;
          return (
            <Link
              key={href}
              href={href}
              className={cn(
                "flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition",
                active
                  ? "bg-primary/10 text-primary"
                  : "text-gray-600 hover:bg-gray-100 dark:text-gray-400 dark:hover:bg-gray-800"
              )}
            >
              <Icon className="h-5 w-5" />
              {label}
            </Link>
          );
        })}
      </nav>
    </aside>
  );
}
