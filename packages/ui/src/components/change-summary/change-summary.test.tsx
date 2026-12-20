/**
 * ChangeSummary 单元测试：用户数据渲染、adapter 转换、数据状态、事件载荷、labels 与格式化覆盖。
 */
import { cleanup, render, screen } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import { ChangeSummary } from "../../index.js";
import type { ChangeSummaryItem } from "../../index.js";

afterEach(cleanup);

const baselines = () => document.querySelectorAll('[data-slot="change-summary-baseline"]');

const METRICS: ChangeSummaryItem[] = [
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
    render(<ChangeSummary title="本周运行变化" period="近 7 天" data={METRICS} />);

    expect(screen.getByRole("article", { name: "本周运行变化" })).toBeTruthy();
    expect(screen.getByText("近 7 天")).toBeTruthy();
    expect(screen.getByText("+5.8%")).toBeTruthy();
    expect(screen.getByText("−17.9%")).toBeTruthy();
    expect(screen.getByText("+14.3%")).toBeTruthy();
    expect(document.querySelectorAll('[data-slot="change-summary-sparkline"]')).toHaveLength(1);
    expect(document.querySelectorAll('[data-slot="change-summary-metric"]')).toHaveLength(3);
  });

  it("按好坏语义而非方向着色：上升是坏事的指标标记为 negative", () => {
    render(<ChangeSummary data={METRICS} />);

    const deltas = Array.from(document.querySelectorAll('[data-slot="change-summary-delta"]'));
    const tickets = deltas.find((el) => el.textContent === "+14.3%");
    expect(tickets?.getAttribute("data-intent")).toBe("negative");
    const latency = deltas.find((el) => el.textContent === "−17.9%");
    expect(latency?.getAttribute("data-intent")).toBe("positive");
  });

  it("提供 previousValue 时渲染基期值，labels 与 formatValue 可覆盖", () => {
    const { rerender } = render(<ChangeSummary data={METRICS} />);
    expect(baselines()).toHaveLength(3);
    expect(baselines()[0]?.textContent).toContain("上期为");

    rerender(
      <ChangeSummary
        data={METRICS}
        formatValue={(value) => `#${value}`}
        labels={{ title: "Since last visit", baseline: (value) => `Was ${value}` }}
      />,
    );
    expect(screen.getByRole("heading", { name: "Since last visit" })).toBeTruthy();
    expect(baselines()[0]?.textContent).toBe("Was #17200");
    expect(baselines()[1]?.textContent).toBe("Was #585ms");
  });

  it("显式 change/direction/intent 优先于自动推导", () => {
    render(
      <ChangeSummary
        data={[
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

  it("adapter 把自有接口结构转换为指标行", () => {
    const response = { rows: [{ key: "mau", name: "月活", now: 120, before: 100 }] };
    render(
      <ChangeSummary
        data={response}
        adapter={(res) =>
          res.rows.map((row) => ({
            id: row.key,
            label: row.name,
            value: row.now,
            previousValue: row.before,
            goodWhen: "up" as const,
          }))
        }
      />,
    );

    expect(screen.getByText("月活")).toBeTruthy();
    expect(screen.getByText("+20%")).toBeTruthy();
  });

  it("空、加载、错误态保持标题可见，错误态可重试", async () => {
    const user = userEvent.setup();
    const onRetry = vi.fn<() => void>();
    const { rerender } = render(<ChangeSummary title="变化" data={[]} />);
    expect(screen.getByText("暂无指标变化")).toBeTruthy();

    rerender(<ChangeSummary title="变化" status="loading" labels={{ loading: "读取中" }} />);
    expect(screen.getByText("读取中")).toBeTruthy();
    expect(screen.getByRole("heading", { name: "变化" })).toBeTruthy();

    rerender(<ChangeSummary title="变化" status="error" error="服务不可用" onRetry={onRetry} />);
    expect(screen.getByRole("alert").textContent).toContain("服务不可用");
    await user.click(screen.getByRole("button", { name: "重试" }));
    expect(onRetry).toHaveBeenCalledTimes(1);
  });

  it("提供 onMetricSelect 时整行按钮可聚焦并回传指标", async () => {
    const user = userEvent.setup();
    const onMetricSelect = vi.fn<(item: ChangeSummaryItem) => void>();

    render(<ChangeSummary data={METRICS} onMetricSelect={onMetricSelect} />);
    await user.click(screen.getByRole("button", { name: /活跃会话/ }));

    expect(onMetricSelect).toHaveBeenCalledTimes(1);
    expect(onMetricSelect.mock.calls[0]?.[0].id).toBe("sessions");
  });
});
