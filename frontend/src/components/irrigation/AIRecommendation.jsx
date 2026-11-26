"use client";

import { useEffect, useState } from "react";
import { getPrediction, postPrediction } from "@/lib/api";
import { useField } from "@/context/FieldContext";
import RecommendationCard from "./RecommendationCard";
import SoilMoisturePrompt from "./SoilMoisturePrompt";

export default function AIRecommendation() {
  const { selectedField, setSelectedField } = useField();

  const [recommendation, setRecommendation] = useState(null);
  const [showPrompt, setShowPrompt] = useState(false);

  /*
   * ============================================================
   * LOAD EXISTING RECOMMENDATION
   * ============================================================
   *
   * IMPORTANT:
   * Use GET here.
   *
   * We do NOT use postPrediction() automatically because POST
   * creates a prediction/history record.
   *
   * Opening or refreshing the page must not create history.
   */

  useEffect(() => {
    if (!selectedField?.field_id) {
      setRecommendation(null);
      return;
    }

    let isMounted = true;

    async function loadPrediction() {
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
          "Failed to load AI prediction:",
          err
        );
      }
    }

    loadPrediction();

    return () => {
      isMounted = false;
    };
  }, [selectedField]);

  /*
   * ============================================================
   * CHECK IRRIGATION
   * ============================================================
   *
   * This is the intentional prediction action.
   *
   * User clicks "Check Irrigation"
   *        ↓
   * selects soil moisture
   *        ↓
   * POST prediction
   *        ↓
   * save prediction history
   */

  async function handleCheckIrrigation(selectedSoil) {
    if (!selectedField?.field_id) return;

    try {
      const data = await postPrediction(
        selectedField.field_id,
        {
          soil_moisture_level: selectedSoil,
        }
      );

      setRecommendation(data);
      setShowPrompt(false);

      if (selectedField && setSelectedField) {
        setSelectedField({
          ...selectedField,
          soil_moisture_level: selectedSoil,
        });
      }
    } catch (err) {
      console.error(
        "Prediction error:",
        err
      );

      alert(
        "Failed to fetch prediction"
      );
    }
  }

  /*
   * ============================================================
   * NO FIELD
   * ============================================================
   */

  if (!selectedField) {
    return (
      <div
        className="
          rounded-2xl
          border
          border-slate-200
          bg-white
          p-8
          shadow-sm
          dark:border-slate-700
          dark:bg-slate-900
        "
      >
        <h2
          className="
            text-xl
            font-semibold
            text-slate-900
            dark:text-white
          "
        >
          AI Recommendation
        </h2>

        <p
          className="
            mt-4
            text-slate-500
            dark:text-slate-400
          "
        >
          Select a field to view irrigation
          recommendations.
        </p>
      </div>
    );
  }

  /*
   * ============================================================
   * ADD FIELD INFORMATION
   * ============================================================
   */

  const recommendationWithField =
    recommendation
      ? {
          ...recommendation,

          field_name:
            selectedField.field_name,

          crop_name:
            selectedField.crop_name,

          area_acres:
            selectedField.area,

          field_id:
            selectedField.field_id,
        }
      : null;

  return (
    <>
      {/* ========================================================
          CHECK IRRIGATION BUTTON
      ======================================================== */}

      <div className="mb-4 flex justify-end">
        <button
          type="button"
          className="
            rounded-lg
            bg-emerald-600
            px-4
            py-2
            font-medium
            text-white
            shadow-sm
            transition
            hover:bg-emerald-700
            dark:bg-emerald-600
            dark:hover:bg-emerald-500
          "
          onClick={() => setShowPrompt(true)}
        >
          Check Irrigation
        </button>
      </div>

      {/* ========================================================
          RECOMMENDATION
      ======================================================== */}

      {recommendationWithField ? (
        <RecommendationCard
          data={recommendationWithField}
        />
      ) : (
        <div
          className="
            rounded-2xl
            border
            border-slate-200
            bg-white
            p-8
            shadow-sm
            dark:border-slate-700
            dark:bg-slate-900
          "
        >
          <div className="flex items-center gap-3">
            <div
              className="
                h-10
                w-10
                shrink-0
                animate-pulse
                rounded-xl
                bg-slate-200
                dark:bg-slate-700
              "
            />

            <div className="flex-1 space-y-2">
              <div
                className="
                  h-4
                  w-32
                  animate-pulse
                  rounded
                  bg-slate-200
                  dark:bg-slate-700
                "
              />

              <div
                className="
                  h-6
                  w-48
                  animate-pulse
                  rounded
                  bg-slate-200
                  dark:bg-slate-700
                "
              />
            </div>
          </div>

          <div className="mt-6 grid gap-4 md:grid-cols-2">
            {[0, 1, 2, 3].map((i) => (
              <div
                key={i}
                className="
                  h-24
                  animate-pulse
                  rounded-xl
                  bg-slate-200
                  dark:bg-slate-700
                "
              />
            ))}
          </div>
        </div>
      )}

      {/* ========================================================
          SOIL MOISTURE PROMPT
      ======================================================== */}

      <SoilMoisturePrompt
        open={showPrompt}
        onClose={() => setShowPrompt(false)}
        onSubmit={handleCheckIrrigation}
        initialValue={
          selectedField?.soil_moisture_level ||
          "Moist"
        }
      />
    </>
  );
}