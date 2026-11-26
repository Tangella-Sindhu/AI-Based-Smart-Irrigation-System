"use client";

export default function AlertSettings() {
  return (
    <div className="rounded-3xl border bg-white p-6 shadow-sm">

      <h2 className="mb-6 text-2xl font-bold">
        Alert Preferences
      </h2>

      <div className="space-y-5">

        <label className="flex justify-between">
          <span>Weather Alerts</span>
          <input type="checkbox" defaultChecked />
        </label>

        <label className="flex justify-between">
          <span>AI Recommendations</span>
          <input type="checkbox" defaultChecked />
        </label>

        <label className="flex justify-between">
          <span>Irrigation Reminders</span>
          <input type="checkbox" defaultChecked />
        </label>

        <label className="flex justify-between">
          <span>SMS Notifications</span>
          <input type="checkbox" />
        </label>

      </div>

    </div>
  );
}