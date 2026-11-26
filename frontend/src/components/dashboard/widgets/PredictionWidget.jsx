"use client";

import { motion } from "framer-motion";
import { Bot, Sparkles, Clock } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

export default function PredictionWidget() {
  return (
    <motion.div initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.35, delay: 0.06 }}>
      <Card className="relative flex h-full flex-col overflow-hidden bg-gradient-to-br from-emerald-50/60 via-white to-teal-50/30 p-6 dark:from-emerald-950/20 dark:via-[var(--color-surface)] dark:to-teal-950/10">
        <div className="pointer-events-none absolute -right-6 -bottom-6 h-28 w-28 rounded-full bg-emerald-200/30 blur-2xl" />

        <div className="relative flex items-start justify-between">
          <div>
            <p className="section-label">AI Recommendation</p>
            <h2 className="section-title mt-1">Next Action</h2>
          </div>
          <div className="rounded-xl bg-white/80 p-3 shadow-sm text-emerald-600 dark:bg-emerald-950/30">
            <Bot className="h-6 w-6" />
          </div>
        </div>

        <div className="relative mt-5 flex-1 rounded-xl border border-emerald-100/80 bg-white/80 p-5 dark:border-emerald-900/30 dark:bg-[var(--color-bg-subtle)]/50">
          <div className="flex items-start justify-between">
            <div>
              <p className="text-xs font-medium uppercase tracking-wider text-[var(--color-text-muted)]">Status</p>
              <p className="mt-1 text-2xl font-bold text-emerald-600 dark:text-emerald-400">Optimal</p>
            </div>
            <Sparkles className="h-5 w-5 animate-pulse-soft text-emerald-500" />
          </div>

          <p className="mt-4 text-sm leading-relaxed text-[var(--color-text-secondary)]">
            Irrigate in 12 hours. Soil moisture will drop below optimal. Rain expected in 8 hours.
          </p>

          <div className="mt-4 flex flex-wrap items-center gap-2">
            <Badge variant="success">Confidence: 96%</Badge>
            <Badge variant="outline" className="gap-1">
              <Clock className="h-3 w-3" />
              12h window
            </Badge>
          </div>
        </div>
      </Card>
    </motion.div>
  );
}
