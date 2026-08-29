"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";
import {
  CheckSquare,
  Calendar,
  Flame,
  Clock,
  Briefcase,
  BookOpen,
  GraduationCap,
  Share2,
  Settings,
  Sparkles,
  Home,
  SlidersHorizontal,
} from "lucide-react";

export function MainSidebar() {
  const pathname = usePathname();

  const navItems = [
    { label: "Home", href: "/", icon: Home },
    { label: "Tasks", href: "/tasks", icon: CheckSquare },
    { label: "Calendar", href: "/calendar", icon: Calendar },
    { label: "Habits", href: "/habits", icon: Flame },
    { label: "Focus", href: "/focus", icon: Clock },
    { label: "Projects", href: "/projects", icon: Briefcase },
    { label: "Notes", href: "/notes", icon: BookOpen },
    { label: "Study", href: "/study", icon: GraduationCap },
    { label: "Content", href: "/content", icon: Share2 },
  ];

  return (
    <aside className="w-16 sm:w-56 border-r border-border bg-[#0e0e0e] flex flex-col justify-between py-4 select-none shrink-0">
      <div className="space-y-6">
        {/* Brand / Logo */}
        <div className="px-3 sm:px-4 flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-xl bg-gradient-to-tr from-primary to-orange-400 flex items-center justify-center text-primary-foreground shadow-md shadow-primary/20 shrink-0">
            <Sparkles className="w-4 h-4 fill-current" />
          </div>
          <div className="hidden sm:block">
            <h2 className="text-sm font-extrabold tracking-tight text-foreground">
              Life OS
            </h2>
            <p className="text-[10px] text-muted-foreground font-mono">
              v2.1 Pitch Dark
            </p>
          </div>
        </div>

        {/* Navigation list */}
        <nav className="space-y-1 px-2">
          {navItems.map((item) => {
            const isActive =
              item.href === "/"
                ? pathname === "/"
                : pathname.startsWith(item.href);

            return (
              <Link
                key={item.label}
                href={item.href}
                className={cn(
                  "flex items-center gap-3 px-3 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-all group",
                  isActive
                    ? "bg-primary/15 text-primary border border-primary/30 shadow-xs"
                    : "text-muted-foreground hover:bg-muted/40 hover:text-foreground"
                )}
                title={item.label}
              >
                <item.icon
                  className={cn(
                    "w-4 h-4 shrink-0 transition-transform group-hover:scale-110",
                    isActive ? "text-primary" : "text-muted-foreground"
                  )}
                />
                <span className="hidden sm:inline-block">{item.label}</span>
              </Link>
            );
          })}
        </nav>
      </div>

      {/* Footer Nav */}
      <div className="px-2 border-t border-border/40 pt-3">
        <Link
          href="/components"
          className="flex items-center gap-3 px-3 py-2 rounded-xl text-xs font-medium text-muted-foreground hover:bg-muted/40 hover:text-foreground transition-all"
          title="Component Catalog"
        >
          <SlidersHorizontal className="w-4 h-4 shrink-0" />
          <span className="hidden sm:inline-block">Catalog</span>
        </Link>
      </div>
    </aside>
  );
}
