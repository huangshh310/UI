import type { ComponentDoc } from "./registry.types";

export const HANDOFF_SWIMLANES_DOC: ComponentDoc = {
  slug: "handoff-swimlanes",
  name: "Handoff Swimlanes",
  category: "ai",
  registryName: "handoff-swimlanes",
  createdAt: "2026-12-17",
  description:
    "以跨参与者横向泳道图展示多智能体、成员与工具之间的并行任务、交接路径与就地审批门。数据由使用者提供并可经 adapter 转换，支持加载 / 空 / 错误状态、受控节点展开与审批回调。",
  usage: `import { HandoffSwimlanes, type HandoffSwimlanesData } from "@/components/ui/handoff-swimlanes";

interface WorkflowDag {
  tracks: { key: string; name: string; type?: "person" | "agent" | "tool" }[];
  steps: { key: string; track: string; label: string; state?: "done" | "waiting" | "active"; deps?: string[] }[];
}

const toSwimlanes = (dag: WorkflowDag): HandoffSwimlanesData => ({
  lanes: dag.tracks.map((t) => ({ id: t.key, name: t.name, kind: t.type })),
  tasks: dag.steps.map((s) => ({
    id: s.key,
    lane: s.track,
    title: s.label,
    status: s.state,
    after: s.deps,
  })),
});

export function WorkflowCard({ dag, isLoading, error, refetch }: {
  dag?: WorkflowDag;
  isLoading: boolean;
  error?: string;
  refetch: () => void;
}) {
  return (
    <HandoffSwimlanes
      title="发布流程"
      data={dag}
      adapter={toSwimlanes}
      status={isLoading ? "loading" : error ? "error" : undefined}
      error={error}
      onRetry={refetch}
      onApprove={(task) => approveGate(task.id)}
      onReject={(task) => rejectGate(task.id)}
    />
  );
}`,
  specimens: [
    {
      slug: "basic",
      name: "并行开发与就地审批",
      description:
        "6 条泳道展示规划拆解、代码与文档并行汇合到审批菱形的完整交接流程。点击「批准生产部署」可在浮层内直接批准并推进部署。",
      file: "handoff-swimlanes/basic.tsx",
    },
    {
      slug: "states",
      name: "数据状态 · 加载、空、错误与成功",
      description:
        "status 驱动泳道区域的加载骨架、空态与带重试的错误态，标题栏在各状态下保持可见。",
      file: "handoff-swimlanes/states.tsx",
      directory: false,
    },
    {
      slug: "adapter",
      name: "Adapter · 接入自有接口结构",
      description:
        "data 直接传入工作流 DAG 接口原始响应，经 adapter 转换为 HandoffSwimlanesData；同时演示英文 labels 与审批回调。",
      file: "handoff-swimlanes/adapter.tsx",
      directory: false,
    },
    {
      slug: "classic",
      name: "Classic 风格与失败重试流光",
      description:
        '使用 surface="classic" 胶囊标签与圆角任务框，展示失败步骤由后续任务恢复且当前压测阶段带有流光交接线的运行中状态。',
      file: "handoff-swimlanes/classic.tsx",
      directory: false,
    },
  ],
  api: [
    {
      name: "data",
      type: "HandoffSwimlanesData | TSource",
      defaultValue: "—",
      description: "泳道图数据（lanes 泳道数组与 tasks 流程节点数组）；缺省或泳道为空时进入空态。",
    },
    {
      name: "adapter",
      type: "(source: TSource) => HandoffSwimlanesData",
      defaultValue: "—",
      description: "将自有接口数据转换为 HandoffSwimlanesData；提供时 data 可以是任意结构。",
    },
    {
      name: "status",
      type: '"loading" | "empty" | "error" | "success"',
      defaultValue: "按 data 推导",
      description: "数据状态；省略时有泳道为 success，否则为 empty。",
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
      name: "title",
      type: "ReactNode",
      defaultValue: '"交接泳道"',
      description: "顶部栏标题，同时作为组件区域的可访问名称。",
    },
    {
      name: "surface",
      type: '"clean" | "classic"',
      defaultValue: '"clean"',
      description: "Clean 克制圆角与 Classic 胶囊徽章视觉预设。",
    },
    {
      name: "laneHeight",
      type: "number",
      defaultValue: "60",
      description: "单条泳道高度（px，最小 48）。",
    },
    {
      name: "fitHeight",
      type: "number",
      defaultValue: "—",
      description: "限高模式最大高度（px）；提供后锁定左侧泳道栏并允许横向/纵向滚动。",
    },
    {
      name: "selectedTaskId",
      type: "string | null",
      defaultValue: "—",
      description: "受控的当前展开任务 ID；传 null 收起。",
    },
    {
      name: "defaultSelectedTaskId",
      type: "string | null",
      defaultValue: "null",
      description: "非受控的初始展开任务 ID。",
    },
    {
      name: "onSelectedTaskIdChange",
      type: "(taskId: string | null) => void",
      defaultValue: "—",
      description: "展开任务 ID 变化时触发。",
    },
    {
      name: "formatValue",
      type: "(value: number) => string",
      defaultValue: "Intl.NumberFormat",
      description: "覆盖进度与泳道统计数字的格式化函数。",
    },
    {
      name: "labels",
      type: "Partial<HandoffSwimlanesLabels>",
      defaultValue: "中文默认文案",
      description: "覆盖组件内部文案（运行态、任务态、泳道类型、审批按钮、统计项与状态文案等）。",
    },
    {
      name: "onSelect",
      type: "(task: SwimTask | null) => void",
      defaultValue: "—",
      description: "展开或关闭任务详情浮层时回调当前任务对象或 null。",
    },
    {
      name: "onApprove",
      type: "(task: SwimTask) => void",
      defaultValue: "—",
      description: "审批门处于 waiting 态点击批准时触发；未提供时不渲染批准按钮。",
    },
    {
      name: "onReject",
      type: "(task: SwimTask) => void",
      defaultValue: "—",
      description: "审批门处于 waiting 态点击拒绝时触发；未提供时不渲染拒绝按钮。",
    },
  ],
  accessibility: [
    "根节点是以标题命名的 section（aria-labelledby），加载态标记 aria-busy，错误态以 role=alert 播报。",
    "键盘 Tab 顺序先遍历所有左侧泳道按钮，再按拓扑顺序遍历全部节点；限高滚动容器支持 tabIndex=0 键盘聚焦滚动。",
    "详情浮层基于 @base-ui/react Popover 渲染在顶层，自动更新 aria-expanded、碰撞避让，按 Esc 关闭并将焦点归还触发按钮。",
    "SVG 交接连线与锚点标记为 aria-hidden，运行状态与完成计数由礼貌级 live region 播报。",
  ],
};
