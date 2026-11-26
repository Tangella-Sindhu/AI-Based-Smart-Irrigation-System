"use client";

import {
  Leaf,
  Sprout,
  Droplets,
  BadgeCheck,
} from "lucide-react";

export default function PredictionSummary({ prediction }) {
  const items = [
    {
      title: "Crop",
      value: prediction?.crop || "-",
      icon: Leaf,
    },
    {
      title: "Soil",
      value: prediction?.soil || "-",
      icon: Sprout,
    },
    {
      title: "Irrigation",
      value: prediction?.irrigation_needed || "-",
      icon: Droplets,
    },
    {
      title: "Confidence",
      value:
        prediction?.confidence !== undefined
          ? `${prediction.confidence}%`
          : "-",
      icon: BadgeCheck,
    },
  ];

  return (
    <div className="relative">
      <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-4">
        {items.map((item) => {
          const Icon = item.icon;

          return (
            <div
              key={item.title}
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
                    {item.title}
                  </p>

                  <h3
                    className="
                      mt-2
                      break-words
                      text-2xl
                      font-bold
                      text-slate-900
                      dark:text-white
                    "
                  >
                    {item.value}
                  </h3>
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
    </div>
  );
}