import type { ComponentDoc } from "./registry.types";

export const PROMPT_QUEUE_DOC: ComponentDoc = {
  slug: "prompt-queue",
  name: "Prompt Queue",
  description:
    "流式生成期间吸附于输入框上方的弹簧待发消息队列，支持 data / adapter 适配、加载/空/错误状态、毛玻璃停靠、暂停续发、优先级标识、立即插队与取回重编。",
  category: "ai",
  registryName: "prompt-queue",
  createdAt: "2026-11-23",
  usage: `import { PromptQueue, type PromptQueueItem } from "@/components/ui/prompt-queue";

interface QueuedTask {
  task_id: string;
  instruction: string;
  urgent: boolean;
}

const toItems = (tasks: QueuedTask[]): PromptQueueItem[] =>
  tasks.map((t) => ({
    id: t.task_id,
    content: t.instruction,
    priority: t.urgent ? "high" : "normal",
  }));

export function QueueDock({ tasks, isLoading, error, refetch, onSend }: {
  tasks?: QueuedTask[];
  isLoading: boolean;
  error?: string;
  refetch: () => void;
  onSend: (item: PromptQueueItem) => void;
}) {
  return (
    <PromptQueue
      variant="glass"
      data={tasks}
      adapter={toItems}
      status={isLoading ? "loading" : error ? "error" : undefined}
      error={error}
      onRetry={refetch}
      onSendNow={onSend}
    />
  );
}`,
  specimens: [
    {
      slug: "basic",
      name: "生成中待发队列与插队控制",
      description:
        "与 PromptInput 流式态无缝衔接：继续输入可排队等待，支持暂停续发、闪电插队或取回输入框重编。",
      file: "prompt-queue/basic.tsx",
    },
    {
      slug: "states",
      name: "数据状态 · 加载、空、错误与成功",
      description:
        "status 驱动数据区域的加载骨架、空态与带重试的错误态；页头计数与折叠栏在各状态下保持可见。",
      file: "prompt-queue/states.tsx",
      directory: false,
    },
    {
      slug: "adapter",
      name: "Adapter · 接入自有任务结构",
      description: "通过 adapter 将业务队列结构映射为 PromptQueueItem，并演示 labels 文案覆盖。",
      file: "prompt-queue/adapter.tsx",
      directory: false,
    },
    {
      slug: "variants",
      name: "紧凑悬浮卡片形态",
      description: "通过 variant='elevated' 与 size='sm' 适配窄侧栏或轻量智能体抽屉。",
      file: "prompt-queue/variants.tsx",
      directory: false,
    },
    {
      slug: "composer-dock",
      name: "吸附输入栏的实时排队体验",
      description: "在助手流式回复期间边看边输入，结合 hideWhenEmpty 实现队列清空后自动隐藏。",
      file: "prompt-queue/composer-dock.tsx",
      directory: false,
    },
  ],
  api: [
    {
      name: "data",
      type: "PromptQueueItem[] | TSource",
      defaultValue: "—",
      description: "队列中的待发消息数据；缺失或为空时进入空态。",
    },
    {
      name: "adapter",
      type: "(source: TSource) => PromptQueueItem[]",
      defaultValue: "—",
      description: "将自有业务队列结构转换为 PromptQueueItem[]。",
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
      name: "variant",
      type: '"default" | "glass" | "elevated"',
      defaultValue: '"default"',
      description: "容器表面材质。",
    },
    {
      name: "size",
      type: '"sm" | "md"',
      defaultValue: '"md"',
      description: "行间距与页头密度。",
    },
    {
      name: "statusLabel",
      type: "ReactNode",
      defaultValue: "labels.statusReady",
      description: "自定义页头自动发送副标题。",
    },
    {
      name: "hideWhenEmpty",
      type: "boolean",
      defaultValue: "false",
      description: "当处于空态时隐藏整个容器。",
    },
    {
      name: "expanded",
      type: "boolean",
      defaultValue: "—",
      description: "受控展开状态。",
    },
    {
      name: "defaultExpanded",
      type: "boolean",
      defaultValue: "true",
      description: "非受控初始展开状态。",
    },
    {
      name: "paused",
      type: "boolean",
      defaultValue: "—",
      description: "受控暂停自动发送状态。",
    },
    {
      name: "defaultPaused",
      type: "boolean",
      defaultValue: "false",
      description: "非受控初始暂停状态。",
    },
    {
      name: "labels",
      type: "Partial<PromptQueueLabels>",
      defaultValue: "中文默认文案",
      description: "覆盖组件内部全部文案与状态文案。",
    },
    {
      name: "onRetry",
      type: "() => void",
      defaultValue: "—",
      description: "提供时错误态渲染重试按钮。",
    },
    {
      name: "onExpandedChange",
      type: "(expanded: boolean) => void",
      defaultValue: "—",
      description: "展开或收起队列明细时触发。",
    },
    {
      name: "onPausedChange",
      type: "(paused: boolean) => void",
      defaultValue: "—",
      description: "暂停状态切换时触发；提供时页头展示暂停/恢复按钮。",
    },
    {
      name: "onTogglePause",
      type: "() => void",
      defaultValue: "—",
      description: "暂停/恢复简化切换回调；提供时页头展示暂停/恢复按钮。",
    },
    {
      name: "onSendNow",
      type: "(item: PromptQueueItem) => void",
      defaultValue: "—",
      description: "立即插队发送回调；未提供时不渲染插队按钮。",
    },
    {
      name: "onEdit",
      type: "(item: PromptQueueItem) => void",
      defaultValue: "—",
      description: "取回输入器编辑回调；未提供时不渲染编辑按钮。",
    },
    {
      name: "onRemove",
      type: "(id: string) => void",
      defaultValue: "—",
      description: "移除单条消息回调；未提供时不渲染移除按钮。",
    },
    {
      name: "onClearAll",
      type: "() => void",
      defaultValue: "—",
      description: "一键清空回调；未提供或队列不足 2 条时不渲染清空按钮。",
    },
  ],
  accessibility: [
    "折叠标题声明 aria-expanded，暂停切换暴露 aria-pressed，加载态标记 aria-busy，错误态以 role=alert 播报。",
    "每条队列项的插队、编辑与移除图标按钮均通过 labels 生成包含对应消息文本的 aria-label。",
    "遵循 useReducedMotion，系统开启减少动态效果时停用位移与高度动画。",
  ],
};
