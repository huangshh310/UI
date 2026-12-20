import type { ComponentDoc } from "./registry.types";

export const DEEP_RESEARCH_PROGRESS_DOC: ComponentDoc = {
  slug: "deep-research-progress",
  name: "Deep Research Progress",
  category: "ai",
  registryName: "deep-research-progress",
  createdAt: "2026-12-14",
  description:
    "查看已读来源与报告章节的引用关系。数据由使用者提供并可经 adapter 转换，支持选中来源查看原文、按章节深入研究、加载 / 空 / 错误状态与文案覆盖。",
  usage: `import {
  DeepResearchProgress,
  type DeepResearchProgressData,
} from "@/components/ui/deep-research-progress";

interface ResearchJobResponse {
  prompt: string;
  elapsedSec: number;
  state: "running" | "done" | "stopped";
  pages: { id: string; title: string; host: string; status: "queued" | "reading" | "read" | "skipped" }[];
  chapters: { id: string; title: string; status: "queued" | "writing" | "done"; words?: number; refs?: string[] }[];
}

const toResearch = (res: ResearchJobResponse): DeepResearchProgressData => ({
  question: res.prompt,
  elapsed: res.elapsedSec,
  phase: res.state,
  sources: res.pages.map((p) => ({ id: p.id, title: p.title, domain: p.host, status: p.status })),
  sections: res.chapters.map((c) => ({
    id: c.id,
    title: c.title,
    status: c.status,
    words: c.words,
    cites: c.refs,
  })),
});

export function ResearchPanel({ response, isLoading, error, refetch, onStop, onDeeper, onOpen }: {
  response?: ResearchJobResponse;
  isLoading: boolean;
  error?: string;
  refetch: () => void;
  onStop: () => void;
  onDeeper: (sectionId: string) => void;
  onOpen: () => void;
}) {
  return (
    <DeepResearchProgress
      title="研究智能体"
      data={response}
      adapter={toResearch}
      status={isLoading ? "loading" : error ? "error" : undefined}
      error={error}
      onRetry={refetch}
      onStop={onStop}
      onDeeper={onDeeper}
      onOpen={onOpen}
    />
  );
}`,
  specimens: [
    {
      slug: "basic",
      name: "研究订阅产品的定价方式",
      description:
        "查看已读来源与报告章节的引用关系。选中来源查看原文，指定章节深入研究或暂停当前任务。",
      file: "deep-research-progress/basic.tsx",
    },
    {
      slug: "states",
      name: "数据状态 · 加载、空、错误与成功",
      description:
        "status 驱动加载骨架、空态与带重试按钮的错误态，顶部智能体框架信息在各状态下保持可见。",
      file: "deep-research-progress/states.tsx",
      directory: false,
    },
    {
      slug: "adapter",
      name: "Adapter · 接入自有接口结构",
      description:
        "data 直接传入后端任务响应，经 adapter 转换为 DeepResearchProgressData，并演示 formatValue 与 labels 覆盖。",
      file: "deep-research-progress/adapter.tsx",
      directory: false,
    },
  ],
  api: [
    {
      name: "data",
      type: "DeepResearchProgressData | TSource",
      defaultValue: "—",
      description:
        "研究数据：question、sources、sections，可选 agent、elapsed、phase；缺省或为空时进入空态。",
    },
    {
      name: "adapter",
      type: "(source: TSource) => DeepResearchProgressData",
      defaultValue: "—",
      description: "将自有接口结构转换为 DeepResearchProgressData；提供时 data 可为任意类型。",
    },
    {
      name: "status",
      type: '"loading" | "empty" | "error" | "success"',
      defaultValue: "按 data 推导",
      description: "数据状态；省略时有来源或章节为 success，否则为 empty。",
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
      defaultValue: "—",
      description: "覆盖顶部标题文案，在非成功态保持可见。",
    },
    {
      name: "agent",
      type: "ResearchAgent",
      defaultValue: "—",
      description: "框架级研究者信息（id、name、icon、model、logo），在非成功态保持可见。",
    },
    {
      name: "phase",
      type: '"running" | "done" | "stopped"',
      defaultValue: 'data.phase ?? "running"',
      description: "研究任务执行阶段，决定耗时展示、动作按钮和连线动效。",
    },
    {
      name: "elapsed",
      type: "number",
      defaultValue: "data.elapsed ?? 0",
      description: "已运行秒数。",
    },
    {
      name: "rows",
      type: "number",
      defaultValue: "4",
      description: "来源列表最少展示的行数。",
    },
    {
      name: "activeSourceId",
      type: "string | null",
      defaultValue: "—",
      description: "受控的当前聚焦来源 ID，null 表示无选中。",
    },
    {
      name: "defaultActiveSourceId",
      type: "string | null",
      defaultValue: "null",
      description: "非受控的初始聚焦来源 ID。",
    },
    {
      name: "formatValue",
      type: "(value: number) => string",
      defaultValue: "Intl.NumberFormat",
      description: "覆盖字数与引用计数的数值格式。",
    },
    {
      name: "formatDuration",
      type: "(seconds: number) => string",
      defaultValue: "m:ss",
      description: "覆盖顶部运行耗时格式。",
    },
    {
      name: "labels",
      type: "Partial<DeepResearchProgressLabels>",
      defaultValue: "中文默认文案",
      description: "覆盖组件内部可见文案及数据状态文案。",
    },
    {
      name: "onRetry",
      type: "() => void",
      defaultValue: "—",
      description: "提供时错误态渲染重试按钮。",
    },
    {
      name: "onActiveSourceIdChange",
      type: "(sourceId: string | null) => void",
      defaultValue: "—",
      description: "当前聚焦来源变化时触发。",
    },
    {
      name: "onSourceSelect",
      type: "(source: ResearchSource) => void",
      defaultValue: "—",
      description: "点击选中来源条目时回调原始来源对象。",
    },
    {
      name: "onStop",
      type: "() => void",
      defaultValue: "—",
      description: "运行中提供时渲染停止按钮，点击触发。",
    },
    {
      name: "onDeeper",
      type: "(sectionId: string) => void",
      defaultValue: "—",
      description: "运行中提供时为未完成章节渲染深入研究按钮，回调章节 ID。",
    },
    {
      name: "onOpen",
      type: "() => void",
      defaultValue: "—",
      description: "完成后提供时渲染打开报告按钮，点击触发。",
    },
  ],
  accessibility: [
    "上下键和 Home、End 在来源间移动，Enter 固定来源卡片，Escape 关闭。",
    "加载态标记 aria-busy，错误态以 role=alert 播报并支持重试。",
    "读屏实时播报研究进度，prefers-reduced-motion 开启时停止流动连线动画。",
  ],
};
