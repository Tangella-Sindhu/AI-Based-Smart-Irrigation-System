"use client";

export default function GlassCard({ children, className = "", hover = true }) {
  return (
    <div
      className={`rounded-[24px] border border-white/70 bg-white/80 shadow-[0_20px_60px_-20px_rgba(17,24,39,0.18)] backdrop-blur-xl ${hover ? "transition-all duration-300 hover:-translate-y-1 hover:shadow-[0_28px_70px_-20px_rgba(17,24,39,0.25)]" : ""} ${className}`}
    >
      {children}
    </div>
  );
}
