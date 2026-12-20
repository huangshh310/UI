import type { AiAgentPlanData, AiPlanStep } from "@matt-ui/motion";

export const TRAVEL_PLAN_STEPS: AiPlanStep[] = [
  {
    id: "p1",
    title: "检索 11 月京都天气与红叶实况",
    tool: "weather_search",
    duration: "0.4s",
    status: "completed",
  },
  {
    id: "p2",
    title: "筛选东山区步行可达的小众咖啡馆",
    detail: "优先保留无需长队预约且支持手冲单品的独立烘焙店",
    tool: "places_rank",
    duration: "1.2s",
    status: "running",
  },
  { id: "p3", title: "按步行距离排布三天慢逛动线", tool: "route_plan", status: "pending" },
  { id: "p4", title: "生成可离线查看的行程手账卡片", tool: "export_card", status: "pending" },
];

export const RESEARCH_PLAN_STEPS: AiPlanStep[] = [
  {
    id: "r1",
    title: "采集 14 个主流组件站配色与光影",
    detail: "已归档对比度与圆角梯度基线",
    tool: "browser_inspect",
    duration: "1.4s",
    status: "completed",
  },
  {
    id: "r2",
    title: "建立柔润瓷白与深曜石双主题 OKLCH 令牌",
    detail: "前景与背景对比度全部高于 4.5:1",
    tool: "edit_tokens",
    duration: "0.8s",
    status: "completed",
  },
  {
    id: "r3",
    title: "实机截图核验组件对比度与留白层次",
    detail: "正在校验深浅双主题下的焦点环与边框层级",
    tool: "visual_audit",
    status: "running",
  },
];

export const COMPACT_PLAN_STEPS: AiPlanStep[] = [
  {
    id: "l1",
    title: "汇总周报核心指标与异常波动",
    tool: "metrics_read",
    duration: "0.3s",
    status: "completed",
  },
  {
    id: "l2",
    title: "对比近四周转化漏斗与留存曲线",
    tool: "funnel_diff",
    duration: "0.9s",
    status: "completed",
  },
  {
    id: "l3",
    title: "生成三页高层汇报提纲与图表建议",
    tool: "slides_draft",
    duration: "1.1s",
    status: "running",
  },
  { id: "l4", title: "同步草稿至团队共享空间", tool: "docs_publish", status: "pending" },
];

export function advanceDemoSteps(steps: AiPlanStep[]): AiPlanStep[] {
  const runningIdx = steps.findIndex((s) => s.status === "running");
  if (runningIdx === -1) return steps;
  return steps.map((step, i) => {
    if (i === runningIdx)
      return { ...step, status: "completed", duration: step.duration ?? "0.9s" };
    if (i === runningIdx + 1) return { ...step, status: "running" };
    return step;
  });
}

export interface WorkflowPlanResponse {
  nodes: {
    nodeId: string;
    name: string;
    note?: string;
    toolName?: string;
    durationMs?: number;
    state: "completed" | "running" | "pending";
  }[];
}

export const WORKFLOW_PLAN_API_RESPONSE: WorkflowPlanResponse = {
  nodes: [
    {
      nodeId: "n1",
      name: "Index repository symbols",
      toolName: "code_search",
      durationMs: 420,
      state: "completed",
    },
    {
      nodeId: "n2",
      name: "Run contract compliance suite",
      note: "Checking data props and ARIA labels",
      toolName: "vitest",
      durationMs: 1350,
      state: "running",
    },
    {
      nodeId: "n3",
      name: "Publish release artifacts",
      toolName: "registry_build",
      state: "pending",
    },
  ],
};

export function toAiAgentPlanData(res: WorkflowPlanResponse): AiAgentPlanData {
  return res.nodes.map((node) => ({
    id: node.nodeId,
    title: node.name,
    detail: node.note,
    tool: node.toolName,
    duration: node.durationMs,
    status: node.state,
  }));
}
