"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import Link from "next/link";
import { MapPin, Sprout, ArrowRight } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { getFields } from "@/lib/api";

export default function FieldsWidget() {
  const [fields, setFields] = useState([]);

  useEffect(() => {
    async function loadFields() {
      try {
        const data = await getFields();
        setFields(data);
      } catch (error) {
        console.error("Error loading fields:", error);
      }
    }

    loadFields();
  }, []);

  return (
    <motion.div initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.35, delay: 0.06 }}>
      <Card className="flex h-full flex-col p-6">
        <div className="flex items-start justify-between">
          <div>
            <p className="section-label text-[var(--color-text-muted)]">My Fields</p>
            <h2 className="section-title mt-1">Manage Fields</h2>
          </div>
          <div className="rounded-xl bg-emerald-50 p-3 text-emerald-600 dark:bg-emerald-950/40 dark:text-emerald-400">
            <Sprout className="h-6 w-6" />
          </div>
        </div>

        {fields.length === 0 ? (
          <div className="mt-5 flex flex-1 flex-col items-center justify-center rounded-xl border border-dashed border-[var(--color-border)] bg-[var(--color-bg-subtle)]/50 p-8 text-center">
            <MapPin className="mb-3 h-10 w-10 text-[var(--color-text-muted)]" />
            <p className="text-sm font-medium text-[var(--color-text-secondary)]">No fields yet</p>
            <p className="mt-1 text-xs text-[var(--color-text-muted)]">Add your first field to start tracking</p>
            <Link href="/my-fields" className="mt-4">
              <Button variant="outline" size="sm" className="gap-1">
                Add field <ArrowRight className="h-3.5 w-3.5" />
              </Button>
            </Link>
          </div>
        ) : (
          <div className="mt-5 flex-1 space-y-3">
            {fields.slice(0, 3).map((field) => (
              <div
                key={field.field_id}
                className="group rounded-xl border border-[var(--color-border-subtle)] bg-[var(--color-bg-subtle)]/50 p-4 transition-all duration-200 hover:border-emerald-200 hover:bg-emerald-50/30 dark:hover:border-emerald-900/40 dark:hover:bg-emerald-950/20"
              >
                <div className="flex items-start justify-between">
                  <h3 className="font-semibold text-[var(--color-text)]">{field.field_name}</h3>
                  <Badge variant="success">Healthy</Badge>
                </div>
                <div className="mt-2 flex items-center gap-2 text-sm text-[var(--color-text-secondary)]">
                  <MapPin className="h-3.5 w-3.5 flex-shrink-0 text-[var(--color-text-muted)]" />
                  <span className="truncate">{field.location}</span>
                </div>
                <p className="mt-1 text-xs text-[var(--color-text-muted)]">
                  {field.crop_type} · {field.area}
                </p>
              </div>
            ))}
          </div>
        )}
      </Card>
    </motion.div>
  );
}
