/** KpiChart 的行为规约。测试接缝：@matt-ui/motion 公开入口。 */
import { cleanup, render, screen, within } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { afterEach, describe, expect, it } from "vitest";
import { formatCompactNumber, KpiChart, type KpiChartData } from "../../index.js";

afterEach(cleanup);

const CHANNEL_REVENUE_DATA: KpiChartData = {
  title: "渠道营收",
  value: "¥96.4k",
  delta: 7900,
  labels: ["3月3日", "3月4日", "3月5日", "3月6日", "3月7日", "3月8日", "3月9日"],
  tooltipLabels: [
    "3月3日 周一",
    "3月4日 周二",
    "3月5日 周三",
    "3月6日 周四",
    "3月7日 周五",
    "3月8日 周六",
    "3月9日 周日",
  ],
  series: [
    {
      id: "organic",
      label: "自然搜索",
      color: "#4fb0fe",
      values: [4300, 4800, 3900, 4600, 5400, 5100, 5900],
    },
    {
      id: "paid",
      label: "投放广告",
      color: "#ee3e9e",
      values: [3700, 3400, 4500, 4900, 4100, 4600, 4200],
    },
    {
      id: "referral",
      label: "合作引荐",
      color: "#a651f0",
      values: [1900, 2400, 2100, 1600, 2500, 2300, 2700],
    },
    {
      id: "email",
      label: "邮件触达",
      color: "#13b3a0",
      values: [1200, 1100, 1700, 2100, 1600, 1300, 1600],
    },
    {
      id: "direct",
      label: "直接访问",
      color: "#a3a3a3",
      values: [600, 900, 700, 800, 1100, 1500, 1300],
    },
  ],
  footer: "前 5 大获客渠道",
};

const formatCurrency = (n: number) => `¥${formatCompactNumber(n)}`;

interface LatencyApiPayload {
  metricTitle: string;
  currentP95: string;
  deltaMs: number;
  dates: string[];
  regions: { code: string; name: string; p95: number[] }[];
}

describe("KpiChart", () => {
  it("渲染多条折线路径、Y 轴美观刻度、X 轴首中末标签及底栏", () => {
    render(<KpiChart data={CHANNEL_REVENUE_DATA} format={formatCurrency} />);

    const card = screen.getByRole("region", { name: "渠道营收" });
    expect(within(card).getByText("¥96.4k")).toBeTruthy();

    const delta = card.querySelector('[data-slot="kpi-chart-delta"]')!;
    expect(delta.textContent).toBe("+¥7.9k");
    expect(delta.getAttribute("data-sentiment")).toBe("positive");

    const lines = card.querySelectorAll('[data-slot="kpi-chart-line"]');
    expect(lines.length).toBe(5);

    const yAxis = card.querySelector('[data-slot="kpi-chart-y-axis"]')!;
    expect(yAxis.textContent).toBe("¥6k¥3k¥0");

    const xAxis = card.querySelector('[data-slot="kpi-chart-x-axis"]')!;
    expect(xAxis.textContent).toContain("3月3日");
    expect(xAxis.textContent).toContain("3月6日");
    expect(xAxis.textContent).toContain("3月9日");

    expect(within(card).getByText("前 5 大获客渠道")).toBeTruthy();
  });

  it("支持键盘 ArrowRight / ArrowLeft / End / Escape 漫游、降序提示卡与右侧自动左翻", async () => {
    const user = userEvent.setup();
    const indexHistory: (number | null)[] = [];

    render(
      <KpiChart
        data={CHANNEL_REVENUE_DATA}
        format={formatCurrency}
        onActiveIndexChange={(idx) => indexHistory.push(idx)}
      />,
    );

    const card = screen.getByRole("region", { name: "渠道营收" });
    const plot = card.querySelector<HTMLElement>('[data-slot="kpi-chart-plot"]')!;
    expect(card.querySelector('[data-slot="kpi-chart-tooltip"]')).toBeNull();

    plot.focus();
    await user.keyboard("{ArrowRight}");
    const tooltip = within(card).getByRole("status");
    expect(tooltip.getAttribute("data-side")).toBe("right");
    expect(within(tooltip).getByText("3月3日 周一")).toBeTruthy();

    await user.keyboard("{ArrowRight}{ArrowRight}{ArrowRight}");
    expect(within(tooltip).getByText("3月6日 周四")).toBeTruthy();
    const rowLabels = Array.from(
      tooltip.querySelectorAll('[data-slot="kpi-chart-tooltip-row"]'),
    ).map((row) => row.getAttribute("data-series"));
    expect(rowLabels).toEqual(["paid", "organic", "email", "referral", "direct"]);

    await user.keyboard("{ArrowLeft}");
    expect(within(tooltip).getByText("3月5日 周三")).toBeTruthy();

    await user.keyboard("{End}");
    expect(within(tooltip).getByText("3月9日 周日")).toBeTruthy();
    expect(tooltip.getAttribute("data-side")).toBe("left");

    await user.keyboard("{Escape}");
    expect(card.querySelector('[data-slot="kpi-chart-tooltip"]')).toBeNull();
    expect(indexHistory).toEqual([0, 1, 2, 3, 2, 6, null]);
  });

  it("支持 defaultIndex 静息展开并直接呈现对应日期提示卡", () => {
    render(
      <KpiChart
        data={CHANNEL_REVENUE_DATA}
        format={formatCurrency}
        surface="classic"
        defaultIndex={3}
      />,
    );

    const card = screen.getByRole("region", { name: "渠道营收" });
    expect(card.getAttribute("data-surface")).toBe("classic");
    const tooltip = within(card).getByRole("status");
    expect(within(tooltip).getByText("3月6日 周四")).toBeTruthy();
    expect(within(tooltip).getByText("¥4.9k")).toBeTruthy();
  });

  it("支持 lowerIsBetter 反转涨跌语义并支持 deltaFormat 自定义", () => {
    const { rerender } = render(
      <KpiChart
        data={{ ...CHANNEL_REVENUE_DATA, title: "网关延迟", value: "142ms", delta: -18 }}
        lowerIsBetter
        deltaFormat={(n) => `${n}ms`}
      />,
    );

    const card = screen.getByRole("region", { name: "网关延迟" });
    const delta = card.querySelector('[data-slot="kpi-chart-delta"]')!;
    expect(delta.textContent).toBe("-18ms");
    expect(delta.getAttribute("data-sentiment")).toBe("positive");

    rerender(
      <KpiChart
        data={{ ...CHANNEL_REVENUE_DATA, title: "网关延迟", value: "178ms", delta: 24 }}
        lowerIsBetter
        deltaFormat={(n) => `+${n}ms`}
      />,
    );
    expect(delta.getAttribute("data-sentiment")).toBe("negative");
  });

  it("支持通过 adapter 转换自有接口结构", () => {
    const payload: LatencyApiPayload = {
      metricTitle: "边缘节点响应耗时",
      currentP95: "128ms",
      deltaMs: -14,
      dates: ["3月7日", "3月8日", "3月9日"],
      regions: [
        { code: "east", name: "华东节点", p95: [140, 132, 124] },
        { code: "north", name: "华北节点", p95: [152, 146, 136] },
      ],
    };

    render(
      <KpiChart
        data={payload}
        lowerIsBetter
        format={(n) => `${Math.round(n)}ms`}
        adapter={(src: LatencyApiPayload): KpiChartData => ({
          title: src.metricTitle,
          value: src.currentP95,
          delta: src.deltaMs,
          labels: src.dates,
          series: src.regions.map((item) => ({
            id: item.code,
            label: item.name,
            values: item.p95,
          })),
          footer: "按接入区统计",
        })}
      />,
    );

    const card = screen.getByRole("region", { name: "边缘节点响应耗时" });
    expect(within(card).getByText("128ms")).toBeTruthy();
    expect(within(card).getByText("-14ms")).toBeTruthy();
    expect(card.querySelectorAll('[data-slot="kpi-chart-line"]').length).toBe(2);
  });

  it("支持空态、加载态与错误态及 onRetry 回调", async () => {
    const user = userEvent.setup();
    let retryCount = 0;

    const { rerender } = render(
      <KpiChart title="渠道营收" labels={{ empty: "当前时间范围暂无渠道营收记录" }} />,
    );
    const card = screen.getByRole("region", { name: "渠道营收" });
    expect(within(card).getByText("当前时间范围暂无渠道营收记录")).toBeTruthy();

    rerender(<KpiChart title="渠道营收" status="loading" />);
    expect(card.getAttribute("aria-busy")).toBe("true");

    rerender(
      <KpiChart
        title="渠道营收"
        status="error"
        error="营收汇总接口超时"
        onRetry={() => {
          retryCount += 1;
        }}
      />,
    );
    expect(within(card).getByRole("alert").textContent).toContain("营收汇总接口超时");
    await user.click(within(card).getByRole("button", { name: "重试" }));
    expect(retryCount).toBe(1);
  });
});
