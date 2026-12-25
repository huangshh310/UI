import { cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import {
  ContextRelay,
  type ContextRelayData,
  type RelayHandoff,
  type RelayInstance,
  type RelayTask,
} from "../../index.js";

afterEach(cleanup);

const INST_1: RelayInstance = {
  id: "inst-1",
  name: "调研实例 #1",
  model: "长上下文模型",
  status: "working",
  activity: "正在解析产品定价页的阶梯方案",
  contextUsed: 96_000,
  contextLimit: 200_000,
  lastNote: "已完成基础定价结构抽取",
};

const mkTask = (
  id: string,
  title: string,
  source: string,
  sourceKind: RelayTask["sourceKind"],
  tokens: number,
  tag: string,
  status: RelayTask["status"] = "queued",
): RelayTask => ({
  id,
  title,
  source,
  sourceKind,
  status,
  assignee: "inst-1",
  tags: [{ label: tag }],
  tokens,
});

const TASKS: readonly RelayTask[] = [
  mkTask("t-1", "梳理产品定价页方案", "pricing.catalog.example", "web", 18_000, "定价", "working"),
  mkTask("t-2", "汇总版本更新日志要点", "changelog.workspace.example", "file", 26_000, "定价"),
  mkTask("t-3", "整理 14 份用户评测汇总", "reviews.portal.example", "reviews", 31_000, "评测"),
  mkTask("t-4", "制作席位单价对比表", "seats-matrix.sheet.example", "table", 22_000, "对比"),
  mkTask("t-5", "撰写汇总简报", "brief-outline.doc.example", "file", 19_000, "简报"),
];

const HANDOFF_NOTE: RelayHandoff = {
  id: "ho-1",
  from: "inst-1",
  to: "inst-2",
  summary: "已完成定价页、更新日志与 14 份用户评测抽取，剩余席位对比表与汇总简报待承接。",
  tokens: 3_100,
};

interface ExternalRelayPayload {
  workers: readonly { uid: string; label: string; engine: string; used: number; max: number }[];
  queue: readonly { code: string; subject: string; owner: string; cost: number }[];
}

describe("ContextRelay", () => {
  it("渲染双泳道初始态：左侧工作实例与 5 项队列，右侧待命空槽与 0 队列", () => {
    const { container } = render(<ContextRelay data={{ instances: [INST_1], tasks: TASKS }} />);
    const lanes = container.querySelectorAll<HTMLElement>('[data-slot="ctxr-lane"]');
    expect(lanes).toHaveLength(2);

    const [leftLane, rightLane] = [lanes[0]!, lanes[1]!];
    expect(within(leftLane).getByText("调研实例 #1")).toBeTruthy();
    expect(within(leftLane).getByText("长上下文模型")).toBeTruthy();
    expect(within(leftLane).getByText("96k / 200k")).toBeTruthy();
    expect(
      leftLane.querySelector('[data-slot="ctxr-meter-fill"]')?.getAttribute("data-level"),
    ).toBe("normal");
    expect(
      (leftLane.querySelector('[data-slot="ctxr-warn-tick"]') as HTMLElement | null)?.style.left,
    ).toBe("80%");
    expect(leftLane.querySelector('[data-slot="ctxr-queue-count"]')?.textContent).toBe("5");
    expect(leftLane.querySelectorAll('[data-slot="ctxr-task-card"]')).toHaveLength(5);

    expect(within(rightLane).getByText("新实例待命 — 上下文满载时自动接力")).toBeTruthy();
    expect(rightLane.querySelector('[data-slot="ctxr-queue-count"]')?.textContent).toBe("0");
    expect(rightLane.querySelectorAll('[data-slot="ctxr-task-card"]')).toHaveLength(0);

    const bridge = container.querySelector('[data-slot="ctxr-bridge"]');
    expect(bridge?.getAttribute("data-active")).toBe("false");
    expect(bridge?.textContent).toContain("交接");
    expect(container.querySelector('[data-slot="ctxr-bridge-beam"]')).toBeNull();
  });

  it("上下文超过 warnAt 阈值时进度条转橙并点亮跨泳道交接连线与流光", () => {
    const warnData: ContextRelayData = {
      instances: [
        {
          ...INST_1,
          status: "handing-off",
          activity: "上下文接近阈值，正在凝练 3.1k 交接摘要",
          contextUsed: 174_000,
        },
      ],
      tasks: TASKS,
    };

    const { container, rerender } = render(<ContextRelay data={warnData} warnAt={0.8} />);
    const fill = container.querySelector('[data-slot="ctxr-meter-fill"]');
    expect(fill?.getAttribute("data-level")).toBe("warn");
    expect(fill?.className).toContain("--ui-palette-orange");
    expect(screen.getByText("→ 交接中")).toBeTruthy();
    expect(screen.getByText("174k / 200k")).toBeTruthy();

    const bridge = container.querySelector('[data-slot="ctxr-bridge"]');
    expect(bridge?.getAttribute("data-active")).toBe("true");
    expect(bridge?.getAttribute("data-pulsing")).toBe("true");
    expect(container.querySelector('[data-slot="ctxr-bridge-beam"]')).toBeTruthy();

    rerender(
      <ContextRelay data={{ instances: [{ ...INST_1, contextUsed: 192_000 }], tasks: TASKS }} />,
    );
    expect(
      container.querySelector('[data-slot="ctxr-meter-fill"]')?.getAttribute("data-level"),
    ).toBe("critical");
  });

  it("接力后实例 #1 退役淡化，实例 #2 队列置顶展示交接摘要并承接剩余任务", () => {
    const relayed: ContextRelayData = {
      instances: [
        {
          ...INST_1,
          status: "retired",
          contextUsed: 174_000,
          lastNote: "已向调研实例 #2 移交 2 项任务",
        },
        {
          id: "inst-2",
          name: "调研实例 #2",
          model: "长上下文模型",
          status: "working",
          activity: "正在生成席位单价对比表",
          contextUsed: 25_000,
          contextLimit: 200_000,
          lastNote: "已载入 3.1k 交接摘要",
        },
      ],
      tasks: [
        { ...TASKS[0]!, status: "done", assignee: "inst-1" },
        { ...TASKS[1]!, status: "done", assignee: "inst-1" },
        { ...TASKS[2]!, status: "done", assignee: "inst-1" },
        { ...TASKS[3]!, status: "working", assignee: "inst-2" },
        { ...TASKS[4]!, status: "queued", assignee: "inst-2" },
      ],
      handoffs: [HANDOFF_NOTE],
    };

    const { container } = render(<ContextRelay data={relayed} surface="classic" />);
    expect(
      container.querySelector('[data-slot="context-relay"]')?.getAttribute("data-surface"),
    ).toBe("classic");

    const inst1Card = container.querySelector<HTMLElement>(
      '[data-slot="ctxr-instance-card"][data-instance-id="inst-1"]',
    )!;
    expect(inst1Card.getAttribute("data-status")).toBe("retired");
    expect(inst1Card.className).toContain("opacity-62");
    expect(within(inst1Card).getByText("✓ 已退役")).toBeTruthy();

    const trays = container.querySelectorAll<HTMLElement>('[data-slot="ctxr-queue-tray"]');
    expect(trays[0]!.querySelector('[data-slot="ctxr-queue-count"]')?.textContent).toBe("3");
    expect(trays[1]!.querySelector('[data-slot="ctxr-queue-count"]')?.textContent).toBe("2");

    const handoffCard = trays[1]!.querySelector<HTMLElement>('[data-slot="ctxr-handoff-card"]')!;
    expect(within(handoffCard).getByText("交接摘要")).toBeTruthy();
    expect(within(handoffCard).getByText("来自 调研实例 #1")).toBeTruthy();
    expect(within(handoffCard).getByText("3.1k")).toBeTruthy();
    expect(within(trays[1]!).getByText("制作席位单价对比表")).toBeTruthy();
    expect(within(trays[1]!).getByText("撰写汇总简报")).toBeTruthy();
    expect(
      container.querySelector('div[role="group"],div[role="status"],div[role="dialog"]'),
    ).toBeNull();
  });

  it("支持 adapter 外部映射与加载态、空态及错误态重试", () => {
    let retryCount = 0;
    const raw: ExternalRelayPayload = {
      workers: [
        {
          uid: "runner-a",
          label: "调研实例 #A",
          engine: "长上下文模型",
          used: 48_000,
          max: 128_000,
        },
      ],
      queue: [{ code: "job-1", subject: "核对季度账单明细", owner: "runner-a", cost: 12_000 }],
    };

    const { rerender } = render(
      <ContextRelay
        data={raw}
        adapter={(src) => ({
          instances: src.workers.map((w) => ({
            id: w.uid,
            name: w.label,
            model: w.engine,
            status: "working",
            contextUsed: w.used,
            contextLimit: w.max,
          })),
          tasks: src.queue.map((q) => ({
            id: q.code,
            title: q.subject,
            assignee: q.owner,
            status: "working",
            tokens: q.cost,
          })),
        })}
      />,
    );

    expect(screen.getByText("调研实例 #A")).toBeTruthy();
    expect(screen.getByText("核对季度账单明细")).toBeTruthy();
    expect(screen.getByText("48k / 128k")).toBeTruthy();

    rerender(<ContextRelay />);
    expect(screen.getByText("暂无上下文接力数据")).toBeTruthy();

    rerender(<ContextRelay status="loading" />);
    expect(screen.getByText("正在加载上下文接力泳道")).toBeTruthy();

    rerender(
      <ContextRelay
        status="error"
        error="实例接力调度连接超时"
        onRetry={() => {
          retryCount += 1;
        }}
      />,
    );
    expect(screen.getByRole("alert").textContent).toContain("实例接力调度连接超时");
    fireEvent.click(screen.getByRole("button", { name: "重试" }));
    expect(retryCount).toBe(1);
  });
});
