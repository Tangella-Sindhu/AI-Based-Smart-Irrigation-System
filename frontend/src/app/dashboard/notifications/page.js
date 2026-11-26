"use client";

import NotificationSummary from "@/components/notifications/NotificationSummary";
import NotificationList from "@/components/notifications/NotificationList";

export default function NotificationsPage() {
  return (
    <div className="mx-auto max-w-7xl space-y-6">

      {/* Hero Section */}
      <div className="rounded-3xl bg-gradient-to-r from-emerald-700 via-green-600 to-lime-500 p-8 text-white shadow-xl">
        <h1 className="text-4xl font-bold">
          Notifications
        </h1>

        <p className="mt-2 text-emerald-100">
          View weather alerts, irrigation reminders, and AI notifications.
        </p>
      </div>

      {/* Summary Cards */}
      <NotificationSummary />

      {/* Notifications */}
      <NotificationList />

    </div>
  );
}