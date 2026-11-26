"use client";

import { CalendarDays } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { useField } from "@/context/FieldContext";

export default function ScheduleTable({ prediction }) {
  const { selectedField } = useField();

  /*
   * Build the schedule from the prediction that was
   * already loaded by IrrigationPage.
   *
   * IMPORTANT:
   * This component does NOT call the ML API.
   */

  const schedule =
    selectedField && prediction
      ? [
          {
            field:
              prediction.field_name ||
              selectedField.field_name,

            crop:
              prediction.crop ||
              selectedField.crop_name,

            time:
              prediction.irrigation_needed === "Yes"
                ? prediction.best_time ||
                  prediction.time ||
                  "Not specified"
                : "Not required",

            status:
              prediction.irrigation_needed === "Yes"
                ? "Pending"
                : "Not Required",
          },
        ]
      : [];

  return (
    <div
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
      {/* Header */}

      <div className="mb-6 flex items-center gap-3">
        <div
          className="
            rounded-xl
            bg-emerald-50
            p-2.5
            text-emerald-600
            dark:bg-emerald-950/40
            dark:text-emerald-400
          "
        >
          <CalendarDays className="h-5 w-5" />
        </div>

        <h2
          className="
            text-xl
            font-bold
            text-slate-900
            dark:text-white
          "
        >
          Today&apos;s Schedule
        </h2>
      </div>

      {/* No Field */}

      {!selectedField ? (
        <div
          className="
            py-8
            text-center
            text-sm
            text-slate-500
            dark:text-slate-400
          "
        >
          Select a field to view its irrigation schedule.
        </div>
      ) : !prediction ? (
        /* Loading */

        <div
          className="
            py-8
            text-center
            text-sm
            text-slate-500
            dark:text-slate-400
          "
        >
          Loading irrigation schedule...
        </div>
      ) : schedule.length === 0 ? (
        /* Empty */

        <div
          className="
            py-8
            text-center
            text-sm
            text-slate-500
            dark:text-slate-400
          "
        >
          No irrigation schedule available.
        </div>
      ) : (
        /* Table */

        <div
          className="
            overflow-x-auto
            rounded-xl
            border
            border-slate-200
            dark:border-slate-700
          "
        >
          <table
            className="
              w-full
              min-w-[600px]
              text-sm
            "
          >
            <thead>
              <tr
                className="
                  bg-slate-50
                  text-left
                  dark:bg-slate-800
                "
              >
                <th
                  className="
                    px-4
                    py-3.5
                    text-xs
                    font-semibold
                    uppercase
                    tracking-wider
                    text-slate-500
                    dark:text-slate-400
                  "
                >
                  Field
                </th>

                <th
                  className="
                    px-4
                    py-3.5
                    text-xs
                    font-semibold
                    uppercase
                    tracking-wider
                    text-slate-500
                    dark:text-slate-400
                  "
                >
                  Crop
                </th>

                <th
                  className="
                    px-4
                    py-3.5
                    text-xs
                    font-semibold
                    uppercase
                    tracking-wider
                    text-slate-500
                    dark:text-slate-400
                  "
                >
                  Time
                </th>

                <th
                  className="
                    px-4
                    py-3.5
                    text-xs
                    font-semibold
                    uppercase
                    tracking-wider
                    text-slate-500
                    dark:text-slate-400
                  "
                >
                  Status
                </th>
              </tr>
            </thead>

            <tbody>
              {schedule.map((item, index) => (
                <tr
                  key={index}
                  className="
                    border-t
                    border-slate-200
                    dark:border-slate-700
                  "
                >
                  <td
                    className="
                      px-4
                      py-4
                      font-semibold
                      text-slate-900
                      dark:text-white
                    "
                  >
                    {item.field}
                  </td>

                  <td
                    className="
                      px-4
                      py-4
                      text-slate-700
                      dark:text-slate-300
                    "
                  >
                    {item.crop}
                  </td>

                  <td
                    className="
                      px-4
                      py-4
                      text-slate-700
                      dark:text-slate-300
                    "
                  >
                    {item.time}
                  </td>

                  <td className="px-4 py-4">
                    <Badge
                      variant={
                        item.status === "Pending"
                          ? "warning"
                          : item.status === "Completed"
                            ? "success"
                            : "secondary"
                      }
                    >
                      {item.status}
                    </Badge>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}