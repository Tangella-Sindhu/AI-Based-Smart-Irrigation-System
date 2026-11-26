"use client";

import { motion } from "framer-motion";
import { Droplets, TrendingDown } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";

export default function WaterUsageWidget() {
  return (
    <motion.div initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.35, delay: 0.1 }}>
      <Card className="flex h-full flex-col p-6">
        <div className="flex items-start justify-between">
          <div>
            <p className="section-label text-[var(--color-text-muted)]">Resource</p>
            <h2 className="section-title mt-1">Water Usage</h2>
          </div>
          <div className="rounded-xl bg-sky-50 p-3 text-sky-600 dark:bg-sky-950/40 dark:text-sky-400">
            <Droplets className="h-6 w-6" />
          </div>
        </div>

        <div className="mt-6 flex-1 space-y-6">
          <div>
            <div className="mb-3 flex items-center justify-between">
              <p className="text-sm font-medium text-[var(--color-text-secondary)]">Today</p>
              <p className="text-2xl font-bold text-[var(--color-text)]">45L</p>
            </div>
            <Progress value={60} className="h-2.5" />
            <p className="mt-2 text-xs text-[var(--color-text-muted)]">60% of daily quota</p>
          </div>

          <div>
            <div className="mb-3 flex items-center justify-between">
              <p className="text-sm font-medium text-[var(--color-text-secondary)]">This Week</p>
              <p className="text-2xl font-bold text-[var(--color-text)]">280L</p>
            </div>
            <Progress value={45} className="h-2.5" />
            <p className="mt-2 text-xs text-[var(--color-text-muted)]">45% of weekly quota</p>
          </div>

          <div className="rounded-xl border border-emerald-100/80 bg-gradient-to-br from-emerald-50/80 to-white p-4 dark:border-emerald-900/30 dark:from-emerald-950/20 dark:to-[var(--color-surface)]">
            <div className="mb-2 flex items-center gap-2">
              <TrendingDown className="h-4 w-4 text-emerald-600" />
              <span className="text-sm font-medium text-[var(--color-text-secondary)]">Savings</span>
            </div>
            <p className="text-3xl font-bold text-emerald-600 dark:text-emerald-400">↓ 18%</p>
            <p className="mt-1 text-xs text-[var(--color-text-muted)]">vs. last week</p>
          </div>
        </div>

        <div className="mt-5">
          <Badge variant="success">Optimal efficiency</Badge>
        </div>
      </Card>
    </motion.div>
  );
}
