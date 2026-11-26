"use client";

import {
  Leaf,
  Droplets,
  Gauge,
  Sprout,
} from "lucide-react";

import ListenButton from "@/components/common/ListenButton";
import { useLanguage } from "@/context/LanguageContext";

export default function CropPerformance({ prediction }) {
  const { language } = useLanguage();

  if (!prediction) return null;

  const inputs = prediction.ml_inputs || {};

  const crop =
    prediction.crop ||
    inputs.crop_type ||
    "-";

  const stage =
    inputs.crop_growth_stage ||
    "-";

  const soil =
    prediction.soil ||
    inputs.soil_type ||
    "-";

  const irrigation =
    prediction.irrigation_needed ||
    "-";

  const items = [
    {
      label: "Crop",
      value: crop,
      icon: Leaf,
    },
    {
      label: "Growth Stage",
      value: stage,
      icon: Sprout,
    },
    {
      label: "Soil Type",
      value: soil,
      icon: Gauge,
    },
    {
      label: "Irrigation",
      value:
        irrigation === "Yes"
          ? "Required"
          : irrigation === "No"
            ? "Not Required"
            : "-",
      icon: Droplets,
    },
  ];

  const listenText = `
    Crop Performance.
    Current crop and field conditions.

    Crop: ${crop}.
    Growth Stage: ${stage}.
    Soil Type: ${soil}.
    Irrigation: ${
      irrigation === "Yes"
        ? "Required"
        : irrigation === "No"
          ? "Not Required"
          : "Not available"
    }.
  `;

  return (
    <div
      className="
        rounded-3xl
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
      {/* Header */}

      <div className="mb-6 flex items-start justify-between gap-4">
        <div className="min-w-0">
          <h2
            className="
              text-2xl
              font-bold
              text-slate-900
              dark:text-white
            "
          >
            Crop Performance
          </h2>

          <p
            className="
              mt-1
              text-sm
              text-slate-500
              dark:text-slate-400
            "
          >
            Current crop and field conditions
          </p>
        </div>

        {/* Listen */}

        <ListenButton
          value={listenText}
          language={language}
        />
      </div>

      <div className="space-y-4">
        {items.map((item) => {
          const Icon = item.icon;

          return (
            <div
              key={item.label}
              className="
                flex
                items-center
                justify-between
                gap-4
                rounded-xl
                border
                border-slate-200
                bg-slate-50
                p-4
                dark:border-slate-700
                dark:bg-slate-800
              "
            >
              <div className="flex min-w-0 items-center gap-3">
                <div
                  className="
                    shrink-0
                    rounded-lg
                    bg-emerald-100
                    p-2
                    dark:bg-emerald-950/50
                  "
                >
                  <Icon
                    className="
                      h-5
                      w-5
                      text-emerald-600
                      dark:text-emerald-400
                    "
                  />
                </div>

                <span
                  className="
                    text-sm
                    text-slate-600
                    dark:text-slate-400
                  "
                >
                  {item.label}
                </span>
              </div>

              <strong
                className="
                  max-w-[50%]
                  text-right
                  text-sm
                  text-slate-900
                  dark:text-white
                "
              >
                {item.value}
              </strong>
            </div>
          );
        })}
      </div>
    </div>
  );
}