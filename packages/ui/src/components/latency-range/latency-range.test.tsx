import { cleanup, render, screen } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { createRef } from "react";
import { afterEach, describe, expect, it } from "vitest";
import { LatencyRange, type LatencyRangeItem } from "../../index.js";

const points: LatencyRangeItem[] = [
  { label: "08", p50: 580, p95: 960 },
  { label: "09", p50: 840, p95: 2400, runs: 0 },
  { label: "10", p50: 730, p95: 2000, runs: 318 },
];

afterEach(cleanup);

describe("LatencyRange", () => {
  it("将两端倒置的分位数排正，忽略无效时段，以最后一个有效时段判断是否超标", async () => {
    const reversed = Object.freeze({ label: "7", p50: 2400, p95: 840, runs: 12 });
    render(
      <LatencyRange
        data={[
          reversed,
          { label: "08", p50: NaN, p95: 200 },
          { label: "09", p50: 100, p95: Infinity },
          { label: "10", p50: -1, p95: 500 },
        ]}
        target={2000}
      />,
    );
    expect(screen.getByText("0.8 – 2.4s")).toBeTruthy();
    expect(screen.getByText("超过目标")).toBeTruthy();
    const chart = screen.getByRole("slider", { name: /1 个时段/ });
    chart.focus();
    await userEvent.keyboard("{End}");
    const tip = screen.getByRole("tooltip");
    expect(chart.getAttribute("aria-describedby")).toBe(tip.id);
    expect(tip.textContent).toMatch(/07:00.*12 次.*p95.*2\.4s.*p50.*840ms/);
    expect(tip.textContent).toContain("超过目标");
  });

  it("单个制表位从最新时段开始，方向键停在边界，Esc 和失焦收起并可继续触发操作", async () => {
    let opened = 0;
    const onAction = () => {
      opened++;
    };
    render(
      <LatencyRange
        data={points}
        target={2000}
        labels={{ action: "查看记录" }}
        onAction={onAction}
      />,
    );
    const chart = screen.getByRole<HTMLInputElement>("slider");
    expect(chart.valueAsNumber).toBe(3);
    expect(chart.getAttribute("aria-valuetext")).toBe("10:00");
    expect(screen.getByText("范围稳定")).toBeTruthy();
    await userEvent.tab();
    expect(document.activeElement).toBe(chart);
    await userEvent.keyboard("{ArrowLeft}");
    expect(screen.getByRole("tooltip").textContent).toContain("10:00");
    await userEvent.keyboard("{ArrowLeft}");
    expect(screen.getByRole("tooltip").textContent).toMatch(/09:00.*0 次/);
    expect(chart.getAttribute("aria-valuetext")).toBe("09:00");
    await userEvent.keyboard("{Home}{ArrowLeft}");
    expect(chart.valueAsNumber).toBe(1);
    expect(screen.getByRole("tooltip").textContent).toContain("08:00");
    expect(screen.getByRole("tooltip").textContent).not.toContain("次");
    await userEvent.keyboard("{Escape}");
    expect(screen.queryByRole("tooltip")).toBeNull();
    expect(chart.hasAttribute("aria-describedby")).toBe(false);
    expect(chart.getAttribute("aria-valuetext")).toBe("10:00");
    await userEvent.keyboard("{End}{ArrowRight}");
    expect(screen.getByRole("tooltip").textContent).toContain("10:00");
    await userEvent.tab();
    expect(document.activeElement).toBe(screen.getByRole("button", { name: "查看记录" }));
    expect(screen.queryByRole("tooltip")).toBeNull();
    await userEvent.keyboard("{Enter}");
    expect(opened).toBe(1);
  });

  it("截断孤立高峰但保留真实读数，实时滚动时保留所选标签，时段移出后关闭提示", async () => {
    const series = Array.from({ length: 12 }, (_, i) => ({
      label: `${i}时`,
      p50: 300,
      p95: i === 1 ? 15000 : 800,
    }));
    const view = render(<LatencyRange data={series} target={1000} />);
    const chart = screen.getByRole<HTMLInputElement>("slider");
    expect(view.container.querySelector('[data-slot="latency-break"]')).toBeTruthy();
    chart.focus();
    await userEvent.keyboard("{Home}{ArrowRight}");
    expect(screen.getByRole("tooltip").textContent).toContain("15.0s");
    view.rerender(<LatencyRange data={series.slice(1)} target={16000} />);
    expect(view.container.querySelector('[data-slot="latency-break"]')).toBeNull();
    expect(screen.getByRole("tooltip").textContent).toContain("1时");
    expect(chart.valueAsNumber).toBe(1);
    view.rerender(<LatencyRange data={series.slice(2)} target={16000} />);
    expect(screen.queryByRole("tooltip")).toBeNull();
  });

  it("自定义单位同时用于摘要、目标和详情，保留零值、原生属性和 ref", async () => {
    const ref = createRef<HTMLDivElement>();
    render(
      <LatencyRange
        ref={ref}
        id="latency-report"
        title="检索延迟"
        data={[{ label: "午间", p50: 0, p95: 560 }]}
        target={600}
        formatValue={(n) => `${n} 毫秒`}
      />,
    );
    expect(ref.current?.id).toBe("latency-report");
    expect(screen.getByText("0 毫秒 – 560 毫秒")).toBeTruthy();
    expect(screen.queryByRole("button")).toBeNull();
    const chart = screen.getByRole("slider", { name: /检索延迟.*600 毫秒/ });
    chart.focus();
    await userEvent.keyboard("{Home}");
    expect(screen.getByRole("tooltip").textContent).toMatch(/午间.*560 毫秒.*0 毫秒/);
  });

  it("无可用数据时显示空态并跳过图表焦点", () => {
    render(<LatencyRange data={[]} target={1000} />);
    expect(screen.getByText("暂无延迟数据")).toBeTruthy();
    expect(screen.queryByRole("slider")).toBeNull();
  });

  it("通过 adapter 把自有接口数据转换为时段读数", () => {
    interface Bucket {
      hour: number;
      median: number;
      tail: number;
    }
    const response: Bucket[] = [
      { hour: 9, median: 300, tail: 640 },
      { hour: 10, median: 320, tail: 1200 },
    ];
    render(
      <LatencyRange
        data={response}
        adapter={(rows: Bucket[]) =>
          rows.map((row) => ({ label: String(row.hour), p50: row.median, p95: row.tail }))
        }
        target={1000}
      />,
    );
    expect(screen.getByText("0.3 – 1.2s")).toBeTruthy();
    expect(screen.getByRole<HTMLInputElement>("slider").getAttribute("aria-valuetext")).toBe(
      "10:00",
    );
  });

  it("加载态保持标题与行动按钮可见，并标记 aria-busy", () => {
    const { container } = render(
      <LatencyRange title="检索延迟" status="loading" target={1000} onAction={() => {}} />,
    );
    const root = container.querySelector('[data-slot="latency-range"]');
    expect(root?.getAttribute("aria-busy")).toBe("true");
    expect(screen.getByRole("heading", { name: "检索延迟" })).toBeTruthy();
    expect(screen.getByRole("button", { name: "打开" })).toBeTruthy();
    expect(screen.getByText("加载中")).toBeTruthy();
  });

  it("错误态展示错误信息并回调重试", async () => {
    let retried = 0;
    render(
      <LatencyRange
        status="error"
        error="指标服务不可用"
        target={1000}
        onRetry={() => {
          retried++;
        }}
      />,
    );
    expect(screen.getByRole("alert").textContent).toContain("指标服务不可用");
    await userEvent.click(screen.getByRole("button", { name: "重试" }));
    expect(retried).toBe(1);
  });

  it("labels 覆盖状态句、次数、图表名称与空态文案", async () => {
    const labels = {
      current: "Now",
      stable: "Stable",
      runs: (n: number) => `${n} runs`,
      chart: (title: string, count: number) => `${title}: ${count} buckets`,
      empty: "No latency yet",
    };
    const view = render(
      <LatencyRange
        title="Latency"
        data={[{ label: "9", p50: 100, p95: 200, runs: 4 }]}
        target={1000}
        labels={labels}
      />,
    );
    expect(screen.getByText("Stable")).toBeTruthy();
    expect(screen.getByText(/Now/)).toBeTruthy();
    const chart = screen.getByRole("slider", { name: "Latency: 1 buckets" });
    chart.focus();
    await userEvent.keyboard("{Home}");
    expect(screen.getByRole("tooltip").textContent).toContain("4 runs");
    view.rerender(<LatencyRange title="Latency" target={1000} labels={labels} />);
    expect(screen.getByText("No latency yet")).toBeTruthy();
  });
});
