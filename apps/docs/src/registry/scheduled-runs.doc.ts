import type { ComponentDoc } from "./registry.types";

export const SCHEDULED_RUNS_DOC: ComponentDoc = {
  slug: "scheduled-runs",
  name: "Scheduled Runs",
  category: "ai",
  registryName: "scheduled-runs",
  createdAt: "2026-12-20",
  description:
    "智能体配额排程看板。任务、日期与时段由使用者提供（可经 adapter 转换），在容量网格中自动拆分排布，支持受控的自动/手动模式与代理筛选、加载 / 空 / 错误状态，以及放置、移动、移出排期回调。",
  usage: `import { ScheduledRuns, type ScheduledTask } from "@/components/ui/scheduled-runs";

// 业务接口返回的原始结构，字段命名由你的后端决定
interface JobRecord {
  id: string;
  name: string;
  quota: number;
  owner: string;
}

const toTasks = (rows: JobRecord[]): ScheduledTask[] =>
  rows.map((row) => ({ id: row.id, title: row.name, usage: row.quota, agent: row.owner }));

export function WeeklySchedule({ jobs, isLoading, error, refetch }: {
  jobs?: JobRecord[];
  isLoading: boolean;
  error?: string;
  refetch: () => void;
}) {
  return (
    <ScheduledRuns
      data={jobs}
      adapter={toTasks}
      status={isLoading ? "loading" : error ? "error" : undefined}
      error={error}
      onRetry={refetch}
      days={["周一", "周二", "周三"]}
      sessions={["07:00", "12:00", "17:00"]}
      limit={100}
      onPlace={(task, parts) => saveSchedule(task.id, parts)}
      onMove={(part, to) => moveSchedule(part.taskId, to)}
      onUnschedule={(taskId) => clearSchedule(taskId)}
    />
  );
}`,
  specimens: [
    {
      slug: "basic",
      name: "Clean · 自动配额拆分与时段迁移",
      description:
        "受控排程模式：自动按单时段容量上限拆分高消耗任务；切到手动后可放置待排任务、选中片段移到其他时段或移出排期，事件结果由使用者写回数据。",
      file: "scheduled-runs/basic.tsx",
    },
    {
      slug: "classic",
      name: "Classic · 手动排程外托盘",
      description: "采用外托盘容器与手动排布模式，便于按需逐项放置待运行任务。",
      file: "scheduled-runs/classic.tsx",
      directory: false,
    },
    {
      slug: "states",
      name: "数据状态 · 加载、空、错误与成功",
      description:
        "status 驱动排程网格区域的加载骨架、空态与带重试的错误态；标题与模式切换保持可见。",
      file: "scheduled-runs/states.tsx",
      directory: false,
    },
    {
      slug: "adapter",
      name: "Adapter · 接入自有作业接口",
      description:
        "data 直接传入后端作业记录，adapter 转换为 ScheduledTask[]；同时演示 labels 覆盖为英文文案。",
      file: "scheduled-runs/adapter.tsx",
      directory: false,
    },
  ],
  api: [
    {
      name: "data",
      type: "readonly ScheduledTask[] | TSource",
      defaultValue: "—",
      description:
        "组件数据（readonly ScheduledTask[]）；含配额占比 usage 与可选固定时段 at；缺省或为空时进入空态。",
    },
    {
      name: "adapter",
      type: "(source: TSource) => readonly ScheduledTask[]",
      defaultValue: "—",
      description: "把自有接口数据转换为 readonly ScheduledTask[]；提供时 data 可以是任意结构。",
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
      defaultValue: "空态提示",
      description: "替换默认空态。",
    },
    {
      name: "errorState",
      type: "ReactNode",
      defaultValue: "错误提示",
      description: "替换默认错误态。",
    },
    {
      name: "days",
      type: "readonly (string | ScheduledDay)[]",
      defaultValue: "必填",
      description: "排程日期列。",
    },
    {
      name: "sessions",
      type: "readonly string[]",
      defaultValue: "必填",
      description: "每日时段分组标签。",
    },
    {
      name: "now",
      type: "ScheduledSlot",
      defaultValue: "{ day: 0, session: 0 }",
      description: "当前所处时段，之前的时段不可排入。",
    },
    {
      name: "limit",
      type: "number",
      defaultValue: "100",
      description: "单时段最大配额上限。",
    },
    {
      name: "minPiece",
      type: "number",
      defaultValue: "15",
      description: "任务跨时段拆分的最小片段占比。",
    },
    {
      name: "agents",
      type: "readonly { name: string }[]",
      defaultValue: "从任务汇总",
      description: "代理筛选项。",
    },
    {
      name: "mode",
      type: '"auto" | "manual"',
      defaultValue: "—",
      description: "受控的排程模式。",
    },
    {
      name: "defaultMode",
      type: '"auto" | "manual"',
      defaultValue: '"auto"',
      description: "非受控的初始排程模式。",
    },
    {
      name: "agentFilter",
      type: "string | null",
      defaultValue: "—",
      description: "受控的代理筛选，null 表示不筛选。",
    },
    {
      name: "defaultAgentFilter",
      type: "string | null",
      defaultValue: "null",
      description: "非受控的初始代理筛选。",
    },
    {
      name: "title",
      type: "ReactNode",
      defaultValue: "labels.title",
      description: "标题。",
    },
    {
      name: "note",
      type: "ReactNode",
      defaultValue: "—",
      description: "标题旁的补充说明。",
    },
    {
      name: "surface",
      type: '"clean" | "classic"',
      defaultValue: '"clean"',
      description: "Clean 卡片或 Classic 外托盘样式。",
    },
    {
      name: "labels",
      type: "Partial<ScheduledRunsLabels>",
      defaultValue: "中文默认文案",
      description: "覆盖模式、队列、放置/移动按钮、计数模板与状态文案。",
    },
    {
      name: "onModeChange",
      type: '(mode: "auto" | "manual") => void',
      defaultValue: "—",
      description: "切换排程模式时触发。",
    },
    {
      name: "onAgentFilterChange",
      type: "(agent: string | null) => void",
      defaultValue: "—",
      description: "切换代理筛选时触发。",
    },
    {
      name: "onScheduled",
      type: "(parts: ScheduledPart[]) => void",
      defaultValue: "—",
      description: "切换到自动模式时回调自动排布结果。",
    },
    {
      name: "onPlace",
      type: "(task: ScheduledTask, parts: ScheduledPart[]) => void",
      defaultValue: "—",
      description: "手动模式下把待排任务放入时段后触发。",
    },
    {
      name: "onMove",
      type: "(part: ScheduledPart, to: ScheduledSlot) => void",
      defaultValue: "—",
      description:
        "提供时手动模式下选中片段可「移到此时段」；固定片段（pinned）的时段由使用者更新 data 中的 at。",
    },
    {
      name: "onUnschedule",
      type: "(taskId: string) => void",
      defaultValue: "—",
      description: "提供时手动模式下选中片段可「移出排期」。",
    },
  ],
  accessibility: [
    "模式切换采用原生 fieldset/radio 组合，时段单元格与任务片支持键盘焦点环与完整无障碍名称。",
    "窄屏排程网格提供可键盘聚焦的横向滚动容器，避免溢出裁切。",
    "代理筛选按钮组以 role=group 与可覆盖的 aria-label 命名，按钮使用 aria-pressed 表达选中。",
    "加载态在根节点标记 aria-busy，错误态以 role=alert 播报并提供重试按钮。",
  ],
};
