"use client";

import Sidebar from "@/components/dashboard/Sidebar";
import Navbar from "@/components/dashboard/Navbar";
import { FieldProvider } from "@/context/FieldContext";
import InstallPrompt from "@/components/pwa/InstallPrompt";
import NotificationPopup from "@/components/notifications/NotificationPopup";

export default function DashboardLayout({ children }) {
  return (
    <FieldProvider>
      <div className="flex h-screen overflow-hidden bg-slate-50">
        <Sidebar />

        <div className="lg:ml-[280px] flex flex-1 flex-col overflow-hidden">
          <Navbar />

          <main className="flex-1 overflow-y-auto px-6 py-6">
            {children}
          </main>
        </div>

        <InstallPrompt />

        {/* Global notification popup */}
        <NotificationPopup />
      </div>
    </FieldProvider>
  );
}