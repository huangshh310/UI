import type { ComponentDoc } from "./registry.types";

export const AI_AGENT_ACTIVITY_DOC: ComponentDoc = {
  slug: "ai-agent-activity",
  name: "AiAgentActivity",
  description:
    "极简克制的 AI 智能体执行轨迹与工具调用时间线。数据由使用者提供并可经 adapter 从自有接口转换，支持卡片/无框/毛玻璃变体、受控展开折叠与加载 / 空 / 错误状态。",
  category: "ai",
  registryName: "ai-agent-activity",
  createdAt: "2026-11-23",
  usage: `import { AiAgentActivity, type AiAgentActivityData } from "@/components/ui/ai-agent-activity";

interface TraceResponse {
  spans: { id: string; kind: "searching" | "tool_execution"; title: string; ok: boolean; ms: number }[];
}

const toActivity = (res: TraceResponse): AiAgentActivityData =>
  res.spans.map((s) => ({
    id: s.id,
    type: s.kind,
    title: s.title,
    status: s.ok ? "success" : "running",
    duration: s.ms,
  }));

export function TracePanel({ response, isLoading, error, refetch }: {
  response?: TraceResponse;
  isLoading: boolean;
  error?: string;
  refetch: () => void;
}) {
  return (
    <AiAgentActivity
      title="执行轨迹"
      agentName="Research Agent"
      showTypeBadge
      data={response}
      adapter={toActivity}
      status={isLoading ? "loading" : error ? "error" : undefined}
      error={error}
      onRetry={refetch}
      onRefresh={refetch}
      onItemSelect={(item) => console.log(item.id)}
    />
  );
}`,
  specimens: [
    {
      slug: "basic",
      name: "运行态轨迹与可展开明细抽屉",
      description: "点击任意步骤展开调用参数、代码片段与返回结果，底部进度发丝线随完成步数推进。",
      file: "ai-agent-activity/basic.tsx",
    },
    {
      slug: "completed",
      name: "毛玻璃复合拼装与整板折叠",
      description: "通过 variant='glass' 与 collapsible 搭配子部件自由组合。",
      file: "ai-agent-activity/completed.tsx",
      directory: false,
    },
    {
      slug: "inline",
      name: "无框内联轨迹（嵌入对话流）",
      description: "使用 variant='ghost' 与 compact 直接融入无框助手消息正文上方。",
      file: "ai-agent-activity/inline.tsx",
      directory: false,
    },
    {
      slug: "states",
      name: "数据状态 · 加载、空、错误与成功",
      description: "status 驱动加载骨架、空态与带重试的错误态，标题栏与刷新按钮保持可见。",
      file: "ai-agent-activity/states.tsx",
      directory: false,
    },
    {
      slug: "adapter",
      name: "Adapter · 接入自有接口结构",
      description: "通过 adapter 将后端 span 响应转换为轨迹数据，并覆盖 formatValue 与 labels。",
      file: "ai-agent-activity/adapter.tsx",
      directory: false,
    },
  ],
  api: [
    {
      name: "data",
      type: "AiAgentActivityData | TSource",
      defaultValue: "—",
      description: "时间线步骤数据数组；缺省或为空数组时进入空态。",
    },
    {
      name: "adapter",
      type: "(source: TSource) => AiAgentActivityData",
      defaultValue: "—",
      description: "将自有接口结构转换为 AiAgentActivityData。",
    },
    {
      name: "status",
      type: '"loading" | "empty" | "error" | "success"',
      defaultValue: "按 data 推导",
      description: "数据状态；省略时有数据为 success，无数据为 empty。",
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
      name: "isRunning",
      type: "boolean",
      defaultValue: "false",
      description: "是否处于运行中脉动状态。",
    },
    {
      name: "variant",
      type: '"card" | "ghost" | "glass"',
      defaultValue: '"card"',
      description: "面板材质外观变体。",
    },
    {
      name: "compact",
      type: "boolean",
      defaultValue: "false",
      description: "是否启用紧凑排版密度。",
    },
    {
      name: "showTypeBadge",
      type: "boolean",
      defaultValue: "false",
      description: "是否在步骤标题旁展示动作类型徽章。",
    },
    {
      name: "collapsible",
      type: "boolean",
      defaultValue: "false",
      description: "是否允许点击标题折叠整条时间线。",
    },
    {
      name: "collapsed",
      type: "boolean",
      defaultValue: "—",
      description: "受控整板折叠状态。",
    },
    {
      name: "defaultCollapsed",
      type: "boolean",
      defaultValue: "false",
      description: "非受控初始折叠状态。",
    },
    {
      name: "title",
      type: "ReactNode",
      defaultValue: '"执行轨迹"',
      description: "头部标题。",
    },
    {
      name: "agentName",
      type: "string",
      defaultValue: "—",
      description: "智能体等宽标识。",
    },
    {
      name: "expandedIds",
      type: "readonly string[]",
      defaultValue: "—",
      description: "受控展开明细的步骤 ID 集合。",
    },
    {
      name: "defaultExpandedIds",
      type: "readonly string[]",
      defaultValue: "[]",
      description: "非受控初始展开明细的步骤 ID 集合。",
    },
    {
      name: "formatValue",
      type: "(value: number) => string",
      defaultValue: "ms/s 格式化",
      description: "覆盖数值型步骤耗时格式化。",
    },
    {
      name: "labels",
      type: "Partial<AiAgentActivityLabels>",
      defaultValue: "中文默认文案",
      description: "覆盖内部文案、类型徽章文本与数据状态提示。",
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
      name: "onCollapsedChange",
      type: "(collapsed: boolean) => void",
      defaultValue: "—",
      description: "整板折叠状态变更时触发。",
    },
    {
      name: "onExpandedIdsChange",
      type: "(ids: string[]) => void",
      defaultValue: "—",
      description: "展开明细的步骤集合变更时触发。",
    },
    {
      name: "onItemSelect",
      type: "(item: AiAgentActivityItemData) => void",
      defaultValue: "—",
      description: "点击步骤展开或收起明细时回调该条目数据。",
    },
  ],
  accessibility: [
    "含明细的步骤标题与可折叠页头均渲染为原生 <button aria-expanded>，支持键盘 Enter/Space 切换。",
    "加载态标记 aria-busy，错误态以 role=alert 播报；代码与参数滚动容器支持 tabIndex=0 键盘聚焦。",
    "自动响应 prefers-reduced-motion，减弱动效时关闭弹簧位移直接切换展开态。",
  ],
};
