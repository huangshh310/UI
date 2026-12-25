/** MeteringChart 的行为规约。测试接缝：@matt-ui/motion 公开入口。 */
import { cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { afterEach, describe, expect, it } from "vitest";
import { MeteringChart, type MeteringChartData, type MeteringDay } from "../../index.js";

afterEach(cleanup);

const DAY_VALUES = [
  1820, 2240, 2860, 2840, 3210, 2260, 2510, 2680, 2670, 1840, 1060, 3220, 2940, 1710, 2520, 2510,
  1860, 2180, 2620, 3090, 2240,
] as const;

const DAYS_21: MeteringDay[] = DAY_VALUES.map((value, idx) => ({
  label: `9月${idx + 1}日`,
  value,
  breakdown: [
    { label: "代码仓库", value: Math.round(value * 0.34) },
    { label: "消息频道", value: Math.round(value * 0.25) },
    { label: "知识文档", value: Math.round(value * 0.19) },
    { label: "任务看板", value: Math.round(value * 0.13) },
    { label: "自动化流水线", value: Math.round(value * 0.09) },
  ],
}));

const SAMPLE_DATA: MeteringChartData = {
  title: "API 调用量",
  period: "9月1日 – 9月21日",
  days: DAYS_21,
  totals: [
    {
      label: "累计交易额",
      value: 53826,
      format: (n) => `¥${Math.round(n).toLocaleString("en-US")}`,
    },
    { label: "累计事件数", value: 38000 },
  ],
};

interface RemoteMeteringPayload {
  metricTitle: string;
  rangeText: string;
  series: { date: string; calls: number }[];
  summaryEvents: number;
}

describe("MeteringChart", () => {
  it("渲染 21 根计量柱、实时徽章、滚动总计与坐标轴刻度", () => {
    render(<MeteringChart data={SAMPLE_DATA} live />);

    const card = screen.getByRole("region", { name: "API 调用量" });
    expect(within(card).getByText("实时")).toBeTruthy();
    expect(within(card).getByText("9月1日 – 9月21日")).toBeTruthy();
    expect(within(card).getByText("¥53,826")).toBeTruthy();
    expect(within(card).getByText("38k")).toBeTruthy();

    const bars = card.querySelectorAll('[data-slot="metering-chart-bar"]');
    expect(bars.length).toBe(21);
    expect(bars[20]?.getAttribute("data-live")).toBe("true");
    expect(bars[0]?.getAttribute("data-live")).toBe("false");

    const yAxis = card.querySelector('[data-slot="metering-chart-y-axis"]')!;
    expect(yAxis.textContent).toContain("4.5k");
    expect(yAxis.textContent).toContain("3k");
    expect(yAxis.textContent).toContain("1.5k");

    const xAxis = card.querySelector('[data-slot="metering-chart-x-axis"]')!;
    expect(xAxis.textContent).toContain("9月5日");
    expect(xAxis.textContent).toContain("9月11日");
    expect(xAxis.textContent).toContain("9月17日");
  });

  it("支持键盘 Home/ArrowRight/End/Escape 漫游、柔化其余柱并展示 100% 折叠构成明细", () => {
    const activeHistory: (number | null)[] = [];
    render(
      <MeteringChart
        data={SAMPLE_DATA}
        live
        onActiveIndexChange={(idx) => activeHistory.push(idx)}
      />,
    );

    const card = screen.getByRole("region", { name: "API 调用量" });
    const plot = card.querySelector('[data-slot="metering-chart-plot"]');
    if (!(plot instanceof HTMLElement)) throw new Error("缺少图表绘图区");
    plot.focus();

    fireEvent.keyDown(plot, { key: "Home" });
    const bars = card.querySelectorAll('[data-slot="metering-chart-bar"]');
    expect(bars[0]?.getAttribute("data-active")).toBe("true");
    expect(bars[0]?.getAttribute("data-dimmed")).toBe("false");
    expect(bars[1]?.getAttribute("data-dimmed")).toBe("true");

    const tooltip = within(card).getByRole("status");
    expect(tooltip.textContent).toContain("9月1日");
    expect(tooltip.textContent).toContain("代码仓库");
    expect(tooltip.textContent).toContain("其他");
    expect(tooltip.textContent).not.toContain("自动化流水线");

    const pctMatches = Array.from(
      tooltip.querySelectorAll('[data-slot="metering-chart-breakdown-row"]'),
    ).map((row) => {
      const m = /(\d+)%$/.exec(row.textContent ?? "");
      return m ? Number(m[1]) : 0;
    });
    expect(pctMatches.length).toBe(5);
    expect(pctMatches.reduce((acc, v) => acc + v, 0)).toBe(100);

    fireEvent.keyDown(plot, { key: "ArrowRight" });
    expect(bars[1]?.getAttribute("data-active")).toBe("true");

    fireEvent.keyDown(plot, { key: "End" });
    expect(bars[20]?.getAttribute("data-active")).toBe("true");
    expect(within(card).getByRole("status").getAttribute("data-side")).toBe("left");

    fireEvent.keyDown(plot, { key: "Escape" });
    expect(within(card).queryByRole("status")).toBeNull();
    expect(bars[0]?.getAttribute("data-dimmed")).toBe("false");
    expect(activeHistory).toEqual([0, 1, 20, null]);
  });

  it("支持通过 adapter 转换自定义接口响应并覆盖格式化与文案", () => {
    const remote: RemoteMeteringPayload = {
      metricTitle: "边缘网关请求量",
      rangeText: "10月1日 – 10月4日",
      series: [
        { date: "10月1日", calls: 920 },
        { date: "10月2日", calls: 1240 },
        { date: "10月3日", calls: 1580 },
        { date: "10月4日", calls: 1410 },
      ],
      summaryEvents: 5150,
    };

    render(
      <MeteringChart
        data={remote}
        adapter={(src: RemoteMeteringPayload): MeteringChartData => ({
          title: src.metricTitle,
          period: src.rangeText,
          days: src.series.map((row) => ({ label: row.date, value: row.calls })),
          totals: [{ label: "总请求", value: src.summaryEvents }],
        })}
        format={(n) => `${n} 次`}
      />,
    );

    const card = screen.getByRole("region", { name: "边缘网关请求量" });
    expect(within(card).getByText("10月1日 – 10月4日")).toBeTruthy();
    expect(card.querySelectorAll('[data-slot="metering-chart-bar"]').length).toBe(4);

    const plot = card.querySelector('[data-slot="metering-chart-plot"]');
    if (!(plot instanceof HTMLElement)) throw new Error("缺少图表绘图区");
    fireEvent.keyDown(plot, { key: "Home" });
    expect(within(card).getByRole("status").textContent).toContain("920 次");
  });

  it("处理加载态、空态与错误态，并在错误态响应 onRetry", async () => {
    const user = userEvent.setup();
    let retryCount = 0;

    const { rerender } = render(
      <MeteringChart title="API 调用量" labels={{ empty: "当前周期无调用记录" }} />,
    );
    const card = screen.getByRole("region", { name: "API 调用量" });
    expect(within(card).getByText("当前周期无调用记录")).toBeTruthy();

    rerender(<MeteringChart title="API 调用量" status="loading" />);
    expect(card.getAttribute("aria-busy")).toBe("true");
    expect(within(card).getByText("API 调用量")).toBeTruthy();

    rerender(
      <MeteringChart
        title="API 调用量"
        status="error"
        error="计量服务连接超时"
        onRetry={() => {
          retryCount += 1;
        }}
      />,
    );
    expect(within(card).getByRole("alert").textContent).toContain("计量服务连接超时");
    await user.click(within(card).getByRole("button", { name: "重试" }));
    expect(retryCount).toBe(1);
  });
});
