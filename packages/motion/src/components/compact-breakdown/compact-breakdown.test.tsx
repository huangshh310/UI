/** CompactBreakdown 的行为规约。测试接缝：@matt-ui/motion 公开入口。 */
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { afterEach, describe, expect, it } from "vitest";
import { CompactBreakdown, type CompactBreakdownItem } from "../../index.js";

afterEach(cleanup);

const ITEMS_90D: readonly CompactBreakdownItem[] = [
  { id: "direct", label: "直接访问", value: 36100 },
  { id: "organic", label: "自然搜索", value: 51200 },
  { id: "social", label: "社交媒体", value: 38600 },
  { id: "email", label: "邮件营销", value: 21400 },
];

const PERIODS = [
  { id: "7d", label: "7天" },
  { id: "30d", label: "30天" },
  { id: "90d", label: "90天" },
];

describe("CompactBreakdown", () => {
  it("按数值降序排名、计算总计与最大占比，并在聚焦分项时联动更新顶部说明", () => {
    render(
      <CompactBreakdown
        delta={-3.2}
        formatValue={(v) => `¥${Math.round(v)}`}
        data={ITEMS_90D}
        title="渠道收入分布"
        labels={{ total: "总收入" }}
      />,
    );

    expect(screen.getByText("渠道收入分布")).toBeDefined();
    expect(screen.getByText("3.2%")).toBeDefined();
    expect(screen.getByText("总收入：¥147300，环比 -3.2%")).toBeDefined();
    expect(screen.getByText(/最大占比/).textContent).toBe("最大占比：自然搜索");
    const rows = screen.getAllByRole("button");
    expect(rows[0]?.textContent).toContain("自然搜索");
    expect(rows[1]?.textContent).toContain("社交媒体");

    fireEvent.focus(rows[0]!);
    expect(screen.getByText(/自然搜索 · 35%/)).toBeDefined();
    expect(screen.queryByText("3.2%")).toBeNull();

    fireEvent.blur(rows[0]!);
    expect(screen.getByText("总收入")).toBeDefined();
  });

  it("通过 adapter 转换自有数据，点击明细行回调原始分项", async () => {
    const user = userEvent.setup();
    const picked: CompactBreakdownItem[] = [];
    render(
      <CompactBreakdown
        data={{ rows: [{ channel: "广告", amount: 30 }] }}
        adapter={(source: { rows: { channel: string; amount: number }[] }) =>
          source.rows.map((row) => ({ id: row.channel, label: row.channel, value: row.amount }))
        }
        onItemSelect={(item) => picked.push(item)}
      />,
    );
    await user.click(screen.getByRole("button", { name: /广告/ }));
    expect(picked).toEqual([{ id: "广告", label: "广告", value: 30 }]);
  });

  it("受控周期：点击只回调，不擅自切换；非受控时自行切换", async () => {
    const user = userEvent.setup();
    const picked: string[] = [];
    render(
      <CompactBreakdown
        data={ITEMS_90D}
        period="30d"
        periods={PERIODS}
        onPeriodChange={(id) => picked.push(id)}
      />,
    );
    await user.click(screen.getByRole("button", { name: "90天" }));
    expect(picked).toEqual(["90d"]);
    expect(screen.getByRole("button", { name: "30天" }).getAttribute("aria-pressed")).toBe("true");

    cleanup();
    render(
      <CompactBreakdown data={ITEMS_90D} defaultPeriod="30d" footer={null} periods={PERIODS} />,
    );
    await user.click(screen.getByRole("button", { name: "90天" }));
    expect(screen.getByRole("button", { name: "90天" }).getAttribute("aria-pressed")).toBe("true");
    expect(screen.queryByText(/最大占比/)).toBeNull();
  });

  it("缺少数据时展示空态，标题与周期切换保持可见，文案可经 labels 覆盖", () => {
    render(
      <CompactBreakdown title="渠道收入" periods={PERIODS} labels={{ empty: "本期无收入" }} />,
    );
    expect(screen.getByText("本期无收入")).toBeDefined();
    expect(screen.getByText("渠道收入")).toBeDefined();
    expect(screen.getByRole("button", { name: "7天" })).toBeDefined();
    expect(screen.queryByText(/最大占比/)).toBeNull();
  });

  it("加载态标记 aria-busy，错误态以 alert 播报并支持重试", async () => {
    const user = userEvent.setup();
    let retried = 0;
    const { container, rerender } = render(<CompactBreakdown status="loading" />);
    expect(container.querySelector('[aria-busy="true"]')).not.toBeNull();

    rerender(<CompactBreakdown status="error" error="接口超时" onRetry={() => (retried += 1)} />);
    expect(screen.getByRole("alert").textContent).toContain("接口超时");
    await user.click(screen.getByRole("button", { name: "重试" }));
    expect(retried).toBe(1);
  });
});
