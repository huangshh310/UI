import type { ComponentDoc } from "./registry.types";

export const DELEGATE_BOARD_DOC: ComponentDoc = {
  slug: "delegate-board",
  name: "Delegate Board",
  category: "ai",
  registryName: "delegate-board",
  createdAt: "2026-12-14",
  description:
    "智能体任务分配看板。智能体与任务数据由使用者提供并可经 adapter 转换，支持拖拽或键盘分派、自动派发模式、预计完成时间与费用预览及加载 / 空 / 错误状态。",
  usage: `import { DelegateBoard, type DelegateBoardData } from "@/components/ui/delegate-board";

interface DispatchResponse {
  workers: { id: string; name: string; ratePerMin: number; busyMin?: number }[];
  tickets: { id: string; title: string; etaMin: number; ownerId?: string | null }[];
}

const toBoardData = (res: DispatchResponse): DelegateBoardData => ({
  agents: res.workers.map((w) => ({ id: w.id, name: w.name, rate: w.ratePerMin, current: w.busyMin })),
  tasks: res.tickets.map((t) => ({ id: t.id, title: t.title, estimate: t.etaMin, agentId: t.ownerId })),
});

export function DispatchPanel({ response, isLoading, error, refetch, onAssign }: {
  response?: DispatchResponse;
  isLoading: boolean;
  error?: string;
  refetch: () => void;
  onAssign: (taskId: string, agentId: string | null) => void;
}) {
  return (
    <DelegateBoard
      title="发布任务分配"
      data={response}
      adapter={toBoardData}
      status={isLoading ? "loading" : error ? "error" : undefined}
      error={error}
      onRetry={refetch}
      onAssign={onAssign}
      formatValue={(v) => \`¥\${v.toFixed(2)}\`}
    />
  );
}`,
  specimens: [
    {
      slug: "basic",
      name: "发布任务分配",
      description:
        "拖动任务或按数字键分派给智能体，比较队列预计完成时间和费用。自动模式优先选择最早空闲的智能体。",
      file: "delegate-board/basic.tsx",
    },
    {
      slug: "states",
      name: "数据状态 · 加载、空、错误与成功",
      description:
        "status 驱动加载骨架、空态与带重试的错误态；标题栏与自动模式开关框架在非成功态保持可见。",
      file: "delegate-board/states.tsx",
      directory: false,
    },
    {
      slug: "adapter",
      name: "Adapter · 接入自有接口结构",
      description:
        "直接传入后端原始响应并经 adapter 转换，同时演示 formatValue 与英文 labels 覆盖。",
      file: "delegate-board/adapter.tsx",
      directory: false,
    },
  ],
  api: [
    {
      name: "data",
      type: "DelegateBoardData | TSource",
      defaultValue: "—",
      description: "看板数据：{ agents, tasks }；缺省或两者均为空时进入空态。",
    },
    {
      name: "adapter",
      type: "(source: TSource) => DelegateBoardData",
      defaultValue: "—",
      description: "将自有接口结构转换为 DelegateBoardData；提供时 data 可为任意类型。",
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
      type: "ReactNode",
      defaultValue: "labels.title",
      description: "顶部标题，在非成功态保持可见。",
    },
    {
      name: "mode",
      type: '"manual" | "auto"',
      defaultValue: "—",
      description: "受控的分配模式：manual 为手动，auto 每秒自动派发一个待分配任务。",
    },
    {
      name: "defaultMode",
      type: '"manual" | "auto"',
      defaultValue: '"manual"',
      description: "非受控时的初始分配模式。",
    },
    {
      name: "suggestion",
      type: "DelegateSuggestion | null",
      defaultValue: "—",
      description: "外部建议派发预览 { taskId, agentId }，高亮目标队列并预览新增耗时与费用。",
    },
    {
      name: "now",
      type: "number",
      defaultValue: "当前时间戳",
      description: "计算预计完成时间的基准毫秒时间戳。",
    },
    {
      name: "formatValue",
      type: "(amount: number) => string",
      defaultValue: "Intl.NumberFormat",
      description: "覆盖费用与费率的格式化方式。",
    },
    {
      name: "formatDate",
      type: "(date: Date, options: { nextDay: boolean }) => string",
      defaultValue: "Intl.DateTimeFormat",
      description: "覆盖预计完成时间的展示格式。",
    },
    {
      name: "labels",
      type: "Partial<DelegateBoardLabels>",
      defaultValue: "中文默认文案",
      description: "覆盖组件内部文案、读屏播报模板及数据状态文案。",
    },
    {
      name: "onRetry",
      type: "() => void",
      defaultValue: "—",
      description: "提供时错误态渲染重试按钮。",
    },
    {
      name: "onAssign",
      type: "(taskId: string, agentId: string | null) => void",
      defaultValue: "—",
      description: "派发或退回任务时触发（null 表示移回未分配区）；未提供时看板呈只读视图。",
    },
    {
      name: "onModeChange",
      type: "(mode: DelegateMode) => void",
      defaultValue: "—",
      description: "切换手动/自动分配模式时触发。",
    },
  ],
  accessibility: [
    "Enter 拾取和确认，上下键移动目标，Esc 取消，数字键直接指派。",
    "任务转移后通过 output 区域向屏幕阅读器播报结果，拖拽支持鼠标和触摸。",
    "加载态标记 aria-busy 并禁用自动开关，错误态通过 role=alert 播报并支持重试。",
  ],
};
