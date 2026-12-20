/**
 * Toggle 的行为规约。
 * 测试接缝：@matt-ui/ui 的公开入口。
 */
import { cleanup, render, screen } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { useState } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { Toggle } from "../../index.js";

afterEach(cleanup);

const DisabledToggleHarness = () => {
  const [pressed, setPressed] = useState(false);
  return (
    <Toggle
      disabled
      pressed={pressed}
      onPressedChange={setPressed}
      className="custom-toggle"
      style={{ width: 120 }}
    >
      斜体
    </Toggle>
  );
};

describe("Toggle", () => {
  it("非受控：点击切换 aria-pressed 并回调 onPressedChange", async () => {
    const user = userEvent.setup();
    const onPressedChange = vi.fn<(pressed: boolean) => void>();
    render(<Toggle onPressedChange={onPressedChange}>加粗</Toggle>);
    const control = screen.getByRole("button", { name: "加粗" });

    expect(control.getAttribute("aria-pressed")).toBe("false");
    await user.click(control);
    expect(control.getAttribute("aria-pressed")).toBe("true");
    expect(onPressedChange).toHaveBeenLastCalledWith(true);
  });

  it("受控：按下状态只随外部 pressed 变化", async () => {
    const user = userEvent.setup();
    const onPressedChange = vi.fn<(pressed: boolean) => void>();
    const { rerender } = render(
      <Toggle pressed={false} onPressedChange={onPressedChange}>
        固定
      </Toggle>,
    );
    const control = screen.getByRole("button", { name: "固定" });

    await user.click(control);
    expect(onPressedChange).toHaveBeenLastCalledWith(true);
    expect(control.getAttribute("aria-pressed")).toBe("false");

    rerender(
      <Toggle pressed onPressedChange={onPressedChange}>
        固定
      </Toggle>,
    );
    expect(control.getAttribute("aria-pressed")).toBe("true");
  });

  it("禁用时点击不切换，根节点透传 className 与 style", async () => {
    const user = userEvent.setup();
    render(<DisabledToggleHarness />);
    const control = screen.getByRole("button", { name: "斜体" });

    await user.click(control);
    expect(control.getAttribute("aria-pressed")).toBe("false");
    expect(control.className).toContain("custom-toggle");
    expect(control.style.width).toBe("120px");
    expect(control.getAttribute("data-slot")).toBe("toggle");
  });
});
