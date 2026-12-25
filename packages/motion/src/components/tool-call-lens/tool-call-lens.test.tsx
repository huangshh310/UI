import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import {
  ToolCallLens,
  type ToolCallLensData,
  type ToolCallLensEvent,
  type ToolCallLensRange,
} from "../../index.js";

afterEach(cleanup);

const DOMAIN_START = Date.UTC(2026, 11, 17, 0, 0);
const DOMAIN_END = Date.UTC(2026, 11, 24, 0, 0);
const INTRO_START = Date.UTC(2026, 11, 18, 3, 0);
const INTRO_END = Date.UTC(2026, 11, 18, 18, 0);

const INCIDENT_NOTE = "消息网关自 03:12 触发限流 — 累计重试 41 次，退避延迟峰值达 2.4s";

const SAMPLE_EVENTS: readonly ToolCallLensEvent[] = [
  { id: "in-01", at: Date.UTC(2026, 11, 18, 4, 0), latencyMs: 110, outcome: "ok" },
  { id: "in-02", at: Date.UTC(2026, 11, 18, 5, 0), latencyMs: 150, outcome: "ok" },
  { id: "in-03", at: Date.UTC(2026, 11, 18, 6, 30), latencyMs: 200, outcome: "ok" },
  { id: "in-04", at: Date.UTC(2026, 11, 18, 8, 0), latencyMs: 240, outcome: "ok" },
  { id: "in-05", at: Date.UTC(2026, 11, 18, 9, 30), latencyMs: 260, outcome: "ok" },
  { id: "in-06", at: Date.UTC(2026, 11, 18, 11, 0), latencyMs: 320, outcome: "ok" },
  { id: "in-07", at: Date.UTC(2026, 11, 18, 12, 0), latencyMs: 540, outcome: "slow" },
  { id: "in-08", at: Date.UTC(2026, 11, 18, 13, 30), latencyMs: 620, outcome: "slow" },
  { id: "in-09", at: Date.UTC(2026, 11, 18, 15, 0), latencyMs: 740, outcome: "slow" },
  { id: "in-10", at: Date.UTC(2026, 11, 18, 16, 0), latencyMs: 960, outcome: "error" },
  { id: "out-01", at: Date.UTC(2026, 11, 19, 10, 0), latencyMs: 80, outcome: "ok" },
  { id: "out-02", at: Date.UTC(2026, 11, 19, 16, 0), latencyMs: 100, outcome: "ok" },
  { id: "out-03", at: Date.UTC(2026, 11, 20, 8, 0), latencyMs: 120, outcome: "ok" },
  { id: "out-04", at: Date.UTC(2026, 11, 21, 12, 0), latencyMs: 140, outcome: "ok" },
  { id: "out-05", at: Date.UTC(2026, 11, 22, 12, 0), latencyMs: 160, outcome: "ok" },
  { id: "out-06", at: Date.UTC(2026, 11, 23, 12, 0), latencyMs: 180, outcome: "ok" },
];

const SAMPLE_DATA: ToolCallLensData = {
  title: "工具调用透视",
  subtitle: "客户支持智能体",
  domain: { start: DOMAIN_START, end: DOMAIN_END },
  intro: { start: INTRO_START, end: INTRO_END },
  notes: [{ id: "n-1", start: INTRO_START, end: INTRO_END, text: INCIDENT_NOTE }],
  events: SAMPLE_EVENTS,
};

interface ExternalTracePayload {
  agentName: string;
  records: readonly {
    traceId: string;
    ts: number;
    durationMs: number;
    status: "ok" | "slow" | "error" | "denied";
  }[];
}

const slotText = (root: HTMLElement, slot: string) =>
  root.querySelector(`[data-slot="${slot}"]`)?.textContent ?? "";

const outcomeChip = (root: HTMLElement, outcome: string) =>
  root.querySelector(
    `[data-slot="tln-outcome-chip"][data-outcome="${outcome}"]`,
  ) as HTMLButtonElement;

describe("ToolCallLens", () => {
  it("默认开启 intro 时间窗后渲染 p95 指标、变慢徽章、蓝色时间窗胶囊、事故解读、结果计数与三格统计卡片", () => {
    const { container } = render(<ToolCallLens data={SAMPLE_DATA} />);

    expect(screen.getByText("工具调用透视")).toBeTruthy();
    expect(screen.getByText("客户支持智能体")).toBeTruthy();
    expect(slotText(container, "tln-p95")).toBe("960ms");

    const badge = container.querySelector('[data-slot="tln-trend-badge"]');
    expect(badge?.getAttribute("data-trend")).toBe("slower");
    expect(badge?.textContent).toBe("↗ 慢 433%");

    expect(slotText(container, "tln-subline")).toBe("p95 · 周五 03:00 至 周五 18:00");
    expect(slotText(container, "tln-window-pill")).toContain("周五 03:00 至 周五 18:00");
    expect(slotText(container, "tln-explanation")).toBe(INCIDENT_NOTE);

    expect(container.querySelectorAll('[data-slot="tln-outcome-chip"]')).toHaveLength(3);
    expect(outcomeChip(container, "ok").textContent).toContain("正常6");
    expect(outcomeChip(container, "slow").textContent).toContain("偏慢3");
    expect(outcomeChip(container, "error").textContent).toContain("异常1");

    expect(slotText(container, "tln-stat-calls")).toBe("10");
    expect(slotText(container, "tln-stat-p50")).toBe("260");
    expect(slotText(container, "tln-stat-errors")).toBe("1");
    expect(slotText(container, "tln-stat-error-rate")).toBe("10%");
  });

  it("点击蓝色胶囊清除按钮后恢复整周期统计与默认引导文案", () => {
    const { container } = render(<ToolCallLens data={SAMPLE_DATA} />);

    fireEvent.click(screen.getByRole("button", { name: "清除时间窗" }));

    expect(container.querySelector('[data-slot="tln-window-pill"]')).toBeNull();
    expect(container.querySelector('[data-slot="tln-trend-badge"]')).toBeNull();
    expect(slotText(container, "tln-subline")).toBe("p95 · 近 7 天全部时段");
    expect(slotText(container, "tln-explanation")).toBe(
      "拖拽图上任意时段即可透视延迟分布与异常原因",
    );
    expect(slotText(container, "tln-stat-calls")).toBe("16");
    expect(slotText(container, "tln-stat-p50")).toBe("180");
    expect(slotText(container, "tln-stat-errors")).toBe("1");
    expect(slotText(container, "tln-stat-error-rate")).toBe("6.3%");
  });

  it("点击异常与偏慢结果筛选胶囊进行隔离重算，再次点击恢复全部结果", () => {
    const { container } = render(<ToolCallLens data={SAMPLE_DATA} />);

    const errorChip = outcomeChip(container, "error");
    const slowChip = outcomeChip(container, "slow");

    fireEvent.click(errorChip);
    expect(errorChip.getAttribute("aria-pressed")).toBe("true");
    expect(slotText(container, "tln-stat-calls")).toBe("1");
    expect(slotText(container, "tln-stat-p50")).toBe("960");
    expect(slotText(container, "tln-stat-errors")).toBe("1");
    expect(slotText(container, "tln-stat-error-rate")).toBe("100%");

    fireEvent.click(slowChip);
    expect(slowChip.getAttribute("aria-pressed")).toBe("true");
    expect(errorChip.getAttribute("aria-pressed")).toBe("false");
    expect(slotText(container, "tln-p95")).toBe("740ms");
    expect(slotText(container, "tln-stat-calls")).toBe("3");
    expect(slotText(container, "tln-stat-p50")).toBe("620");
    expect(slotText(container, "tln-stat-errors")).toBe("0");

    fireEvent.click(slowChip);
    expect(slowChip.getAttribute("aria-pressed")).toBe("false");
    expect(slotText(container, "tln-stat-calls")).toBe("10");
    expect(slotText(container, "tln-stat-p50")).toBe("260");
  });

  it("切换 24h、7d 与 30d 周期触发 onRangeChange 并更新激活态", () => {
    const seen: ToolCallLensRange[] = [];
    const { container } = render(
      <ToolCallLens
        data={SAMPLE_DATA}
        onRangeChange={(next) => {
          seen.push(next);
        }}
      />,
    );

    const btn24h = screen.getByRole("button", { name: "24h" });
    const btn7d = screen.getByRole("button", { name: "7d" });
    const btn30d = screen.getByRole("button", { name: "30d" });

    expect(btn7d.getAttribute("aria-pressed")).toBe("true");

    fireEvent.click(btn24h);
    expect(btn24h.getAttribute("aria-pressed")).toBe("true");
    expect(
      container.querySelector('[data-slot="tool-call-lens"]')?.getAttribute("data-range"),
    ).toBe("24h");

    fireEvent.click(btn30d);
    expect(btn30d.getAttribute("aria-pressed")).toBe("true");
    expect(seen).toEqual(["24h", "30d"]);
  });

  it("支持原生起点与终点滑块调节时间窗并按 Escape 清除框选", () => {
    const { container } = render(<ToolCallLens data={SAMPLE_DATA} />);

    const startSlider = screen.getByRole("slider", { name: "时间窗起点" });
    const endSlider = screen.getByRole("slider", { name: "时间窗终点" });
    expect(startSlider.tagName).toBe("INPUT");
    expect(endSlider.tagName).toBe("INPUT");

    fireEvent.change(endSlider, { target: { value: "900" } });
    fireEvent.change(startSlider, { target: { value: "500" } });

    expect(container.querySelector('[data-slot="tln-window-pill"]')).not.toBeNull();
    expect(container.querySelector('[data-slot="tln-stat-calls"]')?.textContent).toBe("2");
    expect(container.querySelector('[data-slot="tln-explanation"]')?.textContent).toBe(
      "该时段工具调用表现平稳，未检测到异常延迟尖峰",
    );

    fireEvent.keyDown(startSlider, { key: "Escape" });
    expect(container.querySelector('[data-slot="tln-window-pill"]')).toBeNull();
  });

  it("支持 adapter、denied 拒绝态、explain 回调、classic 表面及加载/空态/错误态重试", () => {
    let retries = 0;
    const external: ExternalTracePayload = {
      agentName: "工单路由智能体",
      records: [
        { traceId: "t-1", ts: Date.UTC(2026, 11, 18, 4, 0), durationMs: 120, status: "ok" },
        { traceId: "t-2", ts: Date.UTC(2026, 11, 18, 6, 0), durationMs: 65, status: "denied" },
      ],
    };

    const { container, rerender } = render(
      <ToolCallLens
        id="lens-demo"
        surface="classic"
        data={external}
        adapter={(src) => ({
          title: "工具调用审计",
          subtitle: src.agentName,
          domain: { start: DOMAIN_START, end: DOMAIN_END },
          intro: { start: INTRO_START, end: INTRO_END },
          events: src.records.map((r) => ({
            id: r.traceId,
            at: r.ts,
            latencyMs: r.durationMs,
            outcome: r.status,
          })),
        })}
        explain={(summary) => `自定义摘要：共 ${summary.count} 次调用`}
      />,
    );

    const root = container.querySelector('[data-slot="tool-call-lens"]');
    expect(root?.getAttribute("id")).toBe("lens-demo");
    expect(root?.getAttribute("data-surface")).toBe("classic");
    expect(screen.getByText("工单路由智能体")).toBeTruthy();
    expect(
      container.querySelector('[data-slot="tln-outcome-chip"][data-outcome="denied"]'),
    ).not.toBeNull();
    expect(container.querySelector('[data-slot="tln-explanation"]')?.textContent).toBe(
      "自定义摘要：共 2 次调用",
    );

    rerender(<ToolCallLens />);
    expect(screen.getByText("暂无工具调用记录")).toBeTruthy();

    rerender(<ToolCallLens status="loading" />);
    expect(screen.getByText("正在加载工具调用透视")).toBeTruthy();

    rerender(
      <ToolCallLens
        status="error"
        error="延迟指标拉取失败"
        onRetry={() => {
          retries += 1;
        }}
      />,
    );
    expect(screen.getByRole("alert").textContent).toContain("延迟指标拉取失败");
    fireEvent.click(screen.getByRole("button", { name: "重试" }));
    expect(retries).toBe(1);
  });
});
