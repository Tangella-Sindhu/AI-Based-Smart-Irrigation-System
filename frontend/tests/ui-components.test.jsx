import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { Badge } from "../src/components/ui/badge";

describe("Badge", () => {
  it("renders its content with the selected variant", () => {
    render(<Badge variant="success">Active</Badge>);

    const badge = screen.getByText("Active");
    expect(badge).toHaveClass("bg-emerald-50");
    expect(badge).toHaveClass("text-emerald-700");
  });

  it("applies a custom class", () => {
    render(<Badge className="status-badge">Ready</Badge>);

    expect(screen.getByText("Ready")).toHaveClass("status-badge");
  });
});
