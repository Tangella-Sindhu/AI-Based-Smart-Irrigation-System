"use client";

import { useLanguage } from "@/context/LanguageContext";

import {
  Bot,
  Droplets,
  Clock3,
  Brain,
} from "lucide-react";

import ListenButton from "@/components/common/ListenButton";

export default function AIInsights({ prediction }) {
  const { language } = useLanguage();

  if (!prediction) return null;

  const irrigationNeeded =
    prediction.irrigation_needed === "Yes";

  const water =
    prediction.water_required_liters != null
      ? Number(prediction.water_required_liters)
      : 0;

  const bestTime = prediction.best_time;
  const confidence = prediction.confidence;
  const recommendation = prediction.recommendation;

  const listenText = `
    AI Insights.
    Analysis for ${prediction.field_name || "selected field"}.

    Irrigation Status.
    ${
      irrigationNeeded
        ? `Irrigation is required. The AI model predicts approximately ${water.toLocaleString()} litres of water.`
        : "The AI model currently recommends no irrigation."
    }

    ${
      irrigationNeeded
        ? `Recommended Time. ${bestTime || "Time not available"}.`
        : ""
    }

    AI Reason.
    ${
      recommendation ||
      "Recommendation generated from the current field and weather conditions."
    }

    Model Confidence.
    ${
      confidence != null
        ? `${confidence} percent.`
        : "Not available."
    }
  `;

  return (
    <div
      className="
        rounded-3xl
        bg-gradient-to-br
        from-emerald-600
        to-green-500
        p-6
        text-white
        shadow-lg
        dark:from-emerald-700
        dark:to-green-600
      "
    >
      {/* Header */}

      <div className="flex items-start justify-between gap-4">
        <div className="flex items-center gap-3">
          <Bot className="h-7 w-7 shrink-0" />

          <div className="min-w-0">
            <h2 className="text-2xl font-bold">
              AI Insights
            </h2>

            <p className="truncate text-sm text-emerald-100">
              Analysis for{" "}
              {prediction.field_name || "selected field"}
            </p>
          </div>
        </div>

        {/* Listen */}

        <ListenButton
          value={listenText}
          language={language}
        />
      </div>

      <div className="mt-6 space-y-4">

        {/* Irrigation Status */}

        <div
          className="
            flex
            items-start
            gap-3
            rounded-xl
            border
            border-white/10
            bg-white/15
            p-4
            backdrop-blur-sm
          "
        >
          <Droplets className="mt-0.5 h-5 w-5 shrink-0" />

          <div>
            <p className="font-semibold">
              Irrigation Status
            </p>

            <p className="mt-1 text-sm text-white/85">
              {irrigationNeeded
                ? `Irrigation is required. The AI model predicts approximately ${water.toLocaleString()} litres of water.`
                : "The AI model currently recommends no irrigation."}
            </p>
          </div>
        </div>

        {/* Recommended Time */}

        {irrigationNeeded && (
          <div
            className="
              flex
              items-start
              gap-3
              rounded-xl
              border
              border-white/10
              bg-white/15
              p-4
              backdrop-blur-sm
            "
          >
            <Clock3 className="mt-0.5 h-5 w-5 shrink-0" />

            <div>
              <p className="font-semibold">
                Recommended Time
              </p>

              <p className="mt-1 text-sm text-white/85">
                {bestTime || "Time not available"}
              </p>
            </div>
          </div>
        )}

        {/* AI Reason */}

        <div
          className="
            flex
            items-start
            gap-3
            rounded-xl
            border
            border-white/10
            bg-white/15
            p-4
            backdrop-blur-sm
          "
        >
          <Brain className="mt-0.5 h-5 w-5 shrink-0" />

          <div className="min-w-0">
            <p className="font-semibold">
              AI Reason
            </p>

            <p className="mt-1 text-sm text-white/85">
              {recommendation ||
                "Recommendation generated from the current field and weather conditions."}
            </p>
          </div>
        </div>

        {/* Confidence */}

        <div
          className="
            rounded-xl
            border
            border-white/10
            bg-white/20
            p-4
          "
        >
          <div className="flex justify-between gap-4">
            <span>
              Model Confidence
            </span>

            <strong>
              {confidence != null
                ? `${confidence}%`
                : "N/A"}
            </strong>
          </div>
        </div>

      </div>
    </div>
  );
}