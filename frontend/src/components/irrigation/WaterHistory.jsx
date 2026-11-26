import { History } from "lucide-react";

export default function WaterHistory() {
  const history = [
    { date: "30 Jul", water: "70 L" },
    { date: "29 Jul", water: "65 L" },
    { date: "28 Jul", water: "75 L" },
  ];

  return (
    <div className="rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] p-6 shadow-[var(--shadow-sm)]">
      <div className="mb-6 flex items-center gap-3">
        <div className="rounded-xl bg-sky-50 p-2.5 text-sky-600 dark:bg-sky-950/40 dark:text-sky-400">
          <History className="h-5 w-5" />
        </div>
        <h2 className="section-title">Water usage history</h2>
      </div>

      <div className="space-y-3">
        {history.map((item, index) => (
          <div
            key={index}
            className="flex items-center justify-between rounded-xl border border-[var(--color-border-subtle)] bg-[var(--color-bg-subtle)]/50 px-4 py-3.5 transition-all duration-200 hover:border-emerald-200 hover:bg-emerald-50/30 dark:hover:border-emerald-900/40 dark:hover:bg-emerald-950/20"
          >
            <span className="text-sm font-medium text-[var(--color-text-secondary)]">{item.date}</span>
            <span className="text-sm font-bold text-emerald-700 dark:text-emerald-400">{item.water}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
