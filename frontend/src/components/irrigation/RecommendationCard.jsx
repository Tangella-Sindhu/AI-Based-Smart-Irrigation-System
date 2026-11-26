"use client";

import { Bot } from "lucide-react";

import ListenButton from "@/components/common/ListenButton";
import { useLanguage } from "@/context/LanguageContext";

export default function RecommendationCard({ data }) {
  const { language } = useLanguage();

  if (!data) return null;

  const need = data.irrigation_needed;

  /*
   * Backend may return confidence as:
   * 72.8
   * or
   * "72.8%"
   *
   * Normalize it so the UI always shows only one %.
   */
  const rawConfidence =
    data.confidence ?? data.confidence_percent ?? 0;

  const confidence = String(rawConfidence).replace("%", "").trim();

  const liters =
    data.water_required_liters ?? data.water_liters;

  const bestTime =
    data.best_time ?? data.time;

  const voiceText = `
    AI Recommendation.
    Field: ${data.field_name || `Field ${data.field_id}`}.
    ${
      need === "Yes"
        ? "Irrigation recommended."
        : "No irrigation needed."
    }
    ${
      need === "Yes"
        ? `Water Required: ${
            liters != null
              ? `${Number(liters).toLocaleString()} Litres`
              : "not available"
          }.
          Best Time: ${
            bestTime || "not available"
          }.`
        : ""
    }
    Confidence: ${confidence} percent.
  `;

  return (
    <div
      className="
        rounded-2xl
        bg-gradient-to-r
        from-emerald-600
        to-green-500
        p-5
        text-white
        shadow-lg
        dark:from-emerald-700
        dark:to-green-600
      "
    >
      {/* Header */}

      <div className="flex items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <Bot className="h-6 w-6 shrink-0" />

          <div className="min-w-0">
            <h2 className="text-xl font-bold">
              AI Recommendation
            </h2>

            <p className="truncate text-sm text-emerald-100">
              {data.field_name ||
                `Field ${data.field_id}`}
            </p>
          </div>
        </div>

        {/* Listen */}

        <ListenButton
          value={voiceText}
          language={language}
        />
      </div>

      {/* Recommendation Status */}

      <p className="mt-4 text-base font-medium">
        {need === "Yes"
          ? "Irrigation recommended"
          : "No irrigation needed"}
      </p>

      {/* Water + Best Time */}

      {need === "Yes" && (
        <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">

          {/* Water Required */}

          <div
            className="
              rounded-xl
              bg-white/10
              p-3
              backdrop-blur-sm
            "
          >
            <p className="text-xs text-white/70">
              Water Required
            </p>

            <p className="text-xl font-bold">
              {liters != null
                ? `${Number(liters).toLocaleString()} L`
                : "—"}
            </p>
          </div>

          {/* Best Time */}

          <div
            className="
              rounded-xl
              bg-white/10
              p-3
              backdrop-blur-sm
            "
          >
            <p className="text-xs text-white/70">
              Best Time
            </p>

            <p className="text-sm font-bold">
              {bestTime || "—"}
            </p>
          </div>

        </div>
      )}

      {/* Confidence */}

      <div
        className="
          mt-5
          rounded-xl
          border
          border-white/10
          bg-white/20
          px-4
          py-3
          backdrop-blur-sm
        "
      >
        <span className="text-sm">
          Confidence:{" "}
          <strong>{confidence}%</strong>
        </span>
      </div>
    </div>
  );
}