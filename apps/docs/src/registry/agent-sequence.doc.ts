import type { ComponentDoc } from "./registry.types";

export const AGENT_SEQUENCE_DOC: ComponentDoc = {
  slug: "agent-sequence",
  name: "AgentSequence",
  category: "ai",
  registryName: "agent-sequence",
  createdAt: "2026-12-13",
  description:
    "按发生顺序展示用户、智能体与工具之间的消息。数据由使用者提供并可经 adapter 转换，支持加载 / 空 / 错误状态、活动条、耗时统计与详情抽屉。",
  usage: `import {
  AgentSequence,
  type AgentSequenceData,
  type SeqMessage,
  type SeqParticipant,
} from "@/components/ui/agent-sequence";

interface TraceResponse {
  actors: SeqParticipant[];
  events: SeqMessage[];
}

const toSequenceData = (res: TraceResponse): AgentSequenceData => ({
  participants: res.actors,
  messages: res.events,
});

export function Demo({ response, isLoading, error, refetch, onSelect }: {
  response?: TraceResponse;
  isLoading: boolean;
  error?: string;
  refetch: () => void;
  onSelect: (message: SeqMessage | null) => void;
}) {
  return (
    <AgentSequence
      title="定位异常"
      data={response}
      adapter={toSequenceData}
      status={isLoading ? "loading" : error ? "error" : undefined}
      error={error}
      onRetry={refetch}
      onSelect={onSelect}
    />
  );
}`,
  specimens: [
    {
      slug: "basic",
      name: "并行排查和失败重试",
      description:
        "回放查找结账异常的 15 条消息。点击参与者查看工作统计，点击消息查看参数、关联回复和耗时。",
      file: "agent-sequence/basic.tsx",
    },
    {
      slug: "approval",
      name: "等待人工确认",
      description: "审批前由审查助手记录检查结果。确认后追加两条回复，时间栏自动显示小时。",
      file: "agent-sequence/approval.tsx",
      directory: false,
    },
    {
      slug: "states",
      name: "数据状态 · 加载、空、错误与成功",
      description: "status 驱动时序图区域的加载骨架、空态与带重试的错误态；标题栏保持可见。",
      file: "agent-sequence/states.tsx",
      directory: false,
    },
    {
      slug: "adapter",
      name: "Adapter · 接入自有追踪接口",
      description: "data 传入原始 span 追踪响应，adapter 转换为 AgentSequenceData 并自定义文案。",
      file: "agent-sequence/adapter.tsx",
      directory: false,
    },
  ],
  api: [
    {
      name: "data",
      type: "AgentSequenceData | TSource",
      defaultValue: "—",
      description:
        "时序图数据，包含参与者列表 participants 与消息列表 messages；缺省或无参与者时进入空态。",
    },
    {
      name: "adapter",
      type: "(source: TSource) => AgentSequenceData",
      defaultValue: "—",
      description: "将自有追踪接口响应转换为 AgentSequenceData；提供时 data 可为任意结构。",
    },
    {
      name: "status",
      type: '"loading" | "empty" | "error" | "success"',
      defaultValue: "按 data 推导",
      description: "数据状态；省略时存在参与者为 success，缺省或为空为 empty。",
    },
    {
      name: "error",
      type: "ReactNode",
      defaultValue: "—",
      description: "错误态展示的错误信息。",
    },
    {
      name: "onRetry",
      type: "() => void",
      defaultValue: "—",
      description: "提供时错误态渲染重试按钮。",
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
      defaultValue: "空态卡片",
      description: "替换默认空态。",
    },
    {
      name: "errorState",
      type: "ReactNode",
      defaultValue: "错误提示",
      description: "替换默认错误态。",
    },
    {
      name: "labels",
      type: "Partial<AgentSequenceLabels>",
      defaultValue: "中文默认文案",
      description: "覆盖标题统计、状态标签、详情统计字段、耗时与数据状态文案。",
    },
    {
      name: "title",
      type: "ReactNode",
      defaultValue: "—",
      description: "顶部标题；传入时渲染标题与统计栏，非成功态保持可见。",
    },
    {
      name: "running",
      type: "boolean",
      defaultValue: "true",
      description: "运行期间，尚未收到回复的参与者和活动条显示动效；结束后停止。",
    },
    {
      name: "times",
      type: "boolean",
      defaultValue: "自动",
      description: "是否显示左侧时间栏；省略时依据消息时间戳自动决定。",
    },
    {
      name: "selectedId",
      type: "string | null",
      defaultValue: "—",
      description: "受控的当前打开详情的参与者或消息 id；null 表示关闭。",
    },
    {
      name: "defaultSelectedId",
      type: "string | null",
      defaultValue: "null",
      description: "非受控的初始选中项 id。",
    },
    {
      name: "onSelectedIdChange",
      type: "(id: string | null) => void",
      defaultValue: "—",
      description: "选中项 id 变化时触发。",
    },
    {
      name: "onSelect",
      type: "(message: SeqMessage | null) => void",
      defaultValue: "—",
      description: "打开消息详情时返回该消息，关闭或切换到参与者时返回 null。",
    },
    {
      name: "formatTime",
      type: "(ms: number) => string",
      defaultValue: "分:秒",
      description: "覆盖左侧时间栏与发送时间格式化。",
    },
    {
      name: "formatDuration",
      type: "(ms: number) => string",
      defaultValue: "毫秒 / 分秒",
      description: "覆盖详情弹窗中的忙碌时间与回复耗时格式化。",
    },
    {
      name: "palette",
      type: "readonly string[]",
      defaultValue: "内置色板",
      description: "覆盖智能体未指定 color 时的生命线默认配色。",
    },
    {
      name: "className",
      type: "string",
      defaultValue: "—",
      description: "根容器附加样式。",
    },
  ],
  accessibility: [
    "Tab 依次访问参与者，再进入消息列表。上下方向键移动，Home 和 End 跳到首尾。",
    "Enter 或空格切换详情，Tab 可访问关闭按钮，Escape 关闭并归还焦点。",
    "新消息通过实时区域播报，失败附带叉号和文字；加载态标记 aria-busy，错误态以 role=alert 播报。",
  ],
};
