"use client";

import {
  Droplets,
  Sprout,
  Brain,
  CloudSun,
} from "lucide-react";

export default function OverviewCards({ prediction }) {
  if (!prediction) {
    return (
      <div
        className="
          rounded-2xl
          border
          border-slate-200
          bg-white
          p-6
          text-center
          shadow-sm
          dark:border-slate-700
          dark:bg-slate-900
        "
      >
        <p className="text-slate-500 dark:text-slate-400">
          Select a field to view analytics.
        </p>
      </div>
    );
  }

  const inputs = prediction.ml_inputs || {};

  const cards = [
    {
      title: "Water Required",
      value:
        prediction.water_required_liters != null
          ? `${Number(
              prediction.water_required_liters
            ).toLocaleString()} L`
          : "0 L",
      icon: Droplets,
    },
    {
      title: "Irrigation Status",
      value:
        prediction.irrigation_needed === "Yes"
          ? "Required"
          : "Not Required",
      icon: Sprout,
    },
    {
      title: "AI Confidence",
      value:
        prediction.confidence != null
          ? `${prediction.confidence}%`
          : "-",
      icon: Brain,
    },
    {
      title: "Temperature",
      value:
        inputs.temperature_c != null
          ? `${inputs.temperature_c}°C`
          : "-",
      icon: CloudSun,
    },
  ];

  return (
    <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-4">
      {cards.map((card) => {
        const Icon = card.icon;

        return (
          <div
            key={card.title}
            className="
              rounded-2xl
              border
              border-slate-200
              bg-white
              p-5
              shadow-sm
              sm:p-6
              dark:border-slate-700
              dark:bg-slate-900
            "
          >
            <div className="flex items-center justify-between gap-4">
              <div className="min-w-0">
                <p
                  className="
                    text-sm
                    text-slate-500
                    dark:text-slate-400
                  "
                >
                  {card.title}
                </p>

                <h2
                  className="
                    mt-2
                    break-words
                    text-2xl
                    font-bold
                    text-slate-900
                    dark:text-white
                  "
                >
                  {card.value}
                </h2>
              </div>

              <div
                className="
                  shrink-0
                  rounded-xl
                  bg-emerald-100
                  p-3
                  dark:bg-emerald-950/50
                "
              >
                <Icon
                  className="
                    h-6
                    w-6
                    text-emerald-600
                    dark:text-emerald-400
                  "
                />
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}