"use client";

import { Droplets } from "lucide-react";

export default function WaterUsageChart({ prediction }) {
  if (!prediction) return null;

  const water =
    prediction.water_required_liters != null
      ? Number(prediction.water_required_liters)
      : 0;

  const irrigationNeeded =
    prediction.irrigation_needed === "Yes";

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

      <div className="mb-6 flex items-center gap-3">
        <div
          className="
            shrink-0
            rounded-xl
            bg-emerald-100
            p-3
            dark:bg-emerald-950/50
          "
        >
          <Droplets
            className="
              h-6
              w-6
              text-emerald-600
              dark:text-emerald-400
            "
          />
        </div>

        <div className="min-w-0">
          <h2
            className="
              text-xl
              font-bold
              text-slate-900
              sm:text-2xl
              dark:text-white
            "
          >
            Water Requirement
          </h2>

          <p
            className="
              text-sm
              text-slate-500
              dark:text-slate-400
            "
          >
            AI-predicted water requirement for this field
          </p>
        </div>
      </div>

      {/* Water Requirement */}

      <div
        className="
          rounded-2xl
          border
          border-emerald-200
          bg-emerald-50
          p-5
          sm:p-6
          dark:border-emerald-800
          dark:bg-emerald-950/40
        "
      >
        <p
          className="
            text-sm
            text-slate-500
            dark:text-slate-400
          "
        >
          Current Irrigation Requirement
        </p>

        <h3
          className="
            mt-2
            text-3xl
            font-bold
            text-emerald-700
            sm:text-4xl
            dark:text-emerald-400
          "
        >
          {irrigationNeeded
            ? `${water.toLocaleString()} L`
            : "0 L"}
        </h3>

        <p
          className="
            mt-3
            text-sm
            leading-6
            text-slate-600
            dark:text-slate-300
          "
        >
          {irrigationNeeded
            ? "Water recommended by the AI model for the selected field."
            : "The AI model currently recommends no irrigation."}
        </p>
      </div>

      {/* Irrigation Status */}

      <div className="mt-6">
        <div className="mb-2 flex justify-between gap-4 text-sm">
          <span
            className="
              text-slate-500
              dark:text-slate-400
            "
          >
            Irrigation Status
          </span>

          <span
            className="
              font-semibold
              text-slate-900
              dark:text-white
            "
          >
            {irrigationNeeded
              ? "Required"
              : "Not Required"}
          </span>
        </div>

        <div
          className="
            h-3
            overflow-hidden
            rounded-full
            bg-slate-100
            dark:bg-slate-800
          "
        >
          <div
            className="
              h-full
              rounded-full
              bg-emerald-500
              transition-all
              duration-500
              dark:bg-emerald-400
            "
            style={{
              width: irrigationNeeded ? "100%" : "0%",
            }}
          />
        </div>
      </div>
    </div>
  );
}