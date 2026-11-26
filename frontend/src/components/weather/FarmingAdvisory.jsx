"use client";

import { useRef } from "react";

import {
  Sprout,
  Droplets,
  MapPin,
  Clock3,
  CheckCircle2,
} from "lucide-react";

import { useField } from "@/context/FieldContext";
import { useLanguage } from "@/context/LanguageContext";

import ListenButton from "@/components/common/ListenButton";

export default function FarmingAdvisory() {
  const { selectedField } = useField();
  const { language } = useLanguage();

  const advisoryRef = useRef(null);

  if (!selectedField) {
    return (
      <div
        className="
          rounded-3xl
          border
          border-slate-200
          bg-white
          p-6
          shadow-sm
          dark:border-slate-700
          dark:bg-slate-900
        "
      >
        <div className="flex items-center gap-3">
          <Sprout className="h-6 w-6 text-green-600 dark:text-green-400" />

          <h2 className="text-2xl font-bold text-slate-900 dark:text-white">
            Farming Advisory
          </h2>
        </div>

        <div className="mt-8 text-center text-slate-500 dark:text-slate-400">
          Select a field to view farming advisory.
        </div>
      </div>
    );
  }

  const advisoryText = `
    Farming Advisory.

    Crop: ${selectedField.crop_name}.
    Water Source: ${selectedField.water_source}.
    Location: ${selectedField.village}, ${selectedField.district}.
    Irrigation Method: ${selectedField.irrigation_method}.

    AI Recommendation:
    Monitor the current weather before irrigation.
    Adjust irrigation based on soil moisture, rainfall forecast,
    and crop requirements to optimize water usage.
  `;

  return (
    <div
      ref={advisoryRef}
      className="
        rounded-3xl
        border
        border-slate-200
        bg-white
        p-6
        shadow-sm
        dark:border-slate-700
        dark:bg-slate-900
      "
    >
      {/* Header */}

      <div className="mb-6 flex items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <Sprout className="h-6 w-6 text-green-600 dark:text-green-400" />

          <h2 className="text-2xl font-bold text-slate-900 dark:text-white">
            Farming Advisory
          </h2>
        </div>

        <div
          onClick={(e) => {
            e.stopPropagation();
          }}
        >
          <ListenButton
            value={advisoryText}
            language={language}
          />
        </div>
      </div>

      {/* Field Information */}

      <div className="space-y-4">

        {/* Crop */}

        <div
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
          <div className="flex items-center gap-3">
            <Sprout className="shrink-0 text-green-600 dark:text-green-400" />

            <span className="text-slate-700 dark:text-slate-300">
              Crop
            </span>
          </div>

          <span className="text-right font-semibold text-slate-900 dark:text-white">
            {selectedField.crop_name}
          </span>
        </div>

        {/* Water Source */}

        <div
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
          <div className="flex items-center gap-3">
            <Droplets className="shrink-0 text-blue-600 dark:text-blue-400" />

            <span className="text-slate-700 dark:text-slate-300">
              Water Source
            </span>
          </div>

          <span className="text-right font-semibold text-slate-900 dark:text-white">
            {selectedField.water_source}
          </span>
        </div>

        {/* Location */}

        <div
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
          <div className="flex items-center gap-3">
            <MapPin className="shrink-0 text-red-500 dark:text-red-400" />

            <span className="text-slate-700 dark:text-slate-300">
              Location
            </span>
          </div>

          <span className="text-right font-semibold text-slate-900 dark:text-white">
            {selectedField.village}, {selectedField.district}
          </span>
        </div>

        {/* Irrigation Method */}

        <div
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
          <div className="flex items-center gap-3">
            <Clock3 className="shrink-0 text-amber-500 dark:text-amber-400" />

            <span className="text-slate-700 dark:text-slate-300">
              Irrigation Method
            </span>
          </div>

          <span className="text-right font-semibold text-slate-900 dark:text-white">
            {selectedField.irrigation_method}
          </span>
        </div>

      </div>

      {/* AI Recommendation */}

      <div
        className="
          mt-6
          rounded-2xl
          border
          border-emerald-200
          bg-emerald-50
          p-5
          dark:border-emerald-800
          dark:bg-emerald-950/40
        "
      >
        <div className="flex items-center gap-2">
          <CheckCircle2 className="text-emerald-600 dark:text-emerald-400" />

          <h3 className="font-semibold text-emerald-700 dark:text-emerald-300">
            AI Recommendation
          </h3>
        </div>

        <p
          className="
            mt-3
            text-sm
            leading-6
            text-slate-700
            dark:text-slate-300
          "
        >
          Monitor the current weather before irrigation. Adjust irrigation
          based on soil moisture, rainfall forecast, and crop requirements to
          optimize water usage.
        </p>
      </div>

    </div>
  );
}