"use client";

import ListenButton from "@/components/common/ListenButton";
import { useLanguage } from "@/context/LanguageContext";

export default function IrrigationScheduleCard({ prediction }) {
  const { language } = useLanguage();

  if (!prediction) return null;

  const irrigationNeeded =
    prediction.irrigation_needed === "Yes";

  const bestTime = prediction.best_time ?? prediction.time;
  const water = prediction.water_required_liters;
  const confidence = prediction.confidence;

  const voiceText = `
    Irrigation Schedule.
    Next Irrigation:
    ${
      irrigationNeeded
        ? `Recommended at ${bestTime || "time not available"}`
        : "Not Required. No irrigation needed."
    }.
    Best Time:
    ${
      irrigationNeeded
        ? bestTime || "Not available"
        : "Not required"
    }.
    Water Required:
    ${
      irrigationNeeded && water != null
        ? `${Number(water).toLocaleString()} Litres`
        : "0 Litres"
    }.
    Confidence:
    ${confidence != null ? `${confidence}%` : "Not available"}.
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
      <div className="mb-5 flex items-center justify-between gap-4">
        <h2
          className="
            text-2xl
            font-bold
            text-slate-900
            dark:text-white
          "
        >
          Irrigation Schedule
        </h2>

        <ListenButton
          value={voiceText}
          language={language}
        />
      </div>

      <div className="space-y-5">

        {/* Next Irrigation */}

        <div
          className="
            rounded-xl
            border
            border-emerald-200
            bg-emerald-50
            p-4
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
            Next Irrigation
          </p>

          <h3
            className="
              mt-2
              text-2xl
              font-bold
              text-slate-900
              dark:text-white
            "
          >
            {irrigationNeeded
              ? "Recommended"
              : "Not Required"}
          </h3>

          <p
            className="
              text-lg
              text-slate-700
              dark:text-slate-300
            "
          >
            {irrigationNeeded
              ? bestTime || "Time not available"
              : "No irrigation needed"}
          </p>
        </div>

        {/* Best Time */}

        <div
          className="
            flex
            justify-between
            gap-4
            border-b
            border-slate-100
            pb-4
            dark:border-slate-800
          "
        >
          <span
            className="
              text-slate-600
              dark:text-slate-400
            "
          >
            Best Time
          </span>

          <strong
            className="
              text-right
              text-slate-900
              dark:text-white
            "
          >
            {irrigationNeeded
              ? bestTime || "-"
              : "Not required"}
          </strong>
        </div>

        {/* Water Required */}

        <div
          className="
            flex
            justify-between
            gap-4
            border-b
            border-slate-100
            pb-4
            dark:border-slate-800
          "
        >
          <span
            className="
              text-slate-600
              dark:text-slate-400
            "
          >
            Water Required
          </span>

          <strong
            className="
              text-right
              text-slate-900
              dark:text-white
            "
          >
            {irrigationNeeded && water != null
              ? `${Number(water).toLocaleString()} Litres`
              : "0 Litres"}
          </strong>
        </div>

        {/* Confidence */}

        <div className="flex justify-between gap-4">
          <span
            className="
              text-slate-600
              dark:text-slate-400
            "
          >
            Confidence
          </span>

          <strong
            className="
              text-right
              text-slate-900
              dark:text-white
            "
          >
            {confidence != null
              ? `${confidence}%`
              : "-"}
          </strong>
        </div>

      </div>
    </div>
  );
}