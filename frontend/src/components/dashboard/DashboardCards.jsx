"use client";

import {
  CloudSun,
  Bot,
  Droplets,
} from "lucide-react";

export default function DashboardCards() {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-8">
      {/* Weather Card */}
      <div className="bg-white rounded-2xl border border-gray-200 shadow-sm p-6 min-h-[170px] hover:shadow-lg hover:-translate-y-1 transition-all duration-300">
        <div className="flex justify-between items-center">
          <div>
            <p className="text-gray-500 text-sm">Weather</p>
            <h2 className="text-3xl font-bold mt-2">28°C</h2>
            <p className="text-gray-400 text-sm mt-1">Sunny</p>
          </div>

          <CloudSun className="w-10 h-10 text-yellow-500" />
        </div>
      </div>

      {/* My Fields Card */}
      <div className="bg-white rounded-2xl border border-gray-200 shadow-sm p-6 min-h-[170px] hover:shadow-lg hover:-translate-y-1 transition-all duration-300">
        <div className="flex justify-between items-center">
          <div>
            <p className="text-gray-500 text-sm">My Fields</p>
            <h2 className="text-3xl font-bold mt-2">3</h2>
            <p className="text-gray-400 text-sm mt-1">Active Fields</p>
          </div>

          <span className="text-3xl">🌱</span>
        </div>
      </div>

      {/* AI Prediction Card */}
      <div className="bg-white rounded-2xl border border-gray-200 shadow-sm p-6 min-h-[170px] hover:shadow-lg hover:-translate-y-1 transition-all duration-300">
        <div className="flex justify-between items-center">
          <div>
            <p className="text-gray-500 text-sm">AI Prediction</p>
            <h2 className="text-3xl font-bold mt-2">Normal</h2>
            <p className="text-gray-400 text-sm mt-1">Crop Health</p>
          </div>

          <Bot className="w-10 h-10 text-blue-600" />
        </div>
      </div>

      {/* Water Usage Card */}
      <div className="bg-white rounded-2xl border border-gray-200 shadow-sm p-6 min-h-[170px] hover:shadow-lg hover:-translate-y-1 transition-all duration-300">
        <div className="flex justify-between items-center">
          <div>
            <p className="text-gray-500 text-sm">Water Usage</p>
            <h2 className="text-3xl font-bold mt-2">420 L</h2>
            <p className="text-gray-400 text-sm mt-1">Today</p>
          </div>

          <Droplets className="w-10 h-10 text-cyan-600" />
        </div>
      </div>

    </div>
  );
}