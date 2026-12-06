/**
 * Toggle 的行为规约。
 * 测试接缝：@matt-ui/ui 的公开入口。
 */
import { cleanup, render, screen } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import { Toggle } from "../../index.js";

afterEach(cleanup);

describe("Toggle", () => {
  it("点击切换 aria-pressed 并回调 onPressedChange", async () => {
    const user = userEvent.setup();
    const onPressedChange = vi.fn<(pressed: boolean) => void>();
    render(<Toggle onPressedChange={onPressedChange}>加粗</Toggle>);
    const control = screen.getByRole("button", { name: "加粗" });

    expect(control.getAttribute("aria-pressed")).toBe("false");
    await user.click(control);
    expect(control.getAttribute("aria-pressed")).toBe("true");
    expect(onPressedChange).toHaveBeenLastCalledWith(true);
  });
});
