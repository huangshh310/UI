/** Meter 的行为规约。测试接缝：@matt-ui/ui 的公开入口。 */
import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { Meter } from "../../index.js";

afterEach(cleanup);

describe("Meter", () => {
  it("以 meter 角色暴露当前值、范围与标签", () => {
    render(<Meter label="存储用量" value={64} max={100} showValue />);
    const meter = screen.getByRole("meter", { name: "存储用量" });
    expect(meter.getAttribute("aria-valuenow")).toBe("64");
    expect(meter.getAttribute("aria-valuemax")).toBe("100");
    expect(screen.getByText("64%")).toBeTruthy();
  });

  it("formatValue 覆盖可见读数并收到按范围换算的百分比", () => {
    render(
      <Meter
        label="席位"
        value={7}
        max={10}
        showValue
        formatValue={(value, percent) => `${value} / 10 席（${percent}%）`}
      />,
    );
    expect(screen.getByText("7 / 10 席（70%）")).toBeTruthy();
  });

  it("value 等于 max 时读数为 100%，越界值按范围夹紧", () => {
    const { rerender } = render(
      <Meter label="配额" value={10} max={10} showValue formatValue={(_, p) => `${p}%`} />,
    );
    expect(screen.getByText("100%")).toBeTruthy();
    rerender(<Meter label="配额" value={20} max={10} showValue formatValue={(_, p) => `${p}%`} />);
    expect(screen.getByText("100%")).toBeTruthy();
  });

  it("透传 className、style 并以 data-tone 标记色调", () => {
    render(
      <Meter label="电量" value={20} tone="warning" className="w-40" style={{ maxWidth: 160 }} />,
    );
    const root = document.querySelector<HTMLElement>('[data-slot="meter"]');
    expect(root?.className).toContain("w-40");
    expect(root?.style.maxWidth).toBe("160px");
    expect(root?.getAttribute("data-tone")).toBe("warning");
  });
});
