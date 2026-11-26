"use client";

import {
  Globe,
  Bell,
  Bot,
  Sprout,
  Shield,
  Database,
  LogOut,
  Save,
} from "lucide-react";

export default function SettingsPage() {
  return (
    <main className="flex-1 overflow-y-auto px-6 py-8">
      <div className="mx-auto max-w-7xl space-y-6">

        {/* Hero */}
        <div className="rounded-3xl bg-gradient-to-r from-emerald-700 via-green-600 to-lime-500 p-8 text-white shadow-xl">
          <h1 className="text-4xl font-bold">Settings</h1>

          <p className="mt-2 text-emerald-100">
            Manage application, AI, farm and account preferences.
          </p>
        </div>

        {/* Application */}
        <div className="rounded-3xl border bg-white p-6 shadow-sm">
          <div className="mb-6 flex items-center gap-3">
            <Globe className="text-emerald-600" />
            <h2 className="text-2xl font-bold">
              Application Settings
            </h2>
          </div>

          <div className="grid gap-5 md:grid-cols-2">

            <div>
              <label className="text-sm font-medium">
                Language
              </label>

              <select className="mt-2 w-full rounded-xl border p-3">
                <option>English</option>
                <option>Telugu</option>
                <option>Hindi</option>
              </select>
            </div>

            <div>
              <label className="text-sm font-medium">
                Theme
              </label>

              <select className="mt-2 w-full rounded-xl border p-3">
                <option>Light</option>
                <option>Dark</option>
              </select>
            </div>

            <div>
              <label className="text-sm font-medium">
                Temperature Unit
              </label>

              <select className="mt-2 w-full rounded-xl border p-3">
                <option>Celsius</option>
                <option>Fahrenheit</option>
              </select>
            </div>

            <div>
              <label className="text-sm font-medium">
                Area Unit
              </label>

              <select className="mt-2 w-full rounded-xl border p-3">
                <option>Acres</option>
                <option>Hectares</option>
              </select>
            </div>

          </div>
        </div>

        {/* Notification + AI */}
        <div className="grid gap-6 lg:grid-cols-2">

          <div className="rounded-3xl border bg-white p-6 shadow-sm">
            <div className="mb-6 flex items-center gap-3">
              <Bell className="text-emerald-600" />
              <h2 className="text-2xl font-bold">
                Notifications
              </h2>
            </div>

            <div className="space-y-5">
              <label className="flex justify-between">
                Weather Alerts
                <input type="checkbox" defaultChecked />
              </label>

              <label className="flex justify-between">
                Irrigation Alerts
                <input type="checkbox" defaultChecked />
              </label>

              <label className="flex justify-between">
                Email Notifications
                <input type="checkbox" defaultChecked />
              </label>

              <label className="flex justify-between">
                SMS Notifications
                <input type="checkbox" />
              </label>
            </div>
          </div>

          <div className="rounded-3xl border bg-white p-6 shadow-sm">
            <div className="mb-6 flex items-center gap-3">
              <Bot className="text-emerald-600" />
              <h2 className="text-2xl font-bold">
                AI Preferences
              </h2>
            </div>

            <div className="space-y-5">
              <label className="flex justify-between">
                Enable AI Recommendation
                <input type="checkbox" defaultChecked />
              </label>

              <label className="flex justify-between">
                Auto Irrigation Schedule
                <input type="checkbox" defaultChecked />
              </label>

              <label className="flex justify-between">
                Explain AI Prediction
                <input type="checkbox" defaultChecked />
              </label>
            </div>
          </div>

        </div>

        {/* Farm */}
        <div className="rounded-3xl border bg-white p-6 shadow-sm">

          <div className="mb-6 flex items-center gap-3">
            <Sprout className="text-emerald-600" />
            <h2 className="text-2xl font-bold">
              Farm Preferences
            </h2>
          </div>

          <div className="grid gap-5 md:grid-cols-2">

            <input
              className="rounded-xl border p-3"
              placeholder="Default Field"
            />

            <input
              className="rounded-xl border p-3"
              placeholder="Preferred Crop"
            />

            <input
              className="rounded-xl border p-3"
              placeholder="Default Irrigation Time"
            />

            <input
              className="rounded-xl border p-3"
              placeholder="Water Source"
            />

          </div>

        </div>

        {/* Security + Data */}
        <div className="grid gap-6 lg:grid-cols-2">

          <div className="rounded-3xl border bg-white p-6 shadow-sm">

            <div className="mb-6 flex items-center gap-3">
              <Shield className="text-emerald-600" />
              <h2 className="text-2xl font-bold">
                Security
              </h2>
            </div>

            <div className="space-y-4">

              <button className="w-full rounded-xl border py-3">
                Change Password
              </button>

              <button className="w-full rounded-xl border py-3">
                Two-Factor Authentication
              </button>

            </div>

          </div>

          <div className="rounded-3xl border bg-white p-6 shadow-sm">

            <div className="mb-6 flex items-center gap-3">
              <Database className="text-emerald-600" />
              <h2 className="text-2xl font-bold">
                Data Management
              </h2>
            </div>

            <div className="space-y-4">

              <button className="w-full rounded-xl border py-3">
                Export Reports
              </button>

              <button className="w-full rounded-xl border py-3">
                Download Farm Data
              </button>

            </div>

          </div>

        </div>

        {/* Bottom Buttons */}
        <div className="flex justify-end gap-4">

          <button className="flex items-center gap-2 rounded-xl border px-6 py-3">
            <LogOut size={18} />
            Logout
          </button>

          <button className="flex items-center gap-2 rounded-xl bg-emerald-600 px-6 py-3 text-white hover:bg-emerald-700">
            <Save size={18} />
            Save Changes
          </button>

        </div>

      </div>
    </main>
  );
}