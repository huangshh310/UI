import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { CompactBreakdown, type CompactBreakdownItem } from "./index.js";

afterEach(cleanup);

const ITEMS_90D: readonly CompactBreakdownItem[] = [
  { id: "direct", label: "直接访问", value: 36100 },
  { id: "organic", label: "自然搜索", value: 51200 },
  { id: "social", label: "社交媒体", value: 38600 },
  { id: "email", label: "邮件营销", value: 21400 },
];

describe("CompactBreakdown", () => {
  it("按数值降序排名、计算总计与最大占比，并在聚焦分项时联动更新顶部说明", () => {
    render(
      <CompactBreakdown
        delta={-3.2}
        format={(v) => `¥${Math.round(v).toLocaleString("zh-CN")}`}
        items={ITEMS_90D}
        title="渠道收入分布"
        totalLabel="总收入"
      />,
    );

    expect(screen.getByText("渠道收入分布")).toBeDefined();
    expect(screen.getByText("3.2%")).toBeDefined();
    const rows = screen.getAllByRole("button");
    expect(rows[0]?.textContent).toContain("自然搜索");
    expect(rows[1]?.textContent).toContain("社交媒体");

    fireEvent.focus(rows[0]!);
    expect(screen.getByText(/自然搜索 · 35%/)).toBeDefined();
    expect(screen.queryByText("3.2%")).toBeNull();

    fireEvent.blur(rows[0]!);
    expect(screen.getByText("总收入")).toBeDefined();
  });

  it("支持多周期按钮切换与自定义底部栏隐藏", () => {
    const picked: string[] = [];
    render(
      <CompactBreakdown
        defaultPeriod="30d"
        footer={null}
        items={ITEMS_90D}
        onPeriodChange={(id) => picked.push(id)}
        periods={[
          { id: "7d", label: "7天" },
          { id: "30d", label: "30天" },
          { id: "90d", label: "90天" },
        ]}
        surface="classic"
      />,
    );

    const btn90 = screen.getByRole("button", { name: "90天" });
    fireEvent.click(btn90);
    expect(picked).toEqual(["90d"]);
    expect(btn90.getAttribute("aria-pressed")).toBe("true");
    expect(screen.queryByText(/最大占比/)).toBeNull();
  });
});
