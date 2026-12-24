import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { WorkflowMonitor, type WorkflowMonitorData } from "../../index.js";

afterEach(cleanup);

const BASE_TS = Date.UTC(2026, 11, 24, 9, 41, 0);

const MONITOR_DATA: WorkflowMonitorData = {
  title: "新租户引导配置",
  from: BASE_TS,
  to: BASE_TS + 13_000,
  now: BASE_TS + 7_000,
  agent: {
    name: "配置引导助手",
    model: "Opus 5.5",
    url: "app.lumen.ai/setup",
    control: "working",
    cursor: { x: 48, y: 76 },
    page: {
      heading: "助手已准备就绪",
      subtitle: "以下为自动生成的初始配置，后续可随时调整。",
      fields: [{ label: "助手名称", value: "星澜智能助手" }],
      primaryCta: "打开控制台",
    },
  },
  runs: [
    {
      id: "r-company",
      title: "企业信息",
      path: "setup/company",
      status: "done",
      start: BASE_TS,
      end: BASE_TS + 5_000,
      phases: [
        {
          id: "p1",
          kind: "open",
          label: "打开",
          detail: "app.lumen.ai/setup",
          start: BASE_TS,
          end: BASE_TS,
        },
        {
          id: "p2",
          kind: "agent",
          label: "智能体",
          detail: "自动填写表单",
          start: BASE_TS,
          end: BASE_TS + 5_000,
        },
        {
          id: "p3",
          kind: "click",
          label: "点击",
          detail: "企业名称输入框",
          start: BASE_TS + 1_200,
          end: BASE_TS + 1_200,
        },
        {
          id: "p4",
          kind: "type",
          label: "输入",
          detail: "星澜科技",
          start: BASE_TS + 2_400,
          end: BASE_TS + 3_400,
        },
      ],
    },
    {
      id: "r-ready",
      title: "完成就绪",
      path: "setup/done",
      status: "working",
      start: BASE_TS + 6_200,
      end: BASE_TS + 7_200,
      phases: [
        {
          id: "p5",
          kind: "open",
          label: "打开",
          detail: "setup/done",
          start: BASE_TS + 6_200,
          end: BASE_TS + 6_200,
        },
      ],
    },
  ],
};

describe("WorkflowMonitor", () => {
  it("渲染浏览器舞台、页面时间轴与动态图例", () => {
    const { container } = render(<WorkflowMonitor data={MONITOR_DATA} />);

    expect(screen.getAllByText("配置引导助手").length).toBeGreaterThanOrEqual(2);
    expect(screen.getByText("app.lumen.ai/setup")).toBeTruthy();
    expect(screen.getByText("助手已准备就绪")).toBeTruthy();
    expect(container.querySelector('[data-wm-state="working"]')).toBeTruthy();
    expect(container.querySelector('[data-legend-kind="open"]')).toBeTruthy();
    expect(container.querySelector('[data-legend-kind="you"]')).toBeNull();
  });

  it("点击接管控制切换状态胶囊、停靠光标、显示需你处理并追加人工接管图例", () => {
    const states: string[] = [];
    const { container } = render(
      <WorkflowMonitor data={MONITOR_DATA} onControlChange={(next) => states.push(next)} />,
    );

    fireEvent.click(container.querySelector("[data-wm-takeover]") as HTMLElement);
    expect(container.querySelector('[data-wm-state="you"]')).toBeTruthy();
    expect(container.querySelector("[data-wm-cursor]")?.getAttribute("data-parked")).toBe("true");
    expect(container.querySelector("[data-wm-needs-you]")).toBeTruthy();
    expect(container.querySelector('[data-legend-kind="you"]')).toBeTruthy();

    fireEvent.click(container.querySelector("[data-wm-takeover]") as HTMLElement);
    expect(container.querySelector('[data-wm-state="working"]')).toBeTruthy();
    expect(states).toEqual(["you", "working"]);
  });

  it("点击页面轨道按钮打开相位明细浮层并支持 Escape 关闭", () => {
    const opened: string[] = [];
    const { container } = render(
      <WorkflowMonitor data={MONITOR_DATA} onOpen={(id) => opened.push(id)} />,
    );

    const runBtn = screen.getByRole("button", { name: /企业信息 setup\/company/ });
    fireEvent.click(runBtn);
    expect(container.querySelector('[data-wm-popover="r-company"]')).toBeTruthy();
    expect(screen.getByText("星澜科技")).toBeTruthy();

    fireEvent.keyDown(runBtn, { key: "Escape" });
    expect(container.querySelector('[data-wm-popover="r-company"]')).toBeNull();
    expect(opened).toEqual(["r-company"]);
  });

  it("支持 adapter 外部数据转换与错误重试", () => {
    let retries = 0;
    const { rerender } = render(
      <WorkflowMonitor data={{ flow: MONITOR_DATA }} adapter={(raw) => raw.flow} />,
    );
    expect(screen.getAllByText("配置引导助手").length).toBeGreaterThanOrEqual(2);

    rerender(
      <WorkflowMonitor
        data={{ flow: MONITOR_DATA }}
        adapter={(raw) => raw.flow}
        status="error"
        onRetry={() => {
          retries += 1;
        }}
      />,
    );
    fireEvent.click(screen.getByRole("button", { name: "重试" }));
    expect(retries).toBe(1);
  });

  it("开启 live 后随内部时钟切换浏览器帧并推进时间轴，接管后自动暂停", () => {
    vi.useFakeTimers();
    try {
      const liveData: WorkflowMonitorData = {
        ...MONITOR_DATA,
        frames: [
          {
            at: BASE_TS,
            url: "app.lumen.ai/setup/company",
            cursor: { x: 32, y: 46 },
            page: { heading: "配置企业信息", primaryCta: "继续" },
          },
          {
            at: BASE_TS + 4_000,
            url: "app.lumen.ai/setup/done",
            cursor: { x: 46, y: 78, clicking: true },
            page: { heading: "助手已准备就绪", primaryCta: "打开控制台" },
          },
        ],
      };
      const { container } = render(<WorkflowMonitor data={liveData} live loop={false} />);
      expect(screen.getByText("配置企业信息")).toBeTruthy();

      act(() => {
        vi.advanceTimersByTime(2_200);
      });
      expect(screen.getByText("助手已准备就绪")).toBeTruthy();

      const nowBeforePause = container.querySelector("[data-wm-now-chip]")?.textContent;
      fireEvent.click(container.querySelector("[data-wm-takeover]") as HTMLElement);
      act(() => {
        vi.advanceTimersByTime(1_500);
      });
      expect(container.querySelector("[data-wm-now-chip]")?.textContent).toBe(nowBeforePause);
    } finally {
      vi.useRealTimers();
    }
  });
});
