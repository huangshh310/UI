import { cleanup, render, screen } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import {
  WorkflowBuilderScreen,
  type WorkflowBuilderData,
  type WorkflowBuilderEdge,
  type WorkflowBuilderNode,
  type WorkflowBuilderStepTrace,
} from "../../index.js";

afterEach(cleanup);

const SAMPLE_BUILDER_DATA: WorkflowBuilderData = {
  title: "客户工单智能分流流水线",
  subtitle: "事件触发 → 字段清洗 → 意图分类 → 自动派单",
  nodes: [
    {
      id: "n-trigger",
      kind: "trigger",
      name: "接收工单事件",
      description: "监听新提交的客户支持单",
      x: 36,
      y: 120,
      estimatedMs: 18,
      params: [{ key: "topic", label: "事件主题", value: "tickets.created" }],
    },
    {
      id: "n-ai",
      kind: "ai",
      name: "意图与优先级判别",
      description: "抽取工单紧急程度与业务线标签",
      x: 312,
      y: 64,
      estimatedMs: 96,
      params: [{ key: "threshold", label: "置信阈值", value: "0.85" }],
    },
    {
      id: "n-action",
      kind: "action",
      name: "推送值班队列",
      description: "将分流结果投递至对应处理组",
      x: 588,
      y: 120,
      estimatedMs: 44,
      params: [{ key: "channel", label: "目标队列", value: "oncall-primary" }],
    },
  ],
  edges: [
    { id: "e-1", sourceId: "n-trigger", targetId: "n-ai", label: "标准载荷" },
    { id: "e-2", sourceId: "n-ai", targetId: "n-action", label: "置信达标" },
  ],
};

describe("WorkflowBuilderScreen", () => {
  it("支持点击面板新增节点、右侧检查器编辑保存与试运行点亮轨迹", async () => {
    const user = userEvent.setup();
    const onAddNode = vi.fn<(node: WorkflowBuilderNode, edge?: WorkflowBuilderEdge) => void>();
    const onUpdateNode = vi.fn<(node: WorkflowBuilderNode) => void>();
    const onRunWorkflow = vi.fn<(traces: readonly WorkflowBuilderStepTrace[]) => void>();

    render(
      <WorkflowBuilderScreen
        data={SAMPLE_BUILDER_DATA}
        stepDelayMs={0}
        onAddNode={onAddNode}
        onUpdateNode={onUpdateNode}
        onRunWorkflow={onRunWorkflow}
      />,
    );

    expect(document.querySelectorAll('[data-slot="workflow-builder-edges"] path').length).toBe(2);

    await user.click(screen.getByRole("button", { name: "添加条件分支节点" }));
    expect(onAddNode).toHaveBeenCalledTimes(1);
    expect(onAddNode).toHaveBeenCalledWith(
      expect.objectContaining({ kind: "condition" }),
      expect.objectContaining({ sourceId: "n-trigger" }),
    );

    await user.click(screen.getByRole("button", { name: /意图与优先级判别/ }));
    const nameInput = screen.getByLabelText("节点名称");
    await user.clear(nameInput);
    await user.type(nameInput, "高优意图分类");
    const thresholdInput = screen.getByLabelText("置信阈值");
    await user.clear(thresholdInput);
    await user.type(thresholdInput, "0.92");
    await user.click(screen.getByRole("button", { name: "保存配置" }));

    expect(onUpdateNode).toHaveBeenCalledWith(
      expect.objectContaining({
        id: "n-ai",
        name: "高优意图分类",
        params: [expect.objectContaining({ key: "threshold", value: "0.92" })],
      }),
    );

    await user.click(screen.getByRole("button", { name: "试运行工作流" }));
    expect(onRunWorkflow).toHaveBeenCalledTimes(1);
    expect(document.querySelectorAll('[data-slot="workflow-trace-step"]').length).toBe(4);
    expect(screen.getAllByText("96 ms").length).toBeGreaterThan(0);
  });

  it("支持 shell='inset' 包装与清除试运行轨迹", async () => {
    const user = userEvent.setup();

    render(
      <WorkflowBuilderScreen
        data={SAMPLE_BUILDER_DATA}
        stepDelayMs={0}
        shell="inset"
        shellData={{
          workspace: { name: "Nova Studio" },
          navItems: [{ id: "flow", label: "流程画布" }],
        }}
      />,
    );

    expect(document.querySelector('[data-slot="app-shell"]')?.getAttribute("data-frame")).toBe(
      "inset",
    );

    await user.click(screen.getByRole("button", { name: "试运行工作流" }));
    expect(document.querySelector('[data-slot="workflow-builder-trace-bar"]')).toBeTruthy();

    await user.click(screen.getByRole("button", { name: "清除轨迹" }));
    expect(document.querySelector('[data-slot="workflow-builder-trace-bar"]')).toBeNull();
  });

  it("支持 adapter、数据状态切换与自定义 labels", async () => {
    const user = userEvent.setup();
    const onRetry = vi.fn<() => void>();

    const { rerender } = render(
      <WorkflowBuilderScreen
        data={{
          name: "外部编排蓝图",
          steps: [{ id: "s1", type: "trigger" as const, title: "定时拉取", ms: 20 }],
        }}
        adapter={(raw: {
          name: string;
          steps: { id: string; type: "trigger"; title: string; ms: number }[];
        }): WorkflowBuilderData => ({
          title: raw.name,
          nodes: raw.steps.map((step) => ({
            id: step.id,
            kind: step.type,
            name: step.title,
            x: 40,
            y: 100,
            estimatedMs: step.ms,
            params: [],
          })),
          edges: [],
        })}
        labels={{ runWorkflow: "开始演练" }}
      />,
    );

    expect(screen.getByText("外部编排蓝图")).toBeTruthy();
    expect(screen.getByRole("button", { name: "开始演练" })).toBeTruthy();

    rerender(
      <WorkflowBuilderScreen
        data={SAMPLE_BUILDER_DATA}
        status="error"
        error="画布蓝图拉取失败"
        onRetry={onRetry}
        labels={{ retry: "重新加载画布" }}
      />,
    );

    expect(screen.getByRole("alert")).toBeTruthy();
    await user.click(screen.getByRole("button", { name: "重新加载画布" }));
    expect(onRetry).toHaveBeenCalledTimes(1);
  });
});
