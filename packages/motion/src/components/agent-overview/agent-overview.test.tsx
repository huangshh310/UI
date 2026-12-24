import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import {
  AgentOverview,
  type AgentOverviewCardKey,
  type AgentOverviewData,
  type ToolActivitySelection,
} from "../../index.js";

const SAMPLE_DATA: AgentOverviewData = {
  toolCalls: {
    data: {
      tools: [
        { id: "search", name: "网页检索" },
        { id: "code", name: "代码沙箱" },
      ],
      days: [
        { label: "14", counts: { search: 12, code: 8 } },
        { label: "15", counts: { search: 18, code: 10 } },
      ],
    },
  },
  timeSplit: {
    slices: [
      { id: "work", label: "执行任务", ms: 3_600_000 },
      { id: "tools", label: "工具调用", ms: 1_800_000 },
    ],
  },
  tokenBudget: {
    data: {
      limit: 250_000,
      models: [{ id: "main", name: "旗舰推理" }],
      runs: [
        { id: "r1", tokens: 120_000, model: "main" },
        { id: "r2", tokens: 180_000, model: "main" },
      ],
    },
  },
  latencyRange: {
    target: 2500,
    points: [
      { label: "08", p50: 680, p95: 1750, runs: 140 },
      { label: "09", p50: 740, p95: 1920, runs: 210 },
    ],
  },
  runTransit: {
    agent: { id: "migrator", name: "迁移助手" },
    from: { code: "主业务库", label: "prod-east-1" },
    to: { code: "分析数仓", label: "dw-central-1" },
    progress: 0.42,
    eta: 540_000,
    took: 846_000,
    status: "running",
  },
  runWindow: {
    taskLabel: "重建检索索引",
    agent: { id: "indexer", name: "索引器" },
    range: [510, 690],
    window: [540, 600],
    now: 527,
    step: 5,
  },
};

describe("AgentOverview", () => {
  afterEach(() => {
    cleanup();
  });

  it("完整渲染 6 张智能体遥测卡片标题、指标以及进度条和滑块无障碍语义", () => {
    render(<AgentOverview data={SAMPLE_DATA} label="概览测试区域" />);

    expect(screen.getByRole("region", { name: "概览测试区域" })).toBeTruthy();
    expect(screen.getAllByText("工具调用").length).toBeGreaterThanOrEqual(2);
    expect(screen.getByText("本周耗时分布")).toBeTruthy();
    expect(screen.getByText("单次运行 Token")).toBeTruthy();
    expect(screen.getByText("响应耗时")).toBeTruthy();
    expect(screen.getByText("数据迁移任务")).toBeTruthy();
    expect(screen.getByText("下次计划运行")).toBeTruthy();
    expect(screen.getByRole("progressbar")).toBeTruthy();
    expect(screen.getByRole("button", { name: /索引器/ })).toBeTruthy();
  });

  it("点击 6 张卡片右上角打开按钮依次回调对应卡片键名，禁用动作按钮时不渲染", () => {
    const onOpenCard = vi.fn<(card: AgentOverviewCardKey) => void>();
    const { rerender } = render(<AgentOverview data={SAMPLE_DATA} onOpenCard={onOpenCard} />);

    const openButtons = screen.getAllByRole("button", { name: "打开" });
    expect(openButtons.length).toBe(6);
    for (const btn of openButtons) fireEvent.click(btn);

    expect(onOpenCard.mock.calls.map((c) => c[0])).toEqual([
      "toolCalls",
      "timeSplit",
      "tokenBudget",
      "latencyRange",
      "runTransit",
      "runWindow",
    ]);

    rerender(<AgentOverview data={SAMPLE_DATA} showCardActions={false} />);
    expect(screen.queryAllByRole("button", { name: "打开" }).length).toBe(0);
  });

  it("支持透传运行窗口键盘步进调整与工具点阵选中联动", () => {
    const onWindowChange = vi.fn<(val: [number, number]) => void>();
    const onSelectedToolCellChange = vi.fn<(sel: ToolActivitySelection | null) => void>();
    render(
      <AgentOverview
        data={SAMPLE_DATA}
        onWindowChange={onWindowChange}
        onSelectedToolCellChange={onSelectedToolCellChange}
      />,
    );

    const windowBlockBtn = screen.getByRole("button", { name: /索引器/ });
    fireEvent.keyDown(windowBlockBtn, { key: "ArrowRight" });
    expect(onWindowChange).toHaveBeenCalledWith([545, 605]);

    const firstCell = screen.getByRole("button", { name: /网页检索.*14/ });
    fireEvent.click(firstCell);
    expect(onSelectedToolCellChange).toHaveBeenCalledWith({ toolId: "search", dayIndex: 0 });
  });

  it("支持通过 adapter 映射外部接口数据以及错误态重试", () => {
    const onRetry = vi.fn<() => void>();
    const { rerender } = render(
      <AgentOverview
        data={{ agentTitle: "外部遥测聚合", payload: SAMPLE_DATA }}
        adapter={(src) => ({ ...src.payload, title: src.agentTitle })}
      />,
    );
    expect(screen.getByText("外部遥测聚合")).toBeTruthy();

    rerender(
      <AgentOverview data={undefined} status="error" error="遥测聚合服务超时" onRetry={onRetry} />,
    );
    expect(screen.getByText("遥测聚合服务超时")).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: "重新加载" }));
    expect(onRetry).toHaveBeenCalledTimes(1);
  });
});
