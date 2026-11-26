"use client";

import { Bell, Sun, Moon } from "lucide-react";
import { useEffect, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import { useTheme } from "@/components/common/ThemeProvider";

export default function Navbar({
  title = "Dashboard",
  subtitle = "",
}) {
  const pathname = usePathname();
  const router = useRouter();

  const { theme, setTheme } = useTheme();

  const [user, setUser] = useState(null);

  useEffect(() => {
    const storedUser = localStorage.getItem("user");

    if (storedUser) {
      try {
        setUser(JSON.parse(storedUser));
      } catch (error) {
        console.error("Invalid user data", error);
      }
    }
  }, []);

  const toggleTheme = () => {
    setTheme(theme === "dark" ? "light" : "dark");
  };

  const getPageTitle = () => {
    switch (pathname) {
      case "/dashboard":
        return "Dashboard";

      case "/dashboard/my-fields":
        return "My Fields";

      case "/dashboard/weather":
        return "Weather";

      case "/dashboard/irrigation":
        return "Irrigation";

      case "/dashboard/ai-prediction":
        return "AI Prediction";

      case "/dashboard/analytics":
        return "Analytics";

      case "/dashboard/notifications":
        return "Notifications";

      case "/dashboard/profile":
        return "Profile";

      default:
        return title;
    }
  };

  const pageTitle = getPageTitle();

  return (
    <header
      className="
        sticky top-0 z-30
        flex h-[72px]
        items-center justify-between
        bg-gradient-to-r
        from-emerald-700
        via-green-600
        to-emerald-500
        px-4
        shadow-md
        sm:px-6
        lg:px-8
      "
    >
      {/* Page Title */}
      <div className="min-w-0">
        <h1
          className="
            truncate
            text-lg
            font-bold
            tracking-tight
            text-white
            sm:text-xl
          "
        >
          {pageTitle}
        </h1>

        {subtitle && (
          <p className="truncate text-xs text-emerald-100 sm:text-sm">
            {subtitle}
          </p>
        )}
      </div>

      {/* Navbar Actions */}
      <div className="flex items-center gap-2 sm:gap-3">

        {/* Notifications */}
        <button
          type="button"
          onClick={() => router.push("/dashboard/notifications")}
          className="
            relative
            rounded-full
            border border-white/20
            bg-white/10
            p-2.5
            text-white
            shadow-sm
            backdrop-blur-sm
            transition-all
            duration-200
            hover:bg-white/20
          "
          aria-label="Notifications"
        >
          <Bell className="h-4 w-4" />

          <span
            className="
              absolute
              right-2
              top-2
              h-2
              w-2
              rounded-full
              bg-rose-400
              ring-2
              ring-emerald-600
            "
          />
        </button>

        {/* Theme Toggle */}
        <button
          type="button"
          onClick={toggleTheme}
          className="
            rounded-full
            border border-white/20
            bg-white/10
            p-2.5
            text-white
            shadow-sm
            backdrop-blur-sm
            transition-all
            duration-200
            hover:bg-white/20
          "
          aria-label={
            theme === "dark"
              ? "Switch to light mode"
              : "Switch to dark mode"
          }
          title={
            theme === "dark"
              ? "Switch to light mode"
              : "Switch to dark mode"
          }
        >
          {theme === "dark" ? (
            <Sun className="h-4 w-4" />
          ) : (
            <Moon className="h-4 w-4" />
          )}
        </button>

        {/* Profile */}
        <button
          type="button"
          onClick={() => router.push("/dashboard/profile")}
          className="
            flex
            items-center
            gap-2.5
            rounded-full
            border border-white/20
            bg-white/10
            px-2.5
            py-1.5
            text-white
            shadow-sm
            backdrop-blur-sm
            transition-all
            duration-200
            hover:bg-white/20
            sm:gap-3
            sm:px-3
            sm:py-2
          "
        >
          {/* Avatar */}
          <div
            className="
              flex
              h-8
              w-8
              shrink-0
              items-center
              justify-center
              rounded-full
              bg-white
              text-sm
              font-bold
              text-emerald-700
              shadow-sm
            "
          >
            {user?.name
              ? user.name.charAt(0).toUpperCase()
              : "G"}
          </div>

          {/* User Information */}
          <div className="hidden min-w-0 text-left sm:block">
            <p className="truncate text-sm font-semibold text-white">
              {user?.name || "Guest"}
            </p>

            <p className="text-xs text-emerald-100">
              Farmer
            </p>
          </div>
        </button>

      </div>
    </header>
  );
}