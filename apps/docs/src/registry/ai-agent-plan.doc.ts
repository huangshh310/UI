import type { ComponentDoc } from "./registry.types";

export const AI_AGENT_PLAN_DOC: ComponentDoc = {
  slug: "ai-agent-plan",
  name: "AI Agent Plan",
  description:
    "自主智能体多步任务规划与执行进度追踪器。数据由使用者提供并可经 adapter 从自有接口转换，支持卡片/时间轴/紧凑三种布局、受控步骤选中、步进回调与加载 / 空 / 错误状态。",
  category: "ai",
  registryName: "ai-agent-plan",
  createdAt: "2026-11-23",
  usage: `import { AiAgentPlan, type AiAgentPlanData } from "@/components/ui/ai-agent-plan";

interface PlanResponse {
  nodes: { id: string; title: string; tool?: string; ms?: number; state: "completed" | "running" | "pending" }[];
}

const toPlanData = (res: PlanResponse): AiAgentPlanData =>
  res.nodes.map((node) => ({
    id: node.id,
    title: node.title,
    tool: node.tool,
    duration: node.ms,
    status: node.state,
  }));

export function PlanCard({ response, isLoading, error, refetch, advance }: {
  response?: PlanResponse;
  isLoading: boolean;
  error?: string;
  refetch: () => void;
  advance: () => void;
}) {
  return (
    <AiAgentPlan
      title="执行计划"
      subtitle="Autonomous Runner"
      data={response}
      adapter={toPlanData}
      status={isLoading ? "loading" : error ? "error" : undefined}
      error={error}
      onRetry={refetch}
      onRefresh={refetch}
      onStepAdvance={advance}
    />
  );
}`,
  specimens: [
    {
      slug: "basic",
      name: "多步智能体执行路线与步进控制",
      description:
        "实时展示已完成、执行中与待执行步骤及对应工具标签，点击推进下一步由外部驱动进度跃迁。",
      file: "ai-agent-plan/basic.tsx",
    },
    {
      slug: "research",
      name: "时间轴轨道形态（timeline）",
      description: '使用 variant="timeline" 与步骤说明，呈现长周期 Agent 调研管线的连贯执行轨迹。',
      file: "ai-agent-plan/research.tsx",
      directory: false,
    },
    {
      slug: "compact",
      name: "紧凑内嵌筹备卡片（compact）",
      description: "适合嵌入对话流或边栏的精炼多步筹备面板，直观展示已完成、进行中与待办阶段。",
      file: "ai-agent-plan/compact.tsx",
      directory: false,
    },
    {
      slug: "states",
      name: "数据状态 · 加载、空、错误与成功",
      description: "status 驱动加载骨架、空态与带重试的错误态，标题栏与刷新按钮保持可见。",
      file: "ai-agent-plan/states.tsx",
      directory: false,
    },
    {
      slug: "adapter",
      name: "Adapter · 接入自有接口结构",
      description:
        "通过 adapter 将后端节点列表转换为 AiAgentPlanData，并覆盖 formatValue 与 labels。",
      file: "ai-agent-plan/adapter.tsx",
      directory: false,
    },
  ],
  api: [
    {
      name: "data",
      type: "AiAgentPlanData | TSource",
      defaultValue: "—",
      description: "步骤列表数据；缺省或为空数组时进入空态。",
    },
    {
      name: "adapter",
      type: "(source: TSource) => AiAgentPlanData",
      defaultValue: "—",
      description: "将自有接口结构转换为 AiAgentPlanData。",
    },
    {
      name: "status",
      type: '"loading" | "empty" | "error" | "success"',
      defaultValue: "按 data 推导",
      description: "数据状态；省略时按 data 是否为空自动推导。",
    },
    {
      name: "error",
      type: "ReactNode",
      defaultValue: "—",
      description: "错误态展示的错误信息。",
    },
    {
      name: "loadingState",
      type: "ReactNode",
      defaultValue: "骨架",
      description: "替换默认加载态。",
    },
    {
      name: "emptyState",
      type: "ReactNode",
      defaultValue: "空态视图",
      description: "替换默认空态。",
    },
    {
      name: "errorState",
      type: "ReactNode",
      defaultValue: "错误提示",
      description: "替换默认错误态。",
    },
    {
      name: "title",
      type: "ReactNode",
      defaultValue: '"智能体执行计划"',
      description: "任务规划卡片标题。",
    },
    {
      name: "subtitle",
      type: "ReactNode",
      defaultValue: "—",
      description: "模型或运行环境副标题。",
    },
    {
      name: "variant",
      type: '"card" | "timeline" | "compact"',
      defaultValue: '"card"',
      description: "卡片、时间轴轨道或紧凑面板布局。",
    },
    {
      name: "selectedStepId",
      type: "string",
      defaultValue: "—",
      description: "受控的当前选中步骤 ID。",
    },
    {
      name: "defaultSelectedStepId",
      type: "string",
      defaultValue: "—",
      description: "非受控初始选中步骤 ID。",
    },
    {
      name: "formatValue",
      type: "(ms: number) => string",
      defaultValue: "ms/s 格式化",
      description: "覆盖数值型步骤耗时格式化。",
    },
    {
      name: "labels",
      type: "Partial<AiAgentPlanLabels>",
      defaultValue: "中文默认文案",
      description: "覆盖进度文案、页脚提示、按钮文字与数据状态提示。",
    },
    {
      name: "onRetry",
      type: "() => void",
      defaultValue: "—",
      description: "提供时错误态渲染重试按钮。",
    },
    {
      name: "onRefresh",
      type: "() => void",
      defaultValue: "—",
      description: "提供时标题栏渲染刷新按钮，加载态自动禁用。",
    },
    {
      name: "onSelectedStepIdChange",
      type: "(id: string) => void",
      defaultValue: "—",
      description: "选中步骤变更时触发。",
    },
    {
      name: "onStepSelect",
      type: "(step: AiPlanStep) => void",
      defaultValue: "—",
      description: "点击步骤行时回调对应步骤对象。",
    },
    {
      name: "onStepAdvance",
      type: "(completedCount: number, totalCount: number) => void",
      defaultValue: "—",
      description: "推进步骤回调；未提供时不渲染推进按钮。",
    },
    {
      name: "onReset",
      type: "() => void",
      defaultValue: "—",
      description: "全部完成后重置计划回调；未提供时不渲染重置按钮。",
    },
  ],
  accessibility: [
    "使用语义化 <ol> 有序步骤列表与 progressbar 进度读数，加载态标记 aria-busy，错误态以 role=alert 播报。",
    "减弱动效偏好时自动关闭旋转与进度条过渡动画。",
  ],
};
