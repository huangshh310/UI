import type { ComponentDoc } from "./registry.types";

export const MEMORY_GRAPH_DOC: ComponentDoc = {
  slug: "memory-graph",
  name: "Memory Graph",
  description:
    "查看智能体记住了什么、正在调用哪些工具。数据由使用者提供并可经 adapter 从自有接口转换；沿连线追溯记忆来源与替换关系，支持加载 / 空 / 错误状态、受控选中与权限开关回调。",
  category: "ai",
  registryName: "memory-graph",
  usage: `import { MemoryGraph, type MemoryGraphData } from "@/components/ui/memory-graph";

interface SnapshotResponse {
  bot: { id: string; name: string };
  facts: { id: string; content: string; toolId?: string }[];
  connectors: { id: string; label: string; mode?: string }[];
}

const toGraphData = (res: SnapshotResponse): MemoryGraphData => ({
  agent: { id: res.bot.id, name: res.bot.name },
  memories: res.facts.map((fact) => ({ id: fact.id, text: fact.content, via: fact.toolId })),
  tools: res.connectors.map((tool) => ({ id: tool.id, name: tool.label, access: tool.mode })),
});

export function AgentMemoryView({ response, isLoading, error, refetch, toggleItem, forgetMemory }: {
  response?: SnapshotResponse;
  isLoading: boolean;
  error?: string;
  refetch: () => void;
  toggleItem: (kind: "memory" | "tool", id: string, enabled: boolean) => void;
  forgetMemory: (id: string) => void;
}) {
  return (
    <MemoryGraph
      title="项目助手的记忆与工具"
      data={response}
      adapter={toGraphData}
      status={isLoading ? "loading" : error ? "error" : undefined}
      error={error}
      onRetry={refetch}
      onToggle={toggleItem}
      onForget={(memory) => forgetMemory(memory.id)}
    />
  );
}`,
  createdAt: "2026-12-18",
  specimens: [
    {
      slug: "basic",
      name: "个人助手的记忆与权限",
      description:
        "打开上线日期可追溯到 Notion 和设计预算。点击卡片切换使用权限，遗忘后可逐条撤销。点击个人助手可连接工具或添加文件，示例只在本页记录文件名，不读取内容或上传文件。",
      file: "memory-graph/basic.tsx",
    },
    {
      slug: "states",
      name: "数据状态 · 加载、空、错误与成功",
      description:
        "status 驱动图谱区域的加载骨架、空态与带重试的错误态；标题栏在各状态下保持可见。",
      file: "memory-graph/states.tsx",
      directory: false,
    },
    {
      slug: "adapter",
      name: "Adapter · 接入自有接口结构与受控选中",
      description:
        "data 直接传入后端原始快照，adapter 转换为 MemoryGraphData；同时演示 selectedMemoryId 受控选中与英文 labels 覆盖。",
      file: "memory-graph/adapter.tsx",
      directory: false,
    },
    {
      slug: "learning",
      name: "学习新排期，保留旧记录",
      description:
        "点击更新排期，发布助手从日历得知发布日改为周五。打开新旧记忆可互相跳转，再查看验收安排，观察助手如何同时回忆新日期和验收规则。",
      file: "memory-graph/learning.tsx",
      directory: false,
    },
    {
      slug: "overflow",
      name: "查看折叠的记忆与工具",
      description:
        "打开更多记忆，选择保留原始录音，可跳转到同样折叠的录音库或查看录音授权要求。点击访谈助手可浏览完整清单。",
      file: "memory-graph/overflow.tsx",
      directory: false,
    },
  ],
  api: [
    {
      name: "data",
      type: "MemoryGraphData | TSource",
      defaultValue: "—",
      description: "图谱数据（agent、memories、tools）或自有接口源数据；省略时进入空态。",
    },
    {
      name: "adapter",
      type: "(source: TSource) => MemoryGraphData",
      defaultValue: "—",
      description: "把自有接口数据转换为 MemoryGraphData；提供时 data 可以是任意结构。",
    },
    {
      name: "status",
      type: '"loading" | "empty" | "error" | "success"',
      defaultValue: "按 data 推导",
      description: "数据状态；省略时有 data 为 success，缺失为 empty。",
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
      name: "using",
      type: "readonly string[]",
      defaultValue: "[]",
      description: "正在调用的工具 id，忽略未连接或已停用的工具。",
    },
    {
      name: "recalling",
      type: "readonly string[]",
      defaultValue: "[]",
      description: "正在回忆的记忆 id，忽略不存在或已停用的记忆。",
    },
    {
      name: "title",
      type: "string",
      defaultValue: "labels.agentTitle / labels.title",
      description: "顶部标题，非成功态保持可见，同时作为图谱区域的默认无障碍名称。",
    },
    {
      name: "now",
      type: "number",
      defaultValue: "当前时间",
      description: "计算工具上次使用时间的基准（毫秒），未传时每分钟刷新。",
    },
    {
      name: "formatDate",
      type: "(ms: number) => string",
      defaultValue: "运行环境本地日期",
      description: "自定义详情中的绝对日期格式；工具上次使用时间优先显示相对时间。",
    },
    {
      name: "catalog",
      type: "readonly MemoryTool[]",
      defaultValue: "—",
      description: "与 onAddTool 配合提供可连接工具目录，自动排除已连接工具。",
    },
    {
      name: "selectedMemoryId",
      type: "string | null",
      defaultValue: "—",
      description: "受控的当前选中记忆 id；传 null 表示不选中任何记忆。",
    },
    {
      name: "defaultSelectedMemoryId",
      type: "string",
      defaultValue: "—",
      description: "非受控模式的初始选中记忆 id。",
    },
    {
      name: "labels",
      type: "Partial<MemoryGraphLabels>",
      defaultValue: "内置中文默认文案",
      description: "覆盖标题、计数、关系名称、操作按钮、相对时间与数据状态文案。",
    },
    {
      name: "className",
      type: "string",
      defaultValue: "—",
      description: "根容器附加类名。",
    },
    {
      name: "onRetry",
      type: "() => void",
      defaultValue: "—",
      description: "提供时错误态渲染重试按钮。",
    },
    {
      name: "onSelect",
      type: "(memory: Memory | null) => void",
      defaultValue: "—",
      description: "打开记忆详情时回传该记忆；关闭、切换到工具或移除选中项时回传 null。",
    },
    {
      name: "onToggle",
      type: '(kind: "memory" | "tool", id: string, enabled: boolean) => void',
      defaultValue: "—",
      description: "提供后在详情中显示启用开关，回传类型、id 与目标状态。",
    },
    {
      name: "onForget",
      type: "(memory: Memory) => void",
      defaultValue: "—",
      description: "提供后显示遗忘按钮，点击时回传记忆并关闭面板。",
    },
    {
      name: "onAddTool",
      type: "(tool: MemoryTool) => void",
      defaultValue: "—",
      description: "点击目录工具时回传所选工具。",
    },
    {
      name: "onAddFiles",
      type: "(files: File[]) => void",
      defaultValue: "—",
      description: "提供后可从智能体面板选择或拖入文件，组件只回传文件列表。",
    },
  ],
  accessibility: [
    "根容器为带标题名称的 section，加载态标记 aria-busy，错误态以 role=alert 播报。",
    "按 Tab 在记忆、智能体和工具之间移动，也可用左右方向键切换；上下方向键在同组卡片间移动，Home 和 End 跳到首尾。",
    "按 Enter 或空格打开详情，按 Esc 关闭并返回触发卡片；关联记忆和来源工具都可通过面板内按钮访问。",
    "活动、停用和过时状态有文字提示；学习新记忆、连接工具、开始调用或回忆时通过 output 实时播报。",
    "窄容器中智能体置顶，记忆和工具分组纵向排列；系统开启减少动态效果时停用流动动画。",
  ],
};
