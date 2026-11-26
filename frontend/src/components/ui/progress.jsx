import React from "react";
import { cn } from "@/lib/utils";

const Progress = React.forwardRef(({ className = "", value = 0, ...props }, ref) => (
  <div
    ref={ref}
    className={cn(
      "relative h-2 w-full overflow-hidden rounded-full bg-[var(--color-border-subtle)]",
      className
    )}
    {...props}
  >
    <div
      className="h-full rounded-full bg-gradient-to-r from-[#1b5e20] to-[#43a047] transition-all duration-500 ease-out"
      style={{ width: `${Math.min(value, 100)}%` }}
    />
  </div>
));

Progress.displayName = "Progress";

export { Progress };
