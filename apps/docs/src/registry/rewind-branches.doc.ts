import type { ComponentDoc } from "./registry.types";

export const REWIND_BRANCHES_DOC: ComponentDoc = {
  slug: "rewind-branches",
  name: "Rewind Branches",
  category: "ai",
  registryName: "rewind-branches",
  createdAt: "2026-12-20",
  description:
    "以 Git 分叉图呈现 AI Agent 失败、回退到检查点并分叉重试的完整时间线，支持 data / adapter 适配、加载/空/错误状态、时间轴定位与倍速控制、内联诊断快照、从检查点触发重跑以及三段式上下文统计。",
  usage: `import { RewindBranches, type RewindBranch } from "@/components/ui/rewind-branches";

interface TraceRun {
  id: string;
  label: string;
  spans: { id: string; name: string; start: number; end: number; tokens: number }[];
  passed: boolean;
}

const toBranches = (runs: TraceRun[]): RewindBranch[] =>
  runs.map((run) => ({
    id: run.id,
    name: run.label,
    tasks: run.spans.map((s) => ({
      id: s.id,
      label: s.name,
      start: s.start,
      end: s.end,
      tokens: s.tokens,
    })),
    result: { ok: run.passed, label: run.passed ? "通过" : "失败" },
  }));

export function RunTimeline({ runs, isLoading, error, refetch, onRewind }: {
  runs?: TraceRun[];
  isLoading: boolean;
  error?: string;
  refetch: () => void;
  onRewind: (branchId: string, checkpointId: string) => void;
}) {
  return (
    <RewindBranches
      title="计费表结构迁移"
      data={runs}
      adapter={toBranches}
      status={isLoading ? "loading" : error ? "error" : undefined}
      error={error}
      onRetry={refetch}
      onRewind={onRewind}
    />
  );
}`,
  specimens: [
    {
      slug: "basic",
      name: "运行回放、内联诊断与回退控制",
      description:
        "支持拖动时间轴、切换 1x/2x/4x 倍速、按回退节点前后步进；点击任意任务块或检查点方块可展开失败原因与快照摘要，并触发从此检查点重新运行。",
      file: "rewind-branches/basic.tsx",
    },
    {
      slug: "states",
      name: "数据状态 · 加载、空、错误与成功",
      description:
        "status 驱动轨迹画布的加载骨架、空态与带重试的错误态；运行标题栏在各状态下保持可见。",
      file: "rewind-branches/states.tsx",
      directory: false,
    },
    {
      slug: "adapter",
      name: "Adapter · 接入自有轨迹日志结构",
      description: "通过 adapter 将后端运行轨迹转换为 RewindBranch[]，同时演示 labels 覆盖。",
      file: "rewind-branches/adapter.tsx",
      directory: false,
    },
    {
      slug: "parallel",
      name: "同检查点多分支对比与生效路径过滤",
      description:
        "从同一检查点派生多条策略尝试时自动标注相对首条兄弟分支的耗时与 token 差值；点击“仅看生效路径”可折叠淘汰分支，悬停上下文行查看恢复/新增/丢弃明细。",
      file: "rewind-branches/parallel.tsx",
      directory: false,
    },
    {
      slug: "classic",
      name: "Classic · 静态终态",
      description:
        "采用外层浅灰托盘包裹泳道画布的经典层次与胶囊标签，默认停在终态，点击播放按钮可随时重播。",
      file: "rewind-branches/classic.tsx",
      directory: false,
    },
  ],
  api: [
    {
      name: "data",
      type: "readonly RewindBranch[] | TSource",
      defaultValue: "—",
      description: "按执行顺序排列的分支列表或源数据；缺省或为空时进入空态。",
    },
    {
      name: "adapter",
      type: "(source: TSource) => readonly RewindBranch[]",
      defaultValue: "—",
      description: "将自有运行轨迹数据转换为 RewindBranch[]。",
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
      type: "ReactNode",
      defaultValue: "labels.title",
      description: "顶栏展示的运行标题。",
    },
    {
      name: "agentId",
      type: "string",
      defaultValue: '"agent"',
      description: "用于生成确定性 3×3 像素标识的代理 ID。",
    },
    {
      name: "contextLimit",
      type: "number",
      defaultValue: "200000",
      description: "上下文窗口 token 上限。",
    },
    {
      name: "speed",
      type: "number",
      defaultValue: "—",
      description: "受控播放倍速。",
    },
    {
      name: "defaultSpeed",
      type: "number",
      defaultValue: "4",
      description: "非受控初始播放倍速。",
    },
    {
      name: "speeds",
      type: "readonly number[]",
      defaultValue: "[1, 2, 4]",
      description: "循环切换的可选倍速列表。",
    },
    {
      name: "onlyWinning",
      type: "boolean",
      defaultValue: "—",
      description: "受控仅看生效路径状态。",
    },
    {
      name: "defaultOnlyWinning",
      type: "boolean",
      defaultValue: "false",
      description: "非受控初始仅看生效路径状态。",
    },
    {
      name: "lockedBranchId",
      type: "string | null",
      defaultValue: "—",
      description: "受控锁定的分支 ID。",
    },
    {
      name: "defaultLockedBranchId",
      type: "string | null",
      defaultValue: "null",
      description: "非受控初始锁定的分支 ID。",
    },
    {
      name: "autoPlay",
      type: "boolean",
      defaultValue: "true",
      description: "是否自动播放；播完自动停在终态。",
    },
    {
      name: "showCost",
      type: "boolean",
      defaultValue: "true",
      description: "当分支包含 costUsd 时，在上下文窗口顶栏与悬停分解中展示费用统计。",
    },
    {
      name: "surface",
      type: '"clean" | "classic"',
      defaultValue: '"clean"',
      description: "选择卡片叠加抽屉（clean）或外层托盘嵌套画布（classic）外观。",
    },
    {
      name: "formatValue",
      type: '(value: number, unit: "tokens" | "cost" | "seconds") => string',
      defaultValue: "默认数值格式",
      description: "覆盖 token 计数、费用金额与时钟展示格式。",
    },
    {
      name: "labels",
      type: "Partial<RewindBranchesLabels>",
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
      name: "onSpeedChange",
      type: "(speed: number) => void",
      defaultValue: "—",
      description: "切换回放倍速时触发。",
    },
    {
      name: "onOnlyWinningChange",
      type: "(onlyWinning: boolean) => void",
      defaultValue: "—",
      description: "切换「仅看生效路径」时触发。",
    },
    {
      name: "onLockedBranchIdChange",
      type: "(branchId: string | null) => void",
      defaultValue: "—",
      description: "锁定或解除锁定某分支血缘时触发。",
    },
    {
      name: "onRewind",
      type: "(branchId: string, checkpointId: string) => void",
      defaultValue: "—",
      description: "传入后在检查点详情面板提供「从此检查点重新运行」按钮。",
    },
  ],
  accessibility: [
    "时间轴使用原生 range 滑块支持拖拽与方向键定位；尝试标题支持点击锁定血缘、↑/↓ 切换泳道与 Esc 解除锁定。",
    '加载态标记 aria-busy，错误态以 role=alert 播报；任务块与检查点方块均为原生按钮并声明 aria-expanded；回退与结束通过 aria-live="polite" 礼貌播报。',
    "遵循 prefers-reduced-motion：减弱动态效果时关闭像素闪烁与时间轴动画并直接呈现终态。",
  ],
};
