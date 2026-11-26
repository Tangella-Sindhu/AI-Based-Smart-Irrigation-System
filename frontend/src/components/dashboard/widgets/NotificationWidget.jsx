"use client";

import { motion } from "framer-motion";
import { Bell, AlertCircle, CheckCircle, CloudRain } from "lucide-react";
import { Card } from "@/components/ui/card";

export default function NotificationWidget() {
  const notifications = [
    { icon: AlertCircle, title: "Soil moisture low", detail: "Irrigation recommended", variant: "warning", time: "2 hours ago" },
    { icon: CloudRain, title: "Rain expected", detail: "60% chance in 6 hours", variant: "info", time: "4 hours ago" },
    { icon: CheckCircle, title: "Pump online", detail: "System running normally", variant: "success", time: "1 day ago" },
  ];

  const variantStyles = {
    warning: "border-amber-100/80 bg-amber-50/60 dark:border-amber-900/30 dark:bg-amber-950/20",
    info: "border-sky-100/80 bg-sky-50/60 dark:border-sky-900/30 dark:bg-sky-950/20",
    success: "border-emerald-100/80 bg-emerald-50/60 dark:border-emerald-900/30 dark:bg-emerald-950/20",
  };

  const iconStyles = {
    warning: "text-amber-600 bg-amber-100 dark:bg-amber-900/40",
    info: "text-sky-600 bg-sky-100 dark:bg-sky-900/40",
    success: "text-emerald-600 bg-emerald-100 dark:bg-emerald-900/40",
  };

  return (
    <motion.div initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.35, delay: 0.08 }}>
      <Card className="flex h-full flex-col p-6">
        <div className="flex items-start justify-between">
          <div>
            <p className="section-label text-[var(--color-text-muted)]">Activity</p>
            <h2 className="section-title mt-1">Notifications</h2>
          </div>
          <div className="relative rounded-xl bg-[var(--color-bg-subtle)] p-3 text-[var(--color-text-secondary)]">
            <Bell className="h-6 w-6" />
            <span className="absolute -right-1 -top-1 flex h-4 w-4 items-center justify-center rounded-full bg-rose-500 text-[10px] font-bold text-white">
              3
            </span>
          </div>
        </div>

        <div className="mt-5 space-y-3">
          {notifications.map((notif, idx) => {
            const Icon = notif.icon;

            return (
              <div
                key={idx}
                className={`rounded-xl border p-3.5 transition-all duration-200 hover:shadow-sm ${variantStyles[notif.variant]}`}
              >
                <div className="flex items-start gap-3">
                  <div className={`flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-lg ${iconStyles[notif.variant]}`}>
                    <Icon className="h-4 w-4" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-semibold text-[var(--color-text)]">{notif.title}</p>
                    <p className="mt-0.5 text-xs text-[var(--color-text-secondary)]">{notif.detail}</p>
                    <p className="mt-2 text-[10px] font-medium uppercase tracking-wider text-[var(--color-text-muted)]">
                      {notif.time}
                    </p>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </Card>
    </motion.div>
  );
}
