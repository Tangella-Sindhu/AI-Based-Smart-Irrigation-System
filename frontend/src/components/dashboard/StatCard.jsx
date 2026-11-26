"use client";

import { motion } from "framer-motion";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { TrendingUp, TrendingDown } from "lucide-react";

export default function StatCard({ icon: Icon, label, value, change, trend, delay = 0 }) {
  const isPositive = trend?.startsWith("+") || trend === "Optimal";

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35, delay }}
    >
      <Card className="group relative overflow-hidden p-5 transition-all duration-300 hover:-translate-y-1 hover:shadow-[var(--shadow-md)] sm:p-6">
        <div className="pointer-events-none absolute -right-4 -top-4 h-24 w-24 rounded-full bg-emerald-50 opacity-0 transition-opacity duration-300 group-hover:opacity-100 dark:bg-emerald-950/30" />

        <div className="relative flex items-start justify-between">
          <p className="text-xs font-semibold uppercase tracking-wider text-[var(--color-text-muted)]">{label}</p>
          <div className="rounded-xl bg-gradient-to-br from-emerald-50 to-emerald-100/50 p-2.5 text-emerald-600 transition-transform duration-300 group-hover:scale-110 dark:from-emerald-950/50 dark:to-emerald-900/30 dark:text-emerald-400">
            <Icon className="h-5 w-5" />
          </div>
        </div>

        <div className="relative mt-4">
          <p className="text-3xl font-bold tracking-tight text-[var(--color-text)] sm:text-4xl">{value}</p>
          <p className="mt-1.5 text-sm text-[var(--color-text-secondary)]">{change}</p>
        </div>

        {trend && (
          <div className="relative mt-4 flex items-center gap-1.5">
            {isPositive ? (
              <TrendingUp className="h-3.5 w-3.5 text-emerald-600" />
            ) : (
              <TrendingDown className="h-3.5 w-3.5 text-amber-600" />
            )}
            <Badge variant={isPositive ? "success" : "secondary"}>{trend}</Badge>
          </div>
        )}
      </Card>
    </motion.div>
  );
}
