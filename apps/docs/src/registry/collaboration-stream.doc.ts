import type { ComponentDoc } from "./registry.types";

export const COLLABORATION_STREAM_DOC: ComponentDoc = {
  slug: "collaboration-stream",
  name: "CollaborationStream",
  category: "ai",
  registryName: "collaboration-stream",
  createdAt: "2026-12-14",
  description:
    "在同一条对话中查看智能体之间的提问、交接和附件。支持经 data 与 adapter 接入自有协作流数据，内建加载、空与错误状态，可筛选参与者或直接定向回复。",
  usage: `import {
  CollaborationStream,
  type CollaborationStreamData,
} from "@/components/ui/collaboration-stream";

interface WorkflowStreamResponse {
  workers: { key: string; displayName: string }[];
  records: { eventId: string; sender: string; receiver: string; content: string }[];
}

const toStreamData = (res: WorkflowStreamResponse): CollaborationStreamData => ({
  agents: res.workers.map((w) => ({ id: w.key, name: w.displayName })),
  messages: res.records.map((r) => ({
    id: r.eventId,
    from: r.sender,
    to: r.receiver,
    kind: "share",
    text: r.content,
  })),
});

export function StreamPanel({ payload, isLoading, error, refetch, send }: {
  payload?: WorkflowStreamResponse;
  isLoading: boolean;
  error?: string;
  refetch: () => void;
  send: (msg: { text: string; to: string[]; replyTo?: string }) => void;
}) {
  return (
    <CollaborationStream
      title="协作会话"
      live
      data={payload}
      adapter={toStreamData}
      status={isLoading ? "loading" : error ? "error" : undefined}
      error={error}
      onRetry={refetch}
      onSend={send}
    />
  );
}`,
  specimens: [
    {
      slug: "collaboration-stream-basic",
      name: "定价页协作",
      description:
        "点击研究员的消息查看检索明细，打开表格核对示例价格。查看完整对话后可回复开发者，或输入 @ 指定收件人。",
      file: "collaboration-stream/basic.tsx",
    },
    {
      slug: "states",
      name: "数据状态 · 加载、空、错误与成功",
      description:
        "status 驱动消息区的加载骨架、空态与带重试的错误态；顶部参与者工具栏在各状态下保持可见。",
      file: "collaboration-stream/states.tsx",
      directory: false,
    },
    {
      slug: "adapter",
      name: "Adapter · 接入自有协作日志结构",
      description:
        "data 直接传入后端协作日志响应，adapter 转换为 CollaborationStreamData；同时演示 labels 与 formatDate 覆盖。",
      file: "collaboration-stream/adapter.tsx",
      directory: false,
    },
  ],
  api: [
    {
      name: "data",
      type: "CollaborationStreamData | TSource",
      defaultValue: "—",
      description: "协作流数据：agents 与 messages；缺省或消息为空时进入空态。",
    },
    {
      name: "adapter",
      type: "(source: TSource) => CollaborationStreamData",
      defaultValue: "—",
      description: "把自有接口数据转换为 CollaborationStreamData。",
    },
    {
      name: "status",
      type: '"loading" | "empty" | "error" | "success"',
      defaultValue: "按 data 推导",
      description: "数据状态；省略时按数据是否为空推导。",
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
      name: "title",
      type: "string",
      defaultValue: '"智能体对话"',
      description: "对话和成员筛选工具栏的基础无障碍名称。",
    },
    {
      name: "task",
      type: "string",
      defaultValue: "—",
      description: "任务标题，与 title 拼接构成无障碍名称。",
    },
    {
      name: "live",
      type: "boolean",
      defaultValue: "false",
      description: "实时模式在底部跟随最新消息，向上滚动后显示未读数。",
    },
    {
      name: "maxHeight",
      type: "number",
      defaultValue: "520",
      description: "消息区最大高度（像素），有输入框时固定消息区高度。",
    },
    {
      name: "selected",
      type: "string | null",
      defaultValue: "—",
      description: "受控选中消息 id，展开详情并淡化其余消息。",
    },
    {
      name: "defaultSelected",
      type: "string | null",
      defaultValue: "null",
      description: "非受控初始选中消息 id。",
    },
    {
      name: "focusAgent",
      type: "string | null",
      defaultValue: "—",
      description: "受控筛选参与者 id，保留上下文。",
    },
    {
      name: "defaultFocusAgent",
      type: "string | null",
      defaultValue: "null",
      description: "非受控初始筛选参与者 id。",
    },
    {
      name: "placeholder",
      type: "string",
      defaultValue: "labels.composerPlaceholder",
      description: "消息输入框占位提示文本。",
    },
    {
      name: "logos",
      type: "Readonly<Record<string, ReactNode>>",
      defaultValue: "—",
      description: "按名称在消息正文中插入图标。",
    },
    {
      name: "formatDate",
      type: "(value: Date | string | number) => string",
      defaultValue: "Intl.DateTimeFormat",
      description: "覆盖消息时间字段的展示格式。",
    },
    {
      name: "labels",
      type: "Partial<CollaborationStreamLabels>",
      defaultValue: "中文默认文案",
      description: "覆盖工具栏、消息气泡、输入区、附件预览与数据状态文案。",
    },
    {
      name: "onRetry",
      type: "() => void",
      defaultValue: "—",
      description: "提供时错误态渲染重试按钮。",
    },
    {
      name: "onSelectedChange",
      type: "(id: string | null) => void",
      defaultValue: "—",
      description: "选中或取消选中消息时触发。",
    },
    {
      name: "onFocusAgentChange",
      type: "(id: string | null) => void",
      defaultValue: "—",
      description: "切换或取消参与者筛选时触发。",
    },
    {
      name: "onSend",
      type: "(value: StreamSend) => void",
      defaultValue: "—",
      description: "传入后显示输入框，提交时返回 text、to 及可选 replyTo。",
    },
  ],
  accessibility: [
    "左右键切换参与者，上下键切换消息，Home 和 End 跳到首尾。Enter 或空格展开详情，Esc 清除选中状态。",
    "输入 @ 后用上下键选择成员，Tab 或 Enter 补全。Enter 发送，Shift+Enter 换行。按 Esc 关闭候选或取消回复。",
    "附件使用模态对话框，关闭后焦点回到触发按钮。加载态标记 aria-busy，错误态以 role=alert 播报，实时消息通过 log 播报。",
  ],
};
