"use client";

import { motion } from "framer-motion";
import {
  Sprout,
  MapPin,
  Pencil,
  Trash2,
  Droplets,
  Leaf,
  Ruler,
} from "lucide-react";

import { Badge } from "@/components/ui/badge";
import ListenButton from "@/components/common/ListenButton";

import { useField } from "@/context/FieldContext";
import { useLanguage } from "@/context/LanguageContext";

export default function FieldCard({
  field,
  index,
  onEdit,
  onDelete,
}) {
  const { setSelectedField, selectedField } = useField();
  const { language } = useLanguage();

  const isSelected =
    selectedField?.field_id === field.field_id;

  const listenText = `
    Field ${index + 1}.
    ${field.field_name}.
    Crop: ${field.crop_name}.
    Soil: ${field.soil_name}.
    Area: ${field.area} acres.
    Location: ${field.village}, ${field.district}, ${field.state}.
    Water Source: ${field.water_source}.
    Status: ${field.status}.
  `;

  return (
    <motion.article
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{
        duration: 0.25,
        delay: index * 0.05,
      }}
      onClick={() => setSelectedField(field)}
      className={`group cursor-pointer rounded-2xl border bg-[var(--color-surface)] p-6 transition-all duration-300 hover:shadow-lg ${
        isSelected
          ? "border-emerald-500 ring-2 ring-emerald-200 shadow-lg dark:ring-emerald-800"
          : "border-[var(--color-border)] shadow-[var(--shadow-sm)]"
      }`}
    >
      {/* =====================================================
          HEADER
      ===================================================== */}

      <div className="flex items-start justify-between gap-4">
        <div className="min-w-0">
          <p className="text-xs uppercase tracking-wider text-gray-500 dark:text-slate-400">
            Field {index + 1}
          </p>

          <h2 className="mt-2 break-words text-xl font-bold text-slate-900 dark:text-white">
            {field.field_name}
          </h2>
        </div>

        {/* Listen + Field Icon */}

        <div className="flex shrink-0 items-center gap-2">
          <div
            onClick={(e) => {
              e.stopPropagation();
            }}
          >
            <ListenButton
              value={listenText}
              language={language}
            />
          </div>

          <Sprout className="h-6 w-6 text-green-600 dark:text-green-400" />
        </div>
      </div>

      {/* =====================================================
          FIELD DETAILS
      ===================================================== */}

      <div className="mt-5 space-y-3 text-slate-700 dark:text-slate-200">

        {/* Crop */}

        <div className="flex items-center gap-2">
          <Leaf
            size={16}
            className="shrink-0 text-green-600 dark:text-green-400"
          />

          <span>
            <strong className="text-slate-900 dark:text-white">
              Crop:
            </strong>{" "}
            {field.crop_name}
          </span>
        </div>

        {/* Soil */}

        <div className="flex items-center gap-2">
          <span className="shrink-0">🌱</span>

          <span>
            <strong className="text-slate-900 dark:text-white">
              Soil:
            </strong>{" "}
            {field.soil_name}
          </span>
        </div>

        {/* Area */}

        <div className="flex items-center gap-2">
          <Ruler
            size={16}
            className="shrink-0 text-slate-600 dark:text-slate-300"
          />

          <span>
            <strong className="text-slate-900 dark:text-white">
              Area:
            </strong>{" "}
            {field.area} Acres
          </span>
        </div>

        {/* Location */}

        <div className="flex items-center gap-2">
          <MapPin
            size={16}
            className="shrink-0 text-slate-600 dark:text-slate-300"
          />

          <span>
            {field.village}, {field.district},{" "}
            {field.state}
          </span>
        </div>

        {/* Water Source */}

        <div className="flex items-center gap-2">
          <Droplets
            size={16}
            className="shrink-0 text-blue-600 dark:text-blue-400"
          />

          <span>
            <strong className="text-slate-900 dark:text-white">
              Water Source:
            </strong>{" "}
            {field.water_source}
          </span>
        </div>

        {/* Status */}

        <Badge
          className="
            bg-green-100
            text-green-700
            dark:bg-green-900/40
            dark:text-green-300
          "
        >
          {field.status}
        </Badge>
      </div>

      {/* =====================================================
          ACTION BUTTONS
      ===================================================== */}

      <div className="mt-6 flex gap-3">

        {/* Edit */}

        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onEdit(field);
          }}
          className="
            flex-1
            rounded-lg
            border
            border-gray-300
            bg-white
            py-2
            text-slate-700
            transition
            hover:bg-gray-100
            dark:border-slate-600
            dark:bg-slate-800
            dark:text-slate-200
            dark:hover:bg-slate-700
          "
          aria-label={`Edit ${field.field_name}`}
        >
          <Pencil className="mx-auto h-4 w-4" />
        </button>

        {/* Delete */}

        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onDelete(field.field_id);
          }}
          className="
            flex-1
            rounded-lg
            bg-red-500
            py-2
            text-white
            transition
            hover:bg-red-600
            dark:bg-red-600
            dark:hover:bg-red-700
          "
          aria-label={`Delete ${field.field_name}`}
        >
          <Trash2 className="mx-auto h-4 w-4" />
        </button>

      </div>
    </motion.article>
  );
}