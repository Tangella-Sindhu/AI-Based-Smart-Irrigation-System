"use client";

import { useEffect, useState } from "react";

import RecommendationCard from "@/components/irrigation/RecommendationCard";
import ScheduleTable from "@/components/irrigation/ScheduleTable";
import IrrigationHistory from "@/components/irrigation/IrrigationHistory";

import { useField } from "@/context/FieldContext";
import { getPrediction } from "@/lib/api";

export default function IrrigationPage() {
  const { selectedField } = useField();

  const [recommendation, setRecommendation] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    let isMounted = true;

    async function loadRecommendation() {
      if (!selectedField?.field_id) {
        setRecommendation(null);
        return;
      }

      setLoading(true);
      setError("");
      setRecommendation(null);

      try {
        const data = await getPrediction(
          selectedField.field_id,
          {
            soil_moisture_level:
              selectedField.soil_moisture_level || "Moist",
          }
        );

        if (isMounted) {
          setRecommendation(data);
        }
      } catch (err) {
        console.error(
          "Irrigation recommendation error:",
          err
        );

        if (isMounted) {
          setRecommendation(null);
          setError(
            "Unable to load irrigation recommendation."
          );
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    }

    loadRecommendation();

    return () => {
      isMounted = false;
    };
  }, [selectedField]);

  return (
    <div className="mx-auto max-w-7xl space-y-6">

      {/* =====================================================
          HERO
      ===================================================== */}

      <div
        className="
          rounded-3xl
          bg-gradient-to-r
          from-emerald-700
          via-green-600
          to-lime-500
          p-8
          text-white
          shadow-xl
        "
      >
        <h1 className="text-4xl font-bold">
          Irrigation Management
        </h1>

        <p className="mt-2 text-emerald-100">
          Monitor irrigation schedules and receive
          AI-powered recommendations based on your
          field conditions.
        </p>
      </div>

      {/* =====================================================
          NO FIELD SELECTED
      ===================================================== */}

      {!selectedField && (
        <div
          className="
            rounded-2xl
            border
            border-slate-200
            bg-white
            p-8
            text-center
            shadow-sm
          "
        >
          <h2 className="text-xl font-semibold text-slate-800">
            No Field Selected
          </h2>

          <p className="mt-2 text-sm text-slate-500">
            Select a field to view its irrigation
            recommendation and schedule.
          </p>
        </div>
      )}

      {/* =====================================================
          AI RECOMMENDATION
      ===================================================== */}

      {selectedField && (
        <div>
          {loading ? (
            <div
              className="
                rounded-2xl
                border
                border-slate-200
                bg-white
                p-8
                text-center
                shadow-sm
              "
            >
              <p className="text-slate-500">
                Loading irrigation recommendation...
              </p>
            </div>
          ) : error ? (
            <div
              className="
                rounded-2xl
                border
                border-red-200
                bg-red-50
                p-8
                text-center
              "
            >
              <p className="font-medium text-red-700">
                {error}
              </p>
            </div>
          ) : recommendation ? (
            <RecommendationCard
              data={recommendation}
            />
          ) : (
            <div
              className="
                rounded-2xl
                border
                border-slate-200
                bg-white
                p-8
                text-center
                shadow-sm
              "
            >
              <p className="text-slate-500">
                No irrigation recommendation available.
              </p>
            </div>
          )}
        </div>
      )}

      {/* =====================================================
          TODAY'S SCHEDULE
      ===================================================== */}

      {selectedField && (
        <ScheduleTable
          prediction={recommendation}
        />
      )}

      {/* =====================================================
          IRRIGATION HISTORY
      ===================================================== */}

      {selectedField && (
        <IrrigationHistory />
      )}

    </div>
  );
}