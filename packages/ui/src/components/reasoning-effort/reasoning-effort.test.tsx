import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import { ReasoningEffortPicker } from "../../index.js";

afterEach(cleanup);

describe("ReasoningEffortPicker", () => {
  it("按受控与非受控模式切换分段胶囊档位", () => {
    const onValueChange = vi.fn<(value: "low" | "medium" | "high" | "max") => void>();
    render(<ReasoningEffortPicker defaultValue="medium" onValueChange={onValueChange} />);

    const group = screen.getByRole("group", { name: "推理深度" });
    expect(group.getAttribute("data-slot")).toBe("reasoning-effort");
    expect(screen.getByRole("button", { name: /均衡/ }).getAttribute("aria-pressed")).toBe("true");

    fireEvent.click(screen.getByRole("button", { name: /极致/ }));
    expect(onValueChange).toHaveBeenCalledWith("max");
    expect(screen.getByRole("button", { name: /极致/ }).getAttribute("aria-pressed")).toBe("true");
  });

  it("支持 stepped 液态肩峰步进滑块与 budget 思考预算卡片联动", () => {
    const onStepped = vi.fn<(value: "low" | "medium" | "high" | "max") => void>();
    const onBudget = vi.fn<(value: "low" | "medium" | "high" | "max") => void>();
    render(
      <>
        <ReasoningEffortPicker
          value="medium"
          variant="stepped"
          modelLabel="4.7"
          onValueChange={onStepped}
        />
        <ReasoningEffortPicker value="high" variant="budget" onValueChange={onBudget} />
      </>,
    );

    const steppedSlider = screen.getByRole("slider", { name: "推理深度" });
    fireEvent.change(steppedSlider, { target: { value: "2" } });
    expect(onStepped).toHaveBeenCalledWith("high");

    expect(screen.getByText(/24K tokens/)).toBeTruthy();
    const budgetSlider = screen.getByRole("slider", { name: "思考预算深度" });
    fireEvent.change(budgetSlider, { target: { value: "3" } });
    expect(onBudget).toHaveBeenCalledWith("max");
  });

  it("支持 icon 极简循环切换、cards 对比卡与 popover 输入栏下拉", async () => {
    const user = userEvent.setup();
    const onCycle = vi.fn<(value: "low" | "medium" | "high" | "max") => void>();
    const onPick = vi.fn<(value: "low" | "medium" | "high" | "max") => void>();

    render(
      <>
        <ReasoningEffortPicker value="high" variant="icon" onValueChange={onCycle} />
        <ReasoningEffortPicker value="high" variant="cards" />
        <ReasoningEffortPicker value="medium" variant="popover" showMeta onValueChange={onPick} />
      </>,
    );

    await user.click(screen.getByRole("button", { name: /点击切换下一档/ }));
    expect(onCycle).toHaveBeenCalledWith("max");

    expect(screen.getByText("默认")).toBeTruthy();
    await user.click(screen.getByRole("button", { name: "推理深度：均衡" }));
    await user.click(await screen.findByRole("button", { name: /^深度/ }));
    expect(onPick).toHaveBeenCalledWith("high");
  });
});
