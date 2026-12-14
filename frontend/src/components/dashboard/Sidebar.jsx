"use client";

import { useState, useEffect } from "react";
import { getAuthHeaders } from "@/lib/api";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  Home,
  CloudSun,
  Droplets,
  Bot,
  BarChart2,
  Bell,
  User,
  LogOut,
  Leaf,
  Sprout,
  ShieldCheck,
  Menu,
  X,
} from "lucide-react";

export default function Sidebar() {
  const pathname = usePathname();
  const router = useRouter();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [user, setUser] = useState(null);

  useEffect(() => {
    if (typeof window !== "undefined") {
      const stored = localStorage.getItem("user");
      if (stored) {
        try {
          setUser(JSON.parse(stored));
        } catch (e) {}
      }
    }
  }, []);

  const handleSignOut = async () => {
    try {
      const token = typeof window !== "undefined" ? localStorage.getItem("token") : null;
      if (token) {
        await fetch(`${process.env.NEXT_PUBLIC_API_URL || "http://127.0.0.1:8000"}/auth/logout`, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
        });
      }
    } catch (error) {
      console.error("Logout failed", error);
    } finally {
      if (typeof window !== "undefined") {
        localStorage.removeItem("token");
        localStorage.removeItem("user");
      }
      router.push("/login");
    }
  };

  useEffect(() => {
    setMobileOpen(false);
  }, [pathname]);

  useEffect(() => {
    document.body.style.overflow = mobileOpen ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [mobileOpen]);

  const navItems = [
    { name: "Dashboard", icon: Home, href: "/dashboard" },
    { name: "My Fields", icon: Sprout, href: "/dashboard/my-fields" },
    { name: "Weather", icon: CloudSun, href: "/dashboard/weather" },
    { name: "Irrigation", icon: Droplets, href: "/dashboard/irrigation" },
    { name: "AI Prediction", icon: Bot, href: "/dashboard/ai-prediction" },
    { name: "Analytics", icon: BarChart2, href: "/dashboard/analytics" },
    { name: "Notifications", icon: Bell, href: "/dashboard/notifications" },
  ];

  const sidebarContent = (
    <>
      <div>
        <div className="mb-10 rounded-[20px] border border-emerald-100 bg-gradient-to-br from-emerald-50 via-white to-lime-50 p-4 shadow-[0_12px_30px_rgba(22,163,74,0.08)]">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-br from-[#166534] to-[#22c55e] text-white shadow-[0_12px_22px_rgba(22,163,74,0.25)]">
              <Leaf className="h-5 w-5" />
            </div>
            <div>
              <h1 className="text-base font-bold tracking-tight text-slate-900">SmartIrrigation</h1>
              <p className="text-xs text-slate-500">Smart Irrigation Platform</p>
            </div>
          </div>
        </div>

        <nav className="space-y-3">
          <div className="mb-4 px-3 text-[10px] font-bold uppercase tracking-[0.22em] text-slate-400">
            Workspace
          </div>
          {navItems.map((item) => {
            const Icon = item.icon;

            const isActive =
              item.href === "/dashboard"
                ? pathname === "/dashboard"
                : pathname.startsWith(item.href);

            return (
              <Link key={item.name} href={item.href} onClick={() => setMobileOpen(false)}>
                <div
                  className={`group relative flex items-center gap-3 rounded-xl px-4 py-3.5 transition-all duration-200 ${
                    isActive
                      ? "bg-gradient-to-r from-emerald-600 to-emerald-500 text-white shadow-[0_10px_20px_rgba(22,163,74,0.24)]"
                      : "text-slate-600 hover:bg-slate-50 hover:text-slate-900"
                  }`}
                >
                  {isActive && (
                    <span className="absolute inset-y-1 left-1 w-[3px] rounded-full bg-white/90" />
                  )}
                  <Icon
                    className={`h-[18px] w-[18px] transition-transform duration-200 ${
                      isActive ? "scale-110" : "group-hover:scale-105"
                    }`}
                  />
                  <span className="text-[15px] font-medium">{item.name}</span>
                </div>
              </Link>
            );
          })}
        </nav>
      </div>

      <div className="mt-auto pt-4 border-t border-slate-200 pb-4">
        <div className="flex items-center justify-center">
          <button
            onClick={handleSignOut}
            className="mt-3 flex w-full max-w-[220px] items-center justify-center gap-2 rounded-xl px-3 py-2 text-sm font-medium text-rose-600 transition-all duration-200 hover:bg-rose-50"
          >
            <LogOut className="h-4 w-4" />
            Sign out
          </button>
        </div>
      </div>
    </>
  );

  return (
    <>
      {/* Mobile menu button */}
      <button
        onClick={() => setMobileOpen(true)}
        className="fixed bottom-5 left-5 z-40 flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-[#1b5e20] to-[#43a047] text-white shadow-[var(--shadow-brand)] transition-transform duration-200 hover:scale-105 active:scale-95 lg:hidden"
        aria-label="Open navigation menu"
      >
        <Menu className="h-5 w-5" />
      </button>

      {/* Mobile overlay */}
      {mobileOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/50 backdrop-blur-sm lg:hidden"
          onClick={() => setMobileOpen(false)}
          aria-hidden="true"
        />
      )}

      {/* Mobile drawer */}
      <aside
        className={`fixed inset-y-0 left-0 z-50 flex w-[280px] flex-col border-r border-[var(--color-border)] bg-[var(--color-surface)] px-5 py-6 shadow-[var(--shadow-xl)] transition-transform duration-300 ease-out lg:hidden ${
          mobileOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <button
          onClick={() => setMobileOpen(false)}
          className="absolute right-4 top-4 flex h-8 w-8 items-center justify-center rounded-lg text-[var(--color-text-muted)] transition hover:bg-[var(--color-bg-subtle)]"
          aria-label="Close navigation menu"
        >
          <X className="h-4 w-4" />
        </button>
        {sidebarContent}
      </aside>

      {/* Desktop Sidebar */}
      <aside
        className="
          fixed
          top-0
          left-0
          z-40
          hidden
          h-screen
          w-[280px]
          flex-col
          overflow-y-auto
          border-r
          border-[var(--color-border)]
          bg-[var(--color-surface)]/95
          px-5
          py-6
          backdrop-blur-xl
          lg:flex
        "
      >
        {sidebarContent}
      </aside>
    </>
  );
}
