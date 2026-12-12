import { cleanup, render, screen } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import { ChangeSummary } from "../../index.js";
import type { ChangeSummaryMetric } from "../../index.js";

afterEach(cleanup);

const METRICS: ChangeSummaryMetric[] = [
  {
    id: "sessions",
    label: "活跃会话",
    value: 18200,
    previousValue: 17200,
    goodWhen: "up",
    detail: "较上周",
    sparkline: [4, 6, 5, 9, 8, 12, 11, 15],
  },
  {
    id: "latency",
    label: "平均首字延迟",
    value: 480,
    previousValue: 585,
    unit: "ms",
    goodWhen: "down",
  },
  {
    id: "tickets",
    label: "工单量",
    value: 312,
    previousValue: 273,
    goodWhen: "down",
  },
];

describe("ChangeSummary", () => {
  it("渲染标题、周期、指标值与自动推导的趋势百分比", () => {
    render(<ChangeSummary title="本周运行变化" period="近 7 天" metrics={METRICS} />);

    expect(screen.getByRole("region", { name: /本周运行变化/ })).toBeTruthy();
    expect(screen.getByText("近 7 天")).toBeTruthy();
    expect(screen.getByText("+5.8%")).toBeTruthy();
    expect(screen.getByText("−17.9%")).toBeTruthy();
    expect(screen.getByText("+14.3%")).toBeTruthy();
    expect(document.querySelectorAll('[data-slot="change-summary-sparkline"]')).toHaveLength(1);
    expect(document.querySelectorAll('[data-slot="change-summary-metric"]')).toHaveLength(3);
  });

  it("按好坏语义而非方向着色：上升是坏事的指标染红", () => {
    render(<ChangeSummary metrics={METRICS} />);

    const deltas = document.querySelectorAll('[data-slot="change-summary-delta"]');
    const tickets = Array.from(deltas).find((el) => el.textContent === "+14.3%");
    expect(tickets?.className).toContain("text-rose-700");
    const latency = Array.from(deltas).find((el) => el.textContent === "−17.9%");
    expect(latency?.className).toContain("text-emerald-700");
  });

  it("提供 previousValue 时渲染基期值供 hover 浮现", () => {
    render(<ChangeSummary metrics={METRICS} />);

    const baselines = document.querySelectorAll('[data-slot="change-summary-baseline"]');
    expect(baselines.length).toBe(3);
    expect(baselines[0]?.textContent).toContain("上期为 17,200");
  });

  it("显式 change/direction/intent 优先于自动推导", () => {
    render(
      <ChangeSummary
        metrics={[
          {
            id: "x",
            label: "持平项",
            value: "72.8%",
            change: "持平",
            direction: "flat",
            intent: "neutral",
          },
        ]}
      />,
    );

    expect(screen.getByText("持平")).toBeTruthy();
    expect(screen.getByText("72.8%")).toBeTruthy();
  });

  it("提供 onMetricSelect 时整行按钮可聚焦并回传指标", async () => {
    const user = userEvent.setup();
    const onMetricSelect = vi.fn<(metric: ChangeSummaryMetric) => void>();

    render(<ChangeSummary metrics={METRICS} onMetricSelect={onMetricSelect} />);
    await user.click(screen.getByRole("button", { name: /活跃会话/ }));

    expect(onMetricSelect).toHaveBeenCalledTimes(1);
    expect(onMetricSelect.mock.calls[0]?.[0].id).toBe("sessions");
  });
});
