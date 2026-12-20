/**
 * Switch 的行为规约。
 * 测试接缝：@matt-ui/ui 的公开入口。
 */
import { cleanup, render, screen } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import { Switch } from "../../index.js";

afterEach(cleanup);

describe("Switch", () => {
  it("点击标签或按空格切换开关并回调 onCheckedChange", async () => {
    const onCheckedChange = vi.fn<(checked: boolean) => void>();
    render(<Switch label="飞行模式" onCheckedChange={onCheckedChange} />);
    const control = screen.getByRole("switch", { name: "飞行模式" });

    await userEvent.click(screen.getByText("飞行模式"));
    expect(control.getAttribute("aria-checked")).toBe("true");

    control.focus();
    await userEvent.keyboard(" ");
    expect(control.getAttribute("aria-checked")).toBe("false");
    expect(onCheckedChange).toHaveBeenLastCalledWith(false);
  });

  it("受控模式只回调目标状态，由使用者回写 checked", async () => {
    const onCheckedChange = vi.fn<(checked: boolean) => void>();
    const { rerender } = render(
      <Switch label="推送" checked={false} onCheckedChange={onCheckedChange} />,
    );
    const control = screen.getByRole("switch", { name: "推送" });

    await userEvent.click(control);
    expect(onCheckedChange).toHaveBeenLastCalledWith(true);
    expect(control.getAttribute("aria-checked")).toBe("false");

    rerender(<Switch label="推送" checked onCheckedChange={onCheckedChange} />);
    expect(control.getAttribute("aria-checked")).toBe("true");
  });
});
