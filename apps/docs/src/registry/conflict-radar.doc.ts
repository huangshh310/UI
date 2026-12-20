import type { ComponentDoc } from "./registry.types";

export const CONFLICT_RADAR_DOC: ComponentDoc = {
  slug: "conflict-radar",
  name: "Conflict Radar",
  description:
    "每个智能体一列、每个文件一行的并行编辑雷达：数据由使用者提供并可经 adapter 转换，重叠编辑标为冲突并连线，支持加载 / 空 / 错误态、方案对比与合并回调。",
  category: "ai",
  registryName: "conflict-radar",
  createdAt: "2026-12-14",
  usage: `import { ConflictRadar, type ConflictRadarData } from "@/components/ui/conflict-radar";

interface BranchRunResponse {
  workers: { id: string; name: string; done: boolean }[];
  diffs: { path: string; workerId: string; from: number; to: number; summary?: string }[];
}

const toRadarData = (res: BranchRunResponse): ConflictRadarData => ({
  agents: res.workers.map((w) => ({ id: w.id, name: w.name, status: w.done ? "done" : "running" })),
  files: res.diffs.map((d) => ({
    path: d.path,
    edits: [{ agentId: d.workerId, lines: [d.from, d.to], summary: d.summary }],
  })),
});

export function Branches({ response, isLoading, error, refetch, merged, onMerge }: {
  response?: BranchRunResponse;
  isLoading: boolean;
  error?: string;
  refetch: () => void;
  merged: boolean;
  onMerge: (resolved: Record<string, string>) => void;
}) {
  return (
    <ConflictRadar
      data={response}
      adapter={toRadarData}
      status={isLoading ? "loading" : error ? "error" : undefined}
      error={error}
      onRetry={refetch}
      merged={merged}
      onMerge={onMerge}
    />
  );
}`,
  specimens: [
    {
      slug: "basic",
      name: "并行编辑、冲突与合并",
      description:
        "三个智能体各自在分支上写入，行号重叠标为冲突并以横线连接冲突列；选定方案后显示 Kept 徽章，全部选定且完成后触发外部合并回调。",
      file: "conflict-radar/basic.tsx",
    },
    {
      slug: "states",
      name: "数据状态 · 加载、空、错误与成功",
      description:
        "status 驱动数据区域的加载骨架、空态与带重试的错误态；顶栏标题在非成功态保持可见。",
      file: "conflict-radar/states.tsx",
      directory: false,
    },
    {
      slug: "adapter",
      name: "Adapter · 接入自有接口与中文文案覆盖",
      description:
        "直接传入后端分支运行响应，经 adapter 转换为 ConflictRadarData，并通过 labels 覆盖全部内部文案。",
      file: "conflict-radar/adapter.tsx",
      directory: false,
    },
  ],
  api: [
    {
      name: "data",
      type: "ConflictRadarData | TSource",
      defaultValue: "—",
      description: "包含 agents 与 files 的并行编辑数据；缺省或均为空数组时进入空态。",
    },
    {
      name: "adapter",
      type: "(source: TSource) => ConflictRadarData",
      defaultValue: "—",
      description: "把自有接口数据转换为 ConflictRadarData；提供时 data 可以是任意结构。",
    },
    {
      name: "status",
      type: '"loading" | "empty" | "error" | "success"',
      defaultValue: "按 data 推导",
      description: "数据状态；省略时按数据是否为空自动推导。",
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
      defaultValue: "labels.title",
      description: "顶栏标题。",
    },
    {
      name: "resolved",
      type: "Record<string, string>",
      defaultValue: "—",
      description: "受控的每文件选定方案映射（path -> agentId）。",
    },
    {
      name: "defaultResolved",
      type: "Record<string, string>",
      defaultValue: "{}",
      description: "非受控的初始选定方案映射。",
    },
    {
      name: "onResolvedChange",
      type: "(resolved: Record<string, string>) => void",
      defaultValue: "—",
      description: "选定方案映射变化时触发。",
    },
    {
      name: "onResolve",
      type: "(path: string, agentId: string) => void",
      defaultValue: "—",
      description: "在方案 radio group 中选定某个智能体的方案时回调。",
    },
    {
      name: "focusedPath",
      type: "string | null",
      defaultValue: "—",
      description: "受控的当前聚焦冲突文件路径。",
    },
    {
      name: "defaultFocusedPath",
      type: "string | null",
      defaultValue: "null",
      description: "非受控的初始聚焦冲突文件路径。",
    },
    {
      name: "onFocusedPathChange",
      type: "(path: string | null) => void",
      defaultValue: "—",
      description: "当前聚焦的冲突文件变化时回调。",
    },
    {
      name: "merged",
      type: "boolean",
      defaultValue: "false",
      description: "是否已完成合并；由外部合并状态控制，组件不在内部模拟成功。",
    },
    {
      name: "onMerge",
      type: "(resolved: Record<string, string>) => void",
      defaultValue: "—",
      description: "点击合并按钮时回调当前已选方案；未提供时不渲染合并按钮。",
    },
    {
      name: "labels",
      type: "Partial<ConflictRadarLabels>",
      defaultValue: "默认文案",
      description: "覆盖组件内部文案（表头、图例、单元格状态、方案区、合并按钮与状态文案等）。",
    },
  ],
  accessibility: [
    "网格是 role=table：智能体为 columnheader（读屏播报状态、模型、分支与计数），文件与编辑带 sr-only 文本说明改动的行号与重叠对象。",
    "冲突与选定以文字命名，不依赖颜色；加载态标记 aria-busy，错误态以 role=alert 播报。",
    "冲突行是 aria-pressed 按钮，Enter / Space 或聚焦即带入下方比较区；方案为 role=radiogroup 的 radio 按钮。",
    "比较区是 aria-live=polite 的 live region，聚焦下一个冲突时播报其方案。",
    "扫光与过渡遵循 prefers-reduced-motion；窄容器（<440px）隐藏目录与智能体名、图例移至表格下方。",
  ],
};
