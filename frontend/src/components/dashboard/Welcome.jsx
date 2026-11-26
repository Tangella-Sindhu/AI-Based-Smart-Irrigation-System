"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import {
  Sparkles,
  Droplets,
  ArrowRight,
  Mic,
} from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useLanguage } from "@/context/LanguageContext";

export default function Welcome() {
  const { language, translate } = useLanguage();

  const [translated, setTranslated] = useState({});

  useEffect(() => {
    let cancelled = false;

    async function loadTranslations() {
      if (language === "English") {
        setTranslated({});
        return;
      }

      const texts = [
        "Farm Intelligence",
        "Welcome back, Sindhu",
        "Monitor soil health, irrigation schedules, and weather conditions in one command center. Your farm's data, real-time.",
        "View Irrigation",
        "Weather Insights",
        "Live moisture tracking",
        "Rain probability",
        "Autonomous control",
        "Voice queries",
        "Hindi · Kannada",
      ];

      try {
        const results = await Promise.all(
          texts.map(async (text) => {
            const result = await translate(text);
            return [text, result];
          })
        );

        if (!cancelled) {
          setTranslated(
            Object.fromEntries(results)
          );
        }
      } catch (error) {
        console.error(
          "Welcome translation failed:",
          error
        );
      }
    }

    loadTranslations();

    return () => {
      cancelled = true;
    };
  }, [language, translate]);

  const t = (text) =>
    translated[text] || text;

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
      className="relative overflow-hidden rounded-2xl border border-[var(--color-border)] bg-gradient-to-br from-emerald-50/80 via-white to-sky-50/30 p-6 shadow-[var(--shadow-sm)] sm:p-8 dark:from-emerald-950/20 dark:via-[var(--color-surface)] dark:to-sky-950/10"
    >
      <div className="pointer-events-none absolute -right-16 -top-16 h-64 w-64 rounded-full bg-emerald-200/20 blur-3xl dark:bg-emerald-800/10" />

      <div className="pointer-events-none absolute -bottom-8 -left-8 h-48 w-48 rounded-full bg-sky-200/20 blur-3xl dark:bg-sky-800/10" />

      <div className="relative flex flex-col items-start justify-between gap-6 lg:flex-row lg:items-end">

        <div className="max-w-3xl">

          <div className="mb-4 flex flex-wrap items-center gap-2">

            <div className="rounded-xl bg-emerald-100 p-2 dark:bg-emerald-900/40">
              <Sparkles className="h-5 w-5 text-emerald-600 dark:text-emerald-400" />
            </div>

            <Badge variant="secondary">
              {t("Farm Intelligence")}
            </Badge>

            <Badge
              variant="outline"
              className="gap-1"
            >
              <Mic className="h-3 w-3" />
              {language === "English"
                ? "Hindi · Kannada"
                : t("Hindi · Kannada")}
            </Badge>

          </div>

          <h1 className="text-3xl font-bold tracking-tight text-[var(--color-text)] sm:text-4xl lg:text-5xl">
            {t("Welcome back, Sindhu")}
          </h1>

          <p className="mt-3 max-w-2xl text-base leading-relaxed text-[var(--color-text-secondary)] sm:text-lg">
            {t(
              "Monitor soil health, irrigation schedules, and weather conditions in one command center. Your farm's data, real-time."
            )}
          </p>

        </div>

        <div className="flex flex-wrap gap-3">

          <Link href="/irrigation">
            <Button
              className="gap-2"
              size="lg"
            >
              <Droplets className="h-5 w-5" />

              {t("View Irrigation")}
            </Button>
          </Link>

          <Link href="/weather">
            <Button
              variant="outline"
              className="gap-2"
              size="lg"
            >
              {t("Weather Insights")}

              <ArrowRight className="h-5 w-5" />
            </Button>
          </Link>

        </div>

      </div>

      <div className="relative mt-6 flex flex-wrap gap-2 border-t border-[var(--color-border-subtle)] pt-6 sm:mt-8">

        <Badge variant="outline">
          ✓ {t("Live moisture tracking")}
        </Badge>

        <Badge variant="outline">
          ✓ {t("Rain probability")}
        </Badge>

        <Badge variant="outline">
          ✓ {t("Autonomous control")}
        </Badge>

        <Badge variant="outline">
          ✓ {t("Voice queries")}
        </Badge>

      </div>

    </motion.div>
  );
}