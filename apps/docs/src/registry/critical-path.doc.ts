import type { ComponentDoc } from "./registry.types";

export const CRITICAL_PATH_DOC: ComponentDoc = {
  slug: "critical-path",
  name: "Critical Path",
  category: "ai",
  description:
    "按智能体泳道查看决定总耗时的任务链。泳道与任务由使用者提供并可经 adapter 从追踪接口转换；拖动任务条右端调整耗时，或上下拖动任务更换执行者，比较运行结束时间。假设调整支持受控与非受控，并提供加载 / 空 / 错误状态。",
  registryName: "critical-path",
  usage: `import { CriticalPath, type CriticalPathData, type CriticalWhatIf } from "@/components/ui/critical-path";
import { useState } from "react";

// 追踪接口返回的原始结构，字段命名由你的后端决定
interface TraceResponse {
  workers: { id: string; name: string }[];
  steps: { id: string; worker: string; label: string; ms: number; after: string[] }[];
}

const toRun = (res: TraceResponse): CriticalPathData => ({
  lanes: res.workers.map((w) => ({ id: w.id, name: w.name })),
  spans: res.steps.map((s) => ({
    id: s.id,
    lane: s.worker,
    name: s.label,
    kind: "tool",
    duration: s.ms,
    deps: s.after,
  })),
});

export function Release({ trace, isLoading, error, refetch }: {
  trace?: TraceResponse;
  isLoading: boolean;
  error?: string;
  refetch: () => void;
}) {
  const [whatIf, setWhatIf] = useState<CriticalWhatIf>();
  return (
    <CriticalPath
      title="版本发布"
      data={trace}
      adapter={toRun}
      status={isLoading ? "loading" : error ? "error" : undefined}
      error={error}
      onRetry={refetch}
      edits={whatIf}
      onEditsChange={setWhatIf}
      labels={{ reset: "复位", hint: "拖动任务条右端调整耗时" }}
    />
  );
}`,
  createdAt: "2026-12-14",
  specimens: [
    {
      slug: "basic",
      name: "版本发布的关键路径",
      description:
        "选中 translate 后按四次 Shift + ←，将翻译时间从 22 秒缩短至 20 秒。此时审核需要等待测试，整体提前 1.6 秒完成。示例以受控 edits 保存假设调整。",
      file: "critical-path/basic.tsx",
    },
    {
      slug: "states",
      name: "数据状态 · 加载、空、错误与成功",
      description:
        "status 驱动时间轴区域的加载骨架、空态与带重试的错误态；标题栏在各状态下保持可见。",
      file: "critical-path/states.tsx",
      directory: false,
    },
    {
      slug: "adapter",
      name: "Adapter · 接入追踪接口结构",
      description:
        "data 直接传入追踪后端原始响应，adapter 转换为泳道与任务；演示 step、formatDuration 与 onEditsChange 推演结果。",
      file: "critical-path/adapter.tsx",
      directory: false,
    },
  ],
  api: [
    {
      name: "data",
      type: "CriticalPathData | TSource",
      defaultValue: "—",
      description:
        "{ lanes, spans }：泳道按显示顺序提供 id、name，可选 model、logo、color、person；任务包含 id、name、lane、kind（llm、tool 或 agent）、毫秒耗时 duration，可选 start、deps、logo、detail、failed。缺省或无任务时进入空态。",
    },
    {
      name: "adapter",
      type: "(source: TSource) => CriticalPathData",
      defaultValue: "—",
      description: "把自有追踪数据转换为 CriticalPathData；提供时 data 可以是任意结构。",
    },
    {
      name: "status",
      type: '"loading" | "empty" | "error" | "success"',
      defaultValue: "按 data 推导",
      description: "数据状态；省略时有可排程任务为 success，否则为 empty。",
    },
    { name: "error", type: "ReactNode", defaultValue: "—", description: "错误态展示的错误信息。" },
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
      defaultValue: '"Agent run"',
      description: "运行名称，同时作为时间轴的无障碍名称。",
    },
    { name: "step", type: "number", defaultValue: "500", description: "键盘每次调整的毫秒数。" },
    {
      name: "edits",
      type: "CriticalPathEdits",
      defaultValue: "—",
      description: "受控的假设调整：{ durations, lanes }，键为任务 ID。",
    },
    {
      name: "defaultEdits",
      type: "CriticalPathEdits",
      defaultValue: "无调整",
      description: "非受控的初始假设调整。",
    },
    {
      name: "formatDuration",
      type: "(ms: number) => string",
      defaultValue: "分、秒",
      description: "自定义时间轴、摘要与详情中的时长格式。",
    },
    {
      name: "labels",
      type: "Partial<CriticalPathLabels>",
      defaultValue: "英文默认文案",
      description: "覆盖摘要、复位、操作提示、读屏播报、任务详情术语与状态文案。",
    },
    {
      name: "onEditsChange",
      type: "(whatIf: CriticalWhatIf) => void",
      defaultValue: "—",
      description:
        "编辑完成或复位后返回变更的 durations、lanes、当前结束时间 end、原始结束时间 baseEnd 和关键任务 ID 数组 critical。",
    },
    {
      name: "onRetry",
      type: "() => void",
      defaultValue: "—",
      description: "提供时错误态渲染重试按钮。",
    },
  ],
  accessibility: [
    "Tab 进入时间轴，左右键切换同泳道任务，上下键切换相邻泳道，Home 和 End 定位首尾任务。",
    "Enter 或空格切换任务详情，Escape 关闭。Shift 加左右键调整耗时，Alt 加上下键移动任务，R 复位。",
    "读屏软件会播报结束时间变化与关键任务，播报与任务名称文案可经 labels 本地化。加载态标记 aria-busy，错误态以 role=alert 播报；减少动态效果时直接更新位置。",
  ],
};
