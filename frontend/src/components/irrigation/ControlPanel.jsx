"use client";

import { Play, Square, SlidersHorizontal } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";

export default function ControlPanel() {
  const start = () => {
    toast.success("Irrigation started successfully");
  };

  const stop = () => {
    toast.error("Irrigation stopped");
  };

  return (
    <div className="rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] p-6 shadow-[var(--shadow-sm)]">
      <div className="mb-6 flex items-center gap-3">
        <div className="rounded-xl bg-[var(--color-bg-subtle)] p-2.5 text-[var(--color-text-secondary)]">
          <SlidersHorizontal className="h-5 w-5" />
        </div>
        <div>
          <h2 className="section-title">Manual control</h2>
          <p className="mt-1 text-sm text-[var(--color-text-muted)]">Start, pause, or stop irrigation from a single place.</p>
        </div>
      </div>

      <div className="flex flex-wrap gap-3">
        <Button onClick={start} size="lg" className="gap-2">
          <Play className="h-4 w-4" />
          Start irrigation
        </Button>
        <Button onClick={stop} variant="outline" size="lg" className="gap-2">
          <Square className="h-4 w-4" />
          Stop irrigation
        </Button>
      </div>
    </div>
  );
}
