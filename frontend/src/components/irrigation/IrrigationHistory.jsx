"use client";

import { useEffect, useState } from "react";
import {
  Droplets,
  CalendarDays,
  CheckCircle2,
  Clock3,
  FileText,
  FileSpreadsheet,
} from "lucide-react";

import { getWaterHistory, getAuthHeaders } from "@/lib/api";
import { useField } from "@/context/FieldContext";
import { useLanguage } from "@/context/LanguageContext";

// ============================================================
// BACKEND URL
// ============================================================

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || "http://127.0.0.1:8000";

// ============================================================
// DOWNLOAD REPORT
// ============================================================

async function downloadReport(fieldId, type, language) {
  if (!fieldId) {
    alert("Please select a field first.");
    return;
  }

  try {
    const response = await fetch(
      `${API_BASE_URL}/reports/${type}/${fieldId}?language=${encodeURIComponent(language || "English")}`,
      {
        method: "GET",
        headers: getAuthHeaders(),
      }
    );

    if (!response.ok) {
      const data = await response.json().catch(() => ({}));

      console.error(
        `Report download failed: ${response.status}`,
        data
      );

      if (response.status === 401) {
        alert("Your session has expired. Please login again.");
      } else {
        alert(`Failed to download ${type.toUpperCase()} report.`);
      }

      return;
    }

    const blob = await response.blob();

    const contentDisposition =
      response.headers.get("content-disposition");

    let filename =
      type === "pdf"
        ? `irrigation_report_${fieldId}.pdf`
        : `irrigation_report_${fieldId}.csv`;

    if (contentDisposition) {
      const filenameMatch =
        contentDisposition.match(
          /filename="?([^"]+)"?/i
        );

      if (filenameMatch?.[1]) {
        filename = filenameMatch[1];
      }
    }

    const url = window.URL.createObjectURL(blob);

    const link = document.createElement("a");

    link.href = url;
    link.download = filename;

    document.body.appendChild(link);

    link.click();

    link.remove();

    window.URL.revokeObjectURL(url);
  } catch (error) {
    console.error(
      `Failed to download ${type} report:`,
      error
    );

    alert(
      `Unable to download ${type.toUpperCase()} report.`
    );
  }
}

// ============================================================
// COMPONENT
// ============================================================

export default function IrrigationHistory() {
  const { selectedField } = useField();
  const { language } = useLanguage();

  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const [downloadingPdf, setDownloadingPdf] =
    useState(false);

  const [downloadingCsv, setDownloadingCsv] =
    useState(false);

  // ============================================================
  // LOAD HISTORY
  // ============================================================

  useEffect(() => {
    let isMounted = true;

    async function loadHistory() {
      if (!selectedField?.field_id) {
        setHistory([]);
        return;
      }

      try {
        setLoading(true);
        setError(null);

        const data = await getWaterHistory(
          selectedField.field_id
        );

        if (!isMounted) return;

        const rawHistory = Array.isArray(data)
          ? data
          : [];

        /*
         * ============================================================
         * REMOVE DUPLICATE PREDICTIONS
         * ============================================================
         *
         * The backend may contain multiple identical prediction
         * records created within a few seconds.
         *
         * We keep the newest record and ignore identical records
         * occurring within 5 minutes.
         */

        const uniqueHistory = [];

        for (const item of rawHistory) {
          const currentDate = item.created_at
            ? new Date(item.created_at)
            : null;

          let isDuplicate = false;

          for (const existing of uniqueHistory) {
            const existingDate = existing.created_at
              ? new Date(existing.created_at)
              : null;

            if (
              !currentDate ||
              !existingDate ||
              Number.isNaN(currentDate.getTime()) ||
              Number.isNaN(existingDate.getTime())
            ) {
              continue;
            }

            const timeDifference = Math.abs(
              currentDate.getTime() -
                existingDate.getTime()
            );

            const sameStatus =
              item.irrigation_needed ===
              existing.irrigation_needed;

            const sameWater =
              Number(item.water_liters || 0) ===
              Number(existing.water_liters || 0);

            const sameConfidence =
              Number(item.confidence || 0) ===
              Number(existing.confidence || 0);

            /*
             * Same prediction + same water + same confidence
             * within 5 minutes = duplicate.
             */

            if (
              timeDifference <= 5 * 60 * 1000 &&
              sameStatus &&
              sameWater &&
              sameConfidence
            ) {
              isDuplicate = true;
              break;
            }
          }

          if (!isDuplicate) {
            uniqueHistory.push(item);
          }
        }

        setHistory(uniqueHistory);
      } catch (err) {
        console.error(
          "Irrigation history error:",
          err
        );

        if (isMounted) {
          setHistory([]);

          setError(
            err?.message ||
              "Unable to load irrigation history."
          );
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    }

    loadHistory();

    return () => {
      isMounted = false;
    };
  }, [selectedField]);

  // ============================================================
  // DOWNLOAD PDF
  // ============================================================

  async function handleDownloadPdf() {
    if (!selectedField?.field_id) return;

    try {
      setDownloadingPdf(true);

     await downloadReport(
  selectedField.field_id,
  "pdf",
  language
);
    } finally {
      setDownloadingPdf(false);
    }
  }

  // ============================================================
  // DOWNLOAD CSV
  // ============================================================

  async function handleDownloadCsv() {
    if (!selectedField?.field_id) return;

    try {
      setDownloadingCsv(true);

      await downloadReport(
  selectedField.field_id,
  "csv",
  language
);
    } finally {
      setDownloadingCsv(false);
    }
  }

  // ============================================================
  // NO FIELD
  // ============================================================

  if (!selectedField) {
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
        <div className="flex items-center gap-3">
          <div
            className="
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

          <div>
            <h2
              className="
                text-xl
                font-bold
                text-slate-900
                dark:text-white
              "
            >
              Irrigation History
            </h2>

            <p
              className="
                text-sm
                text-slate-500
                dark:text-slate-400
              "
            >
              Weekly irrigation records
            </p>
          </div>
        </div>

        <p
          className="
            mt-6
            text-sm
            text-slate-500
            dark:text-slate-400
          "
        >
          Select a field to view its irrigation history.
        </p>
      </div>
    );
  }

  // ============================================================
  // TOTAL WATER
  // ============================================================

  const totalWater = history.reduce(
    (total, item) => {
      return total + Number(item.water_liters || 0);
    },
    0
  );

  // ============================================================
  // MAIN UI
  // ============================================================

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
      {/* ========================================================
          HEADER
      ======================================================== */}

      <div
        className="
          flex
          flex-col
          gap-4
          sm:flex-row
          sm:items-center
          sm:justify-between
        "
      >
        {/* LEFT SIDE */}

        <div className="flex items-center gap-3">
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

          <div>
            <h2
              className="
                text-xl
                font-bold
                text-slate-900
                sm:text-2xl
                dark:text-white
              "
            >
              Irrigation History
            </h2>

            <p
              className="
                text-sm
                text-slate-500
                dark:text-slate-400
              "
            >
              Last 7 days for{" "}
              {selectedField.field_name}
            </p>
          </div>
        </div>

        {/* ======================================================
            RIGHT SIDE
        ====================================================== */}

        <div
          className="
            flex
            flex-wrap
            items-center
            gap-2
            sm:justify-end
          "
        >
          {/* PDF BUTTON */}

          <button
            type="button"
            onClick={handleDownloadPdf}
            disabled={downloadingPdf}
            className="
              inline-flex
              items-center
              justify-center
              gap-2
              rounded-lg
              border
              border-emerald-600
              bg-white
              px-3
              py-2
              text-sm
              font-medium
              text-emerald-700
              shadow-sm
              transition
              hover:bg-emerald-50
              disabled:cursor-not-allowed
              disabled:opacity-60
              dark:border-emerald-500
              dark:bg-slate-900
              dark:text-emerald-400
              dark:hover:bg-emerald-950/40
            "
          >
            <FileText className="h-4 w-4" />

            {downloadingPdf
              ? "Downloading..."
              : "PDF"}
          </button>

          {/* CSV BUTTON */}

          <button
            type="button"
            onClick={handleDownloadCsv}
            disabled={downloadingCsv}
            className="
              inline-flex
              items-center
              justify-center
              gap-2
              rounded-lg
              border
              border-emerald-600
              bg-white
              px-3
              py-2
              text-sm
              font-medium
              text-emerald-700
              shadow-sm
              transition
              hover:bg-emerald-50
              disabled:cursor-not-allowed
              disabled:opacity-60
              dark:border-emerald-500
              dark:bg-slate-900
              dark:text-emerald-400
              dark:hover:bg-emerald-950/40
            "
          >
            <FileSpreadsheet className="h-4 w-4" />

            {downloadingCsv
              ? "Downloading..."
              : "CSV"}
          </button>

          {/* TOTAL WATER */}

          <div
            className="
              rounded-xl
              bg-emerald-50
              px-4
              py-3
              dark:bg-emerald-950/40
            "
          >
            <p
              className="
                text-xs
                font-medium
                text-emerald-700
                dark:text-emerald-300
              "
            >
              Total Water
            </p>

            <p
              className="
                text-lg
                font-bold
                text-emerald-800
                dark:text-emerald-200
              "
            >
              {totalWater.toLocaleString()} L
            </p>
          </div>
        </div>
      </div>

      {/* ========================================================
          LOADING
      ======================================================== */}

      {loading && (
        <div className="mt-6 space-y-3">
          {[1, 2, 3].map((item) => (
            <div
              key={item}
              className="
                h-20
                animate-pulse
                rounded-xl
                bg-slate-100
                dark:bg-slate-800
              "
            />
          ))}
        </div>
      )}

      {/* ========================================================
          ERROR
      ======================================================== */}

      {!loading && error && (
        <div
          className="
            mt-6
            rounded-xl
            border
            border-red-200
            bg-red-50
            p-4
            dark:border-red-900
            dark:bg-red-950/40
          "
        >
          <p
            className="
              text-sm
              font-medium
              text-red-700
              dark:text-red-300
            "
          >
            Failed to load irrigation history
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
          EMPTY
      ======================================================== */}

      {!loading &&
        !error &&
        history.length === 0 && (
          <div
            className="
              mt-6
              rounded-xl
              border
              border-dashed
              border-slate-300
              p-8
              text-center
              dark:border-slate-700
            "
          >
            <CalendarDays
              className="
                mx-auto
                h-8
                w-8
                text-slate-400
                dark:text-slate-500
              "
            />

            <p
              className="
                mt-3
                text-sm
                font-medium
                text-slate-700
                dark:text-slate-300
              "
            >
              No irrigation history available.
            </p>

            <p
              className="
                mt-1
                text-xs
                text-slate-500
                dark:text-slate-400
              "
            >
              Irrigation prediction records will
              appear here.
            </p>
          </div>
        )}

      {/* ========================================================
          HISTORY LIST
      ======================================================== */}

      {!loading &&
        !error &&
        history.length > 0 && (
          <div className="mt-6 space-y-3">
            {history.map((item) => {
              const irrigationNeeded =
                item.irrigation_needed === "Yes";

              const water = Number(
                item.water_liters || 0
              );

              const date = item.created_at
                ? new Date(item.created_at)
                : null;

              const validDate =
                date &&
                !Number.isNaN(date.getTime());

              const dateText = validDate
                ? date.toLocaleDateString(
                    "en-IN",
                    {
                      day: "numeric",
                      month: "short",
                      year: "numeric",
                    }
                  )
                : "-";

              const timeText = validDate
                ? date.toLocaleTimeString(
                    "en-IN",
                    {
                      hour: "numeric",
                      minute: "2-digit",
                    }
                  )
                : "-";

              return (
                <div
                  key={item.prediction_history_id}
                  className="
                    rounded-xl
                    border
                    border-slate-200
                    bg-slate-50
                    p-4
                    dark:border-slate-700
                    dark:bg-slate-800
                  "
                >
                  <div
                    className="
                      flex
                      flex-col
                      gap-4
                      sm:flex-row
                      sm:items-center
                      sm:justify-between
                    "
                  >
                    {/* LEFT */}

                    <div className="flex items-start gap-3">
                      <div
                        className="
                          shrink-0
                          rounded-lg
                          bg-emerald-100
                          p-2
                          dark:bg-emerald-950/50
                        "
                      >
                        {irrigationNeeded ? (
                          <Droplets
                            className="
                              h-5
                              w-5
                              text-emerald-600
                              dark:text-emerald-400
                            "
                          />
                        ) : (
                          <CheckCircle2
                            className="
                              h-5
                              w-5
                              text-emerald-600
                              dark:text-emerald-400
                            "
                          />
                        )}
                      </div>

                      <div className="min-w-0">
                        <p
                          className="
                            font-semibold
                            text-slate-900
                            dark:text-white
                          "
                        >
                          {irrigationNeeded
                            ? "Irrigation Required"
                            : "Irrigation Not Required"}
                        </p>

                        <div
                          className="
                            mt-1
                            flex
                            flex-wrap
                            items-center
                            gap-x-3
                            gap-y-1
                            text-xs
                            text-slate-500
                            dark:text-slate-400
                          "
                        >
                          <span>
                            {dateText}
                          </span>

                          <span className="flex items-center gap-1">
                            <Clock3 className="h-3.5 w-3.5" />
                            {timeText}
                          </span>
                        </div>
                      </div>
                    </div>

                    {/* RIGHT */}

                    <div
                      className="
                        flex
                        items-center
                        justify-between
                        gap-6
                        sm:justify-end
                      "
                    >
                      <div className="text-left sm:text-right">
                        <p
                          className="
                            text-xs
                            text-slate-500
                            dark:text-slate-400
                          "
                        >
                          Water
                        </p>

                        <p
                          className="
                            font-bold
                            text-slate-900
                            dark:text-white
                          "
                        >
                          {water.toLocaleString()} L
                        </p>
                      </div>

                      <div className="text-left sm:text-right">
                        <p
                          className="
                            text-xs
                            text-slate-500
                            dark:text-slate-400
                          "
                        >
                          Confidence
                        </p>

                        <p
                          className="
                            font-semibold
                            text-emerald-700
                            dark:text-emerald-300
                          "
                        >
                          {item.confidence != null
                            ? `${item.confidence}%`
                            : "N/A"}
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
    </div>
  );
}
