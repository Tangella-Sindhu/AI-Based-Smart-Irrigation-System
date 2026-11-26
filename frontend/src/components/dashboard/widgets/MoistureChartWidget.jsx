"use client";

import { motion } from "framer-motion";
import { Activity, ArrowUp } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

export default function MoistureChartWidget() {
  const data = [
    { day: "Mon", moisture: 65 },
    { day: "Tue", moisture: 68 },
    { day: "Wed", moisture: 72 },
    { day: "Thu", moisture: 68 },
    { day: "Fri", moisture: 75 },
    { day: "Sat", moisture: 78 },
    { day: "Sun", moisture: 72 },
  ];

  const maxMoisture = 100;

  return (
    <motion.div initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.35, delay: 0.12 }}>
      <Card className="flex h-full flex-col p-6">
        <div className="flex items-start justify-between">
          <div>
            <p className="section-label text-[var(--color-text-muted)]">Analytics</p>
            <h2 className="section-title mt-1">Soil Moisture</h2>
          </div>
          <div className="rounded-xl bg-emerald-50 p-3 text-emerald-600 dark:bg-emerald-950/40 dark:text-emerald-400">
            <Activity className="h-6 w-6" />
          </div>
        </div>

        <div className="mt-6 flex h-36 flex-1 items-end justify-between gap-2">
          {data.map((item, idx) => (
            <div key={idx} className="group flex flex-1 flex-col items-center gap-2">
              <div className="relative flex w-full flex-1 items-end">
                <div
                  className="w-full rounded-t-lg bg-gradient-to-t from-[#1b5e20] via-[#2e7d32] to-[#66bb6a] transition-all duration-300 group-hover:opacity-80 group-hover:shadow-md"
                  style={{ height: `${(item.moisture / maxMoisture) * 100}%`, minHeight: "8px" }}
                />
              </div>
              <p className="text-[10px] font-semibold text-[var(--color-text-muted)] sm:text-xs">{item.day}</p>
            </div>
          ))}
        </div>

        <div className="mt-6 grid grid-cols-3 gap-3 border-t border-[var(--color-border-subtle)] pt-5">
          <div>
            <p className="text-xs text-[var(--color-text-muted)]">Current</p>
            <p className="mt-1 text-xl font-bold text-[var(--color-text)]">72%</p>
          </div>
          <div>
            <p className="text-xs text-[var(--color-text-muted)]">Average</p>
            <p className="mt-1 text-xl font-bold text-[var(--color-text)]">71%</p>
          </div>
          <div>
            <p className="text-xs text-[var(--color-text-muted)]">Trend</p>
            <div className="mt-1 flex items-center gap-1">
              <ArrowUp className="h-4 w-4 text-emerald-600" />
              <Badge variant="success">+2%</Badge>
            </div>
          </div>
        </div>
      </Card>
    </motion.div>
  );
}
