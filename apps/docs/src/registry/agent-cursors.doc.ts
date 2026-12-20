import type { ComponentDoc } from "./registry.types";

export const AGENT_CURSORS_DOC: ComponentDoc = {
  slug: "agent-cursors",
  name: "Agent Cursors",
  description:
    "在文档或表格里跟随智能体的光标，查看选区和修改建议。数据由使用者提供并可经 adapter 从自有接口转换，支持加载 / 空 / 错误状态与逐条审阅、回复评论回调。",
  category: "ai",
  registryName: "agent-cursors",
  usage: `import {
  AgentCursors,
  type AgentCursorsData,
  type DocSuggestion,
} from "@/components/ui/agent-cursors";

interface CollabDocResponse {
  editors: { id: string; name: string }[];
  blocks: { id: string; text: string }[];
  cursors: Record<string, { block: string; at?: number; doing?: string } | null>;
  suggestions: DocSuggestion[];
}

const toCursorsData = (res: CollabDocResponse): AgentCursorsData => ({
  agents: res.editors,
  blocks: res.blocks,
  cursors: res.cursors,
  suggestions: res.suggestions,
});

export function Demo({ response, isLoading, error, refetch, onAccept, onReject }: {
  response?: CollabDocResponse;
  isLoading: boolean;
  error?: string;
  refetch: () => void;
  onAccept: (suggestion: DocSuggestion) => void;
  onReject: (suggestion: DocSuggestion) => void;
}) {
  return (
    <AgentCursors
      title="发布简报"
      data={response}
      adapter={toCursorsData}
      status={isLoading ? "loading" : error ? "error" : undefined}
      error={error}
      onRetry={refetch}
      onAccept={onAccept}
      onReject={onReject}
    />
  );
}`,
  createdAt: "2026-12-13",
  specimens: [
    {
      slug: "basic",
      name: "协作审阅发布简报与排期",
      description:
        "点击头像跟随文案、设计、研发或评审。打开行内建议可接受或拒绝，也可全部接受。打开评论可回复或解决。",
      file: "agent-cursors/basic.tsx",
    },
    {
      slug: "states",
      name: "数据状态 · 加载、空、错误与成功",
      description: "status 驱动正文区域的加载骨架、空态与带重试的错误态；顶部工具栏保持可见。",
      file: "agent-cursors/states.tsx",
      directory: false,
    },
    {
      slug: "adapter",
      name: "Adapter · 接入自有协作接口",
      description: "data 传入原始协作文档响应，adapter 转换为 AgentCursorsData 并覆盖审阅文案。",
      file: "agent-cursors/adapter.tsx",
      directory: false,
    },
  ],
  api: [
    {
      name: "data",
      type: "AgentCursorsData | TSource",
      defaultValue: "—",
      description:
        "协作文档数据，包含 agents、blocks、cursors 与可选 suggestions、comments；缺省或 blocks 为空时进入空态。",
    },
    {
      name: "adapter",
      type: "(source: TSource) => AgentCursorsData",
      defaultValue: "—",
      description: "将自有协作接口响应转换为 AgentCursorsData；提供时 data 可为任意结构。",
    },
    {
      name: "status",
      type: '"loading" | "empty" | "error" | "success"',
      defaultValue: "按 data 推导",
      description: "数据状态；省略时有内容块为 success，缺省或为空为 empty。",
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
      type: "Partial<AgentCursorsLabels>",
      defaultValue: "中文默认文案",
      description: "覆盖工具栏计数、跟随提示、建议与评论弹层以及数据状态文案。",
    },
    {
      name: "title",
      type: "ReactNode",
      defaultValue: '"未命名"',
      description: "工具栏中展示的文件名或标题。",
    },
    {
      name: "height",
      type: "number",
      defaultValue: "自适应",
      description: "以像素指定协作区域的高度。",
    },
    {
      name: "tabs",
      type: "readonly CursorTab[]",
      defaultValue: "—",
      description: "顶部页签列表，提供时渲染视图切换按钮。",
    },
    {
      name: "tab",
      type: "string",
      defaultValue: "—",
      description: "受控的当前页签 id。",
    },
    {
      name: "defaultTab",
      type: "string",
      defaultValue: "tabs[0].id",
      description: "非受控的初始页签 id。",
    },
    {
      name: "onTabChange",
      type: "(id: string) => void",
      defaultValue: "—",
      description: "切换页签时触发，回调目标页签 id。",
    },
    {
      name: "following",
      type: "string | null",
      defaultValue: "—",
      description: "受控的当前跟随智能体 id；传 null 表示不跟随。",
    },
    {
      name: "defaultFollowing",
      type: "string | null",
      defaultValue: "null",
      description: "非受控的初始跟随智能体 id。",
    },
    {
      name: "onFollowingChange",
      type: "(id: string | null) => void",
      defaultValue: "—",
      description: "切换跟随智能体时触发，取消跟随时回调 null。",
    },
    {
      name: "formatCost",
      type: "(amount: number) => string",
      defaultValue: "本地数字格式",
      description: "覆盖工具栏总费用与光标标签费用的格式化。",
    },
    {
      name: "onAccept",
      type: "(suggestion: DocSuggestion) => void",
      defaultValue: "—",
      description: "接受单条修改建议时触发；未提供时不渲染接受按钮。",
    },
    {
      name: "onReject",
      type: "(suggestion: DocSuggestion) => void",
      defaultValue: "—",
      description: "拒绝单条修改建议时触发；未提供时不渲染拒绝按钮。",
    },
    {
      name: "onAcceptAll",
      type: "() => void",
      defaultValue: "—",
      description: "提供时工具栏渲染全部接受按钮，至少两条待审建议时可点击。",
    },
    {
      name: "onReply",
      type: "(comment: DocComment, text: string) => void",
      defaultValue: "—",
      description: "提供时评论弹层渲染回复输入框，提交时回调评论与回复内容。",
    },
    {
      name: "onResolveComment",
      type: "(comment: DocComment) => void",
      defaultValue: "—",
      description: "提供时评论弹层渲染解决按钮，点击时回调该评论。",
    },
    {
      name: "className",
      type: "string",
      defaultValue: "—",
      description: "根容器附加样式。",
    },
  ],
  accessibility: [
    "按 Tab 聚焦头像，按 Enter 或空格切换跟随状态。头像的按下状态表示当前跟随对象。",
    "用 Tab 聚焦行内建议，在审阅窗口选择接受或拒绝，按 Esc 关闭窗口。",
    "加载态标记 aria-busy，错误态以 role=alert 播报；为图片提供描述内容的 alt，避免只靠颜色区分状态。",
  ],
};
