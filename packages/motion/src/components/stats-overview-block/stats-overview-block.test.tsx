import { cleanup, render, screen } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { useState } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";
import {
  StatsOverviewBlock,
  type StatsOverviewData,
  type StatsOverviewItem,
  type StatsPeriodOption,
} from "../../index.js";

const PERIODS: StatsPeriodOption[] = [
  { id: "7d", label: "近 7 天", compareLabel: "较上周" },
  { id: "30d", label: "近 30 天", compareLabel: "较上月" },
  { id: "quarter", label: "本季度", compareLabel: "较上季" },
];

const METRICS_30D: StatsOverviewData = {
  compareLabel: "较上期",
  metrics: [
    {
      id: "mrr",
      label: "月度经常性收入",
      value: 186500,
      prefix: "¥",
      delta: "+14.2%",
      tone: "positive",
      direction: "up",
      goalPct: 86,
      goalLabel: "月目标 86%",
      sparkline: [42, 46, 51, 58, 63, 72],
    },
    {
      id: "latency",
      label: "P95 响应耗时",
      value: 15,
      suffix: "ms",
      delta: "-5ms",
      tone: "positive",
      direction: "down",
      goalPct: 97,
      goalLabel: "SLA 达标 97%",
      sparkline: [22, 20, 19, 17, 16, 15],
    },
  ],
};

const METRICS_QUARTER: StatsOverviewData = {
  compareLabel: "较上季",
  metrics: [
    {
      id: "mrr",
      label: "季度经常性收入",
      value: 542800,
      prefix: "¥",
      delta: "+38.6%",
      tone: "positive",
      direction: "up",
      goalPct: 95,
      goalLabel: "季目标 95%",
      sparkline: [120, 180, 260, 390, 542],
    },
  ],
};

afterEach(cleanup);

describe("StatsOverviewBlock", () => {
  it("无数据时进入空态，且标题栏与周期切换保持可见", () => {
    const { container } = render(
      <StatsOverviewBlock title="核心指标" description="实时业务遥测" periods={PERIODS} />,
    );

    const root = container.querySelector('[data-slot="stats-overview-block"]');
    expect(root?.getAttribute("data-status")).toBe("empty");
    expect(screen.getByText("核心指标")).toBeTruthy();
    expect(screen.getByText("暂无指标数据")).toBeTruthy();
    expect(screen.getByRole("group", { name: "统计周期" })).toBeTruthy();
  });

  it("支持加载态与错误态重试，以及自定义 labels 覆盖", async () => {
    const user = userEvent.setup();
    const onRetry = vi.fn<() => void>();

    const { rerender, container } = render(
      <StatsOverviewBlock title="业务指标" status="loading" labels={{ loading: "正在同步指标" }} />,
    );
    expect(
      container.querySelector('[data-slot="stats-overview-block"]')?.getAttribute("aria-busy"),
    ).toBe("true");
    expect(screen.getByText("正在同步指标")).toBeTruthy();

    rerender(
      <StatsOverviewBlock
        title="业务指标"
        status="error"
        error="指标接口响应超时"
        onRetry={onRetry}
        labels={{ retry: "重新加载" }}
      />,
    );
    expect(screen.getByRole("alert")).toBeTruthy();
    expect(screen.getByText("指标接口响应超时")).toBeTruthy();
    await user.click(screen.getByRole("button", { name: "重新加载" }));
    expect(onRetry).toHaveBeenCalledTimes(1);
  });

  it("渲染用户数据、面积微图、受控周期切换与卡片点击回调", async () => {
    const user = userEvent.setup();
    const onMetricSelect = vi.fn<(item: StatsOverviewItem) => void>();

    function ControlledDemo() {
      const [period, setPeriod] = useState("30d");
      return (
        <StatsOverviewBlock
          periods={PERIODS}
          period={period}
          onPeriodChange={setPeriod}
          data={period === "quarter" ? METRICS_QUARTER : METRICS_30D}
          onMetricSelect={onMetricSelect}
        />
      );
    }

    const { container } = render(<ControlledDemo />);
    expect(screen.getByText("月度经常性收入")).toBeTruthy();
    expect(screen.getByText("+14.2%")).toBeTruthy();
    expect(screen.getByText("月目标 86%")).toBeTruthy();
    expect(container.querySelectorAll('svg[viewBox="0 0 120 32"]')).toHaveLength(2);

    await user.click(screen.getByRole("button", { name: /月度经常性收入/ }));
    expect(onMetricSelect).toHaveBeenCalledWith(METRICS_30D.metrics[0]);

    await user.click(screen.getByRole("button", { name: "本季度" }));
    expect(screen.getByText("季度经常性收入")).toBeTruthy();
    expect(screen.getByText("+38.6%")).toBeTruthy();
    expect(screen.getByRole("button", { name: "本季度" }).getAttribute("aria-pressed")).toBe(
      "true",
    );
  });

  it("支持 adapter 转换自有接口结构、formatValue 与 compact/bento 变体", () => {
    interface ApiPayload {
      compare: string;
      rows: { key: string; title: string; count: number; change: string }[];
    }

    const payload: ApiPayload = {
      compare: "较上周",
      rows: [{ key: "orders", title: "成交订单", count: 1280, change: "+9.4%" }],
    };

    const { container } = render(
      <StatsOverviewBlock
        variant="bento"
        columns={2}
        compact
        data={payload}
        adapter={(src) => ({
          compareLabel: src.compare,
          metrics: src.rows.map((row) => ({
            id: row.key,
            label: row.title,
            value: row.count,
            delta: row.change,
            goalPct: 80,
            goalLabel: "目标 80%",
          })),
        })}
        formatValue={(v) => `${v} 单`}
      />,
    );

    const root = container.querySelector('[data-slot="stats-overview-block"]');
    expect(root?.getAttribute("data-variant")).toBe("bento");
    expect(screen.getByText("成交订单")).toBeTruthy();
    expect(screen.getByText("1280 单")).toBeTruthy();
    expect(screen.queryByText("目标 80%")).toBeNull();
  });
});
