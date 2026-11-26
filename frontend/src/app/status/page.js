"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import Link from "next/link";
import { Leaf, Server, Database, ArrowRight, CheckCircle2, XCircle, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { checkHealth } from "@/services/authService";

export default function StatusPage() {
  const [status, setStatus] = useState({
    backend: "Checking...",
    database: "Checking...",
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    checkHealth()
      .then((data) => {
        setStatus(data);
        setLoading(false);
      })
      .catch(() => {
        setStatus({
          backend: "Offline",
          database: "Disconnected",
        });
        setLoading(false);
      });
  }, []);

  const isOnline = status.backend !== "Offline" && status.backend !== "Checking...";

  return (
    <main className="relative flex min-h-screen flex-col items-center justify-center overflow-hidden page-bg p-6">
      <div className="pointer-events-none absolute -left-32 -top-32 h-96 w-96 rounded-full bg-emerald-200/20 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-32 -right-32 h-96 w-96 rounded-full bg-sky-200/20 blur-3xl" />

      <motion.div
        initial={{ opacity: 0, y: 24 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="relative w-full max-w-lg text-center"
      >
        <div className="mx-auto mb-6 flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-[#1b5e20] to-[#43a047] text-white shadow-[var(--shadow-brand)]">
          <Leaf className="h-8 w-8" />
        </div>

        <Badge variant="secondary" className="mb-4">AI-Powered · Mobile-First PWA</Badge>

        <h1 className="text-3xl font-bold tracking-tight text-[var(--color-text)] sm:text-4xl">
          SmartIrrigation
        </h1>
        <p className="mt-3 text-base text-[var(--color-text-secondary)]">
          Predictive water scheduling and crop optimization for sustainable farming.
        </p>

        <div className="mt-8 rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] p-6 shadow-[var(--shadow-md)]">
          <p className="mb-4 text-xs font-bold uppercase tracking-widest text-[var(--color-text-muted)]">
            System Status
          </p>

          <div className="space-y-4">
            <div className="flex items-center justify-between rounded-xl bg-[var(--color-bg-subtle)] px-4 py-3">
              <div className="flex items-center gap-3">
                <Server className="h-5 w-5 text-[var(--color-text-muted)]" />
                <span className="text-sm font-medium text-[var(--color-text-secondary)]">Backend</span>
              </div>
              <div className="flex items-center gap-2">
                {loading ? (
                  <Loader2 className="h-4 w-4 animate-spin text-[var(--color-text-muted)]" />
                ) : isOnline ? (
                  <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                ) : (
                  <XCircle className="h-4 w-4 text-rose-500" />
                )}
                <span className={`text-sm font-semibold ${isOnline ? "text-emerald-600" : "text-[var(--color-text)]"}`}>
                  {status.backend}
                </span>
              </div>
            </div>

            <div className="flex items-center justify-between rounded-xl bg-[var(--color-bg-subtle)] px-4 py-3">
              <div className="flex items-center gap-3">
                <Database className="h-5 w-5 text-[var(--color-text-muted)]" />
                <span className="text-sm font-medium text-[var(--color-text-secondary)]">Database</span>
              </div>
              <div className="flex items-center gap-2">
                {loading ? (
                  <Loader2 className="h-4 w-4 animate-spin text-[var(--color-text-muted)]" />
                ) : status.database === "Disconnected" ? (
                  <XCircle className="h-4 w-4 text-rose-500" />
                ) : (
                  <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                )}
                <span className="text-sm font-semibold text-[var(--color-text)]">{status.database}</span>
              </div>
            </div>
          </div>
        </div>

        <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:justify-center">
          <Link href="/login">
            <Button size="lg" className="w-full gap-2 sm:w-auto">
              Get Started
              <ArrowRight className="h-4 w-4" />
            </Button>
          </Link>
          <Link href="/dashboard">
            <Button variant="outline" size="lg" className="w-full sm:w-auto">
              Open Dashboard
            </Button>
          </Link>
        </div>
      </motion.div>
    </main>
  );
}
