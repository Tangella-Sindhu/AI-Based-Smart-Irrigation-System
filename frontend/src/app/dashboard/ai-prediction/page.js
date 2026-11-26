"use client";

import { useEffect, useState } from "react";

import PredictionSummary from "@/components/ai/PredictionSummary";
import RecommendationCard from "@/components/ai/RecommendationCard";
import PredictionFactors from "@/components/ai/PredictionFactors";
import IrrigationScheduleCard from "@/components/ai/IrrigationScheduleCard";

import { getPrediction } from "@/lib/api";
import { useField } from "@/context/FieldContext";

export default function AIPredictionPage() {
  const { selectedField } = useField();

  const [prediction, setPrediction] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    let isMounted = true;

    async function loadPrediction() {
      if (!selectedField?.field_id) {
        setPrediction(null);
        return;
      }

      try {
        setLoading(true);
        setError(null);
        setPrediction(null);

        const data = await getPrediction(
          selectedField.field_id,
          {
            soil_moisture_level:
              selectedField.soil_moisture_level || "Moist",
          }
        );

        if (isMounted) {
          setPrediction(data);
        }
      } catch (err) {
        console.error("Prediction error:", err);

        if (isMounted) {
          setError(
            err.message ||
              "Unable to load AI prediction."
          );

          setPrediction(null);
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    }

    loadPrediction();

    return () => {
      isMounted = false;
    };
  }, [selectedField]);

  return (
    <div className="mx-auto max-w-7xl space-y-6">

      {/* ========================================================
          HERO SECTION
      ======================================================== */}

      <div
        className="
          rounded-3xl
          bg-gradient-to-r
          from-emerald-700
          via-green-600
          to-lime-500
          p-6
          text-white
          shadow-xl
          sm:p-8
        "
      >
        <div>
          <h1 className="text-3xl font-bold sm:text-4xl">
            AI Irrigation Intelligence
          </h1>

          <p className="mt-2 text-sm text-emerald-100 sm:text-base">
            Smart recommendations using Weather, Crop, Soil and AI models.
          </p>
        </div>
      </div>

      {/* ========================================================
          NO FIELD SELECTED
      ======================================================== */}

      {!selectedField && (
        <div
          className="
            rounded-2xl
            border
            border-slate-200
            bg-white
            p-6
            shadow-sm
            dark:border-slate-700
            dark:bg-slate-900
          "
        >
          <p
            className="
              text-sm
              text-slate-500
              dark:text-slate-400
            "
          >
            Select a field to view its AI irrigation prediction.
          </p>
        </div>
      )}

      {/* ========================================================
          LOADING
      ======================================================== */}

      {selectedField && loading && (
        <div
          className="
            rounded-2xl
            border
            border-slate-200
            bg-white
            p-6
            shadow-sm
            dark:border-slate-700
            dark:bg-slate-900
          "
        >
          <p
            className="
              text-sm
              text-slate-500
              dark:text-slate-400
            "
          >
            Loading AI prediction...
          </p>
        </div>
      )}

      {/* ========================================================
          ERROR
      ======================================================== */}

      {selectedField && error && !loading && (
        <div
          className="
            rounded-2xl
            border
            border-red-200
            bg-red-50
            p-6
            dark:border-red-900
            dark:bg-red-950/40
          "
        >
          <p
            className="
              font-medium
              text-red-700
              dark:text-red-300
            "
          >
            Failed to load AI prediction
          </p>

          <p
            className="
              mt-1
              text-sm
              text-red-600
              dark:text-red-400
            "
          >
            {error}
          </p>
        </div>
      )}

      {/* ========================================================
          PREDICTION RESULTS
      ======================================================== */}

      {!loading && !error && prediction && (
        <>
          <PredictionSummary
            prediction={prediction}
          />

          <RecommendationCard
            data={prediction}
          />

          <div className="grid gap-6 lg:grid-cols-2">

            <PredictionFactors
              prediction={prediction}
            />

            <IrrigationScheduleCard
              prediction={prediction}
            />

          </div>
        </>
      )}

    </div>
  );
}