"use client";

import {
  Calendar,
  Droplets,
  Clock3,
  Activity,
} from "lucide-react";

export default function IrrigationSummary() {
  const cards = [
    {
      title: "Today's Schedule",
      value: "06:00 AM",
      icon: Calendar,
    },
    {
      title: "Water Required",
      value: "18 Litres",
      icon: Droplets,
    },
    {
      title: "Duration",
      value: "45 Min",
      icon: Clock3,
    },
    {
      title: "Efficiency",
      value: "96%",
      icon: Activity,
    },
  ];

  return (
    <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-4">
      {cards.map((card) => {
        const Icon = card.icon;

        return (
          <div
            key={card.title}
            className="rounded-2xl border border-[var(--color-border)] bg-white p-6 shadow-sm transition hover:shadow-lg"
          >
            <div className="flex items-center justify-between">

              <div>
                <p className="text-sm text-gray-500">
                  {card.title}
                </p>

                <h3 className="mt-2 text-2xl font-bold">
                  {card.value}
                </h3>
              </div>

              <div className="rounded-xl bg-emerald-100 p-3">
                <Icon className="h-6 w-6 text-emerald-600" />
              </div>

            </div>
          </div>
        );
      })}
    </div>
  );
}