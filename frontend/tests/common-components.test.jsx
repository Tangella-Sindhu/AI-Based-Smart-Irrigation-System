import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import Button from "../src/components/common/Button";
import Card from "../src/components/common/Card";
import GlassCard from "../src/components/common/GlassCard";
import Input from "../src/components/common/Input";
import Modal from "../src/components/common/Modal";

describe("common components", () => {
  it("renders Button children and calls onClick", () => {
    const onClick = vi.fn();
    render(<Button onClick={onClick}>Save field</Button>);

    const button = screen.getByRole("button", { name: "Save field" });
    expect(button).toHaveClass("bg-green-600");

    fireEvent.click(button);
    expect(onClick).toHaveBeenCalledTimes(1);
  });

  it("renders Card children and combines a custom class", () => {
    render(<Card className="custom-card">Field details</Card>);

    const card = screen.getByText("Field details");
    expect(card).toHaveClass("rounded-lg");
    expect(card).toHaveClass("custom-card");
  });

  it("renders GlassCard without hover styles when hover is disabled", () => {
    render(<GlassCard hover={false}>Dashboard summary</GlassCard>);

    const card = screen.getByText("Dashboard summary");
    expect(card).toHaveClass("rounded-[24px]");
    expect(card).not.toHaveClass("transition-all");
  });

  it("renders Input with its configured attributes and handles changes", () => {
    const onChange = vi.fn();
    render(
      <Input
        name="field-name"
        value="North Field"
        placeholder="Enter field name"
        type="text"
        onChange={onChange}
      />,
    );

    const input = screen.getByPlaceholderText("Enter field name");
    expect(input).toHaveAttribute("name", "field-name");
    expect(input).toHaveValue("North Field");

    fireEvent.change(input, { target: { value: "South Field" } });
    expect(onChange).toHaveBeenCalledTimes(1);
  });

  it("does not render a closed Modal", () => {
    render(
      <Modal isOpen={false} onClose={vi.fn()}>
        Hidden content
      </Modal>,
    );

    expect(screen.queryByText("Hidden content")).not.toBeInTheDocument();
  });

  it("renders open Modal content and closes it", () => {
    const onClose = vi.fn();
    render(
      <Modal isOpen onClose={onClose}>
        Confirm changes
      </Modal>,
    );

    expect(screen.getByText("Confirm changes")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Close" }));
    expect(onClose).toHaveBeenCalledTimes(1);
  });
});
