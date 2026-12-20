import type { ComponentDoc } from "./registry.types";

export const FEEDBACK_MEMORY_DOC: ComponentDoc = {
  slug: "feedback-memory",
  name: "Feedback Memory",
  description:
    "把反馈连到智能体学到的规则。数据由使用者提供并可经 adapter 从自有接口转换；查看哪些意见促成了同一条规则、规则用过几次，保留与忘记新建议交给回调，支持加载 / 空 / 错误状态。",
  category: "ai",
  registryName: "feedback-memory",
  usage: `import { FeedbackMemory, type FeedbackMemoryData } from "@/components/ui/feedback-memory";

// 业务接口返回的原始结构，字段命名由你的后端决定
interface MemoryResponse {
  corrections: { id: string; comment: string; lessonId: string | null }[];
  lessons: { id: string; instruction: string; approved: boolean; applied: number }[];
}

const toMemory = (res: MemoryResponse): FeedbackMemoryData => ({
  feedback: res.corrections.map((row) => ({
    id: row.id,
    text: row.comment,
    rule: row.lessonId ?? undefined,
  })),
  rules: res.lessons.map((row) => ({
    id: row.id,
    text: row.instruction,
    used: row.applied,
    state: row.approved ? "kept" : "new",
  })),
});

export function AgentMemory({ response, isLoading, error, refetch, approve, discard }: {
  response?: MemoryResponse;
  isLoading: boolean;
  error?: string;
  refetch: () => void;
  approve: (id: string) => void;
  discard: (id: string) => void;
}) {
  return (
    <FeedbackMemory
      agent={{ id: "writer", name: "Writer" }}
      data={response}
      adapter={toMemory}
      status={isLoading ? "loading" : error ? "error" : undefined}
      error={error}
      onRetry={refetch}
      onKeep={approve}
      onForget={discard}
    />
  );
}`,
  createdAt: "2026-12-15",
  specimens: [
    {
      slug: "basic",
      name: "从客服反馈到写作规则",
      description:
        "两条关于篇幅的意见先后汇入同一条新规则。按 Keep 保留，或按 Forget 取消采纳并保留原始反馈；规则更新由示例自己的状态完成。操作后可重新演示。",
      file: "feedback-memory/basic.tsx",
    },
    {
      slug: "states",
      name: "数据状态 · 加载、空、错误与成功",
      description: "status 驱动加载骨架、空态与带重试的错误态。",
      file: "feedback-memory/states.tsx",
      directory: false,
    },
    {
      slug: "adapter",
      name: "Adapter · 接入自有接口结构与中文文案",
      description:
        "data 直接传入后端原始响应，adapter 转换为 FeedbackMemoryData；labels 覆盖为中文，Keep/Forget 回调写回响应数据。",
      file: "feedback-memory/adapter.tsx",
      directory: false,
    },
  ],
  api: [
    {
      name: "data",
      type: "FeedbackMemoryData | TSource",
      defaultValue: "—",
      description:
        "反馈与规则：feedback 按时间从早到晚排列，rule 指向规则 ID（省略表示仍在学习）；rules 的 state 为 new 时待审核。缺省时进入空态。",
    },
    {
      name: "adapter",
      type: "(source: TSource) => FeedbackMemoryData",
      defaultValue: "—",
      description: "把自有接口数据转换为 FeedbackMemoryData；提供时 data 可以是任意结构。",
    },
    {
      name: "status",
      type: '"loading" | "empty" | "error" | "success"',
      defaultValue: "按 data 推导",
      description: "数据状态；省略时反馈与规则都为空即 empty，否则 success。",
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
      name: "agent",
      type: "{ id: string; name: string; color?: string }",
      defaultValue: "—",
      description: "智能体名称和像素标记，id 决定标记的形状；省略时规则列使用通用标题。",
    },
    {
      name: "limit",
      type: "number",
      defaultValue: "8",
      description: "展示最近几条反馈。更早的反馈只显示数量，仍计入规则的反馈总数。",
    },
    {
      name: "labels",
      type: "Partial<FeedbackMemoryLabels>",
      defaultValue: "英文默认文案",
      description:
        "覆盖区域名称、列标题、Keep/Forget、使用次数、读屏摘要与状态文案；含数量的文案为函数。",
    },
    {
      name: "aria-label",
      type: "string",
      defaultValue: "labels.title",
      description: "区域的可访问名称，多实例页面应传入唯一名称。",
    },
    { name: "className", type: "string", defaultValue: "—", description: "根元素的附加类名。" },
    {
      name: "onKeep",
      type: "(id: string) => void",
      defaultValue: "—",
      description: "保留待审核规则；由调用方把规则 state 更新为 kept。未提供时不渲染 Keep 按钮。",
    },
    {
      name: "onForget",
      type: "(id: string) => void",
      defaultValue: "—",
      description:
        "忘记待审核规则；由调用方移除规则，仍指向该 ID 的反馈显示删除线。未提供时不渲染 Forget 按钮。",
    },
    {
      name: "onRetry",
      type: "() => void",
      defaultValue: "—",
      description: "提供时错误态渲染重试按钮。",
    },
  ],
  accessibility: [
    "根节点为带名称的 region，加载态标记 aria-busy，错误态以 role=alert 播报。",
    "Tab 聚焦待审核规则的 Keep 和 Forget，按 Enter 或空格执行；未提供回调的动作不渲染按钮。",
    "读屏软件可逐条读取反馈去向、学习状态、规则依据和使用次数。装饰性连线、像素图案和强度条不参与朗读。",
    "容器窄于 560px 时规则置顶，隐藏连线。开启减少动态效果后示例直接展示待审核状态。",
  ],
};
