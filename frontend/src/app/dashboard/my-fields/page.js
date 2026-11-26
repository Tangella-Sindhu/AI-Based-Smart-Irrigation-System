"use client";

import { useEffect, useState } from "react";
import { Plus, Layers } from "lucide-react";

import AddFieldModal from "@/components/fields/AddFieldModal";
import FieldCard from "@/components/fields/FieldCard";
import PageTransition from "@/components/common/PageTransition";
import { Button } from "@/components/ui/button";
import { fieldService } from "@/services/fieldService";

export default function MyFieldsPage() {
  const [fields, setFields] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [selectedField, setSelectedField] = useState(null);

  const loadFields = async () => {
    try {
      const data = await fieldService.getFields();
      setFields(data);
    } catch (error) {
      console.error("Failed to load fields:", error);
    }
  };

  useEffect(() => {
    loadFields();
  }, []);

  const handleDelete = async (id) => {
    const confirmDelete = window.confirm(
      "Are you sure you want to delete this field?"
    );

    if (!confirmDelete) return;

    try {
      await fieldService.deleteField(id);
      loadFields();
    } catch (error) {
      console.error(error);
    }
  };

  const handleEdit = (field) => {
    setSelectedField(field);
    setShowModal(true);
  };

  const handleAdd = () => {
    setSelectedField(null);
    setShowModal(true);
  };

  return (
    <>
      <PageTransition className="mx-auto flex max-w-7xl flex-col space-y-6 sm:space-y-8">

        {/* Hero Section */}

        <div
          className="
            relative overflow-hidden
            rounded-2xl
            border border-[var(--color-border)]
            bg-gradient-to-br
            from-emerald-50/60
            via-[var(--color-surface)]
            to-white
            dark:from-emerald-950/40
            dark:via-slate-800
            dark:to-slate-800
            p-6
            shadow-[var(--shadow-sm)]
            sm:flex sm:items-end sm:justify-between sm:p-8
          "
        >
          <div>
            <p className="section-label">
              Field Operations
            </p>

            <h1
              className="
                mt-2
                text-3xl
                font-bold
                tracking-tight
                text-[var(--color-text)]
                sm:text-4xl
              "
            >
              Monitor Every Field with Clarity
            </h1>

            <p className="mt-2 text-sm text-[var(--color-text-muted)]">
              Track crop performance, soil, irrigation, and location from one
              place.
            </p>
          </div>

          <Button
            onClick={handleAdd}
            className="mt-4 gap-2 sm:mt-0"
            size="lg"
          >
            <Plus className="h-4 w-4" />
            Add Field
          </Button>
        </div>

        {/* Empty State */}

        {fields.length === 0 ? (
          <div
            className="
              flex flex-col items-center justify-center
              rounded-2xl
              border border-dashed
              border-[var(--color-border)]
              bg-[var(--color-surface)]
              p-10
              text-center
              shadow-[var(--shadow-sm)]
              sm:p-16
            "
          >
            <div
              className="
                mb-4
                rounded-2xl
                bg-emerald-50
                p-4
                dark:bg-emerald-950/40
              "
            >
              <Layers className="h-8 w-8 text-emerald-600 dark:text-emerald-400" />
            </div>

            <p className="text-base font-semibold text-[var(--color-text)]">
              No Fields Yet
            </p>

            <p className="mt-1 text-sm text-[var(--color-text-muted)]">
              Create your first field to start monitoring irrigation.
            </p>

            <Button
              onClick={handleAdd}
              className="mt-6 gap-2"
            >
              <Plus className="h-4 w-4" />
              Add Your First Field
            </Button>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3">
            {fields.map((field, index) => (
              <FieldCard
                key={field.field_id}
                field={field}
                index={index}
                onEdit={handleEdit}
                onDelete={handleDelete}
              />
            ))}
          </div>
        )}
      </PageTransition>

      {showModal && (
        <AddFieldModal
          editField={selectedField}
          onClose={() => {
            setShowModal(false);
            setSelectedField(null);
          }}
          onSuccess={loadFields}
        />
      )}
    </>
  );
}