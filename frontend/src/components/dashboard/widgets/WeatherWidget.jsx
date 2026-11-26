"use client";

import { motion } from "framer-motion";
import { CloudSun, Droplets, Wind, MapPin } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

export default function WeatherWidget() {
  return (
    <motion.div initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.35 }}>
      <Card className="relative overflow-hidden bg-gradient-to-br from-amber-50/60 via-white to-orange-50/30 p-6 dark:from-amber-950/20 dark:via-[var(--color-surface)] dark:to-orange-950/10">
        <div className="pointer-events-none absolute -right-8 -top-8 h-32 w-32 rounded-full bg-amber-200/30 blur-2xl" />

        <div className="relative flex items-start justify-between">
          <div>
            <p className="section-label text-amber-600">Weather</p>
            <div className="mt-2 flex items-center gap-2">
              <MapPin className="h-4 w-4 text-[var(--color-text-muted)]" />
              <h2 className="section-title">Hyderabad, Telangana</h2>
            </div>
          </div>
          <div className="rounded-xl bg-white/80 p-3 shadow-sm text-amber-500 dark:bg-amber-950/30">
            <CloudSun className="h-6 w-6" />
          </div>
        </div>

        <div className="relative mt-6">
          <p className="text-sm text-[var(--color-text-secondary)]">Temperature</p>
          <div className="mt-1 flex items-end gap-3">
            <p className="text-5xl font-bold tracking-tight text-[var(--color-text)]">28°C</p>
            <Badge variant="warning" className="mb-2">Feels like 31°C</Badge>
          </div>
        </div>

        <div className="relative mt-6 grid grid-cols-2 gap-3">
          <div className="rounded-xl border border-[var(--color-border-subtle)] bg-white/70 p-4 backdrop-blur-sm dark:bg-[var(--color-bg-subtle)]/50">
            <div className="mb-2 flex items-center gap-2">
              <Droplets className="h-4 w-4 text-sky-500" />
              <span className="text-xs font-medium text-[var(--color-text-secondary)]">Humidity</span>
            </div>
            <p className="text-2xl font-bold text-[var(--color-text)]">68%</p>
          </div>
          <div className="rounded-xl border border-[var(--color-border-subtle)] bg-white/70 p-4 backdrop-blur-sm dark:bg-[var(--color-bg-subtle)]/50">
            <div className="mb-2 flex items-center gap-2">
              <Wind className="h-4 w-4 text-[var(--color-text-muted)]" />
              <span className="text-xs font-medium text-[var(--color-text-secondary)]">Wind</span>
            </div>
            <p className="text-2xl font-bold text-[var(--color-text)]">12 km/h</p>
          </div>
        </div>
      </Card>
    </motion.div>
  );
}
