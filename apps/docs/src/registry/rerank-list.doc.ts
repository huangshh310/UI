import type { ComponentDoc } from "./registry.types";

export const RERANK_LIST_DOC: ComponentDoc = {
  slug: "rerank-list",
  name: "Rerank List",
  category: "ai",
  registryName: "rerank-list",
  createdAt: "2026-12-19",
  description:
    "对比检索片段的相似度和重排后的相关性。支持 data / adapter 适配、加载/空/错误状态、排名变化回放、片段原文查看与 Top K 调节。",
  usage: `import { RerankList, type RerankQuery } from "@/components/ui/rerank-list";

interface RetrievalBatch {
  id: string;
  question: string;
  hits: { docId: string; title: string; dense: number; rerank: number }[];
}

const toQueries = (batches: RetrievalBatch[]): RerankQuery[] =>
  batches.map((b) => ({
    id: b.id,
    query: b.question,
    chunks: b.hits.map((h) => ({
      id: h.docId,
      title: h.title,
      similarity: h.dense,
      relevance: h.rerank,
    })),
  }));

export function RerankPanel({ batches, isLoading, error, refetch, topK, setTopK }: {
  batches?: RetrievalBatch[];
  isLoading: boolean;
  error?: string;
  refetch: () => void;
  topK: number;
  setTopK: (value: number) => void;
}) {
  return (
    <RerankList
      data={batches}
      adapter={toQueries}
      status={isLoading ? "loading" : error ? "error" : undefined}
      error={error}
      onRetry={refetch}
      topK={topK}
      onTopKChange={(next) => setTopK(next)}
    />
  );
}`,
  specimens: [
    {
      slug: "basic",
      name: "从向量检索到提示词",
      description:
        "三组问题依次播放。灰色条表示相似度，蓝色条表示已计算的相关性。暂停后可切换问题，点击片段查看原文与两次排名。",
      file: "rerank-list/basic.tsx",
    },
    {
      slug: "states",
      name: "数据状态 · 加载、空、错误与成功",
      description:
        "status 驱动结果区域的加载骨架、空态与带重试的错误态；模型标题栏在各状态下保持可见。",
      file: "rerank-list/states.tsx",
      directory: false,
    },
    {
      slug: "adapter",
      name: "Adapter · 接入检索后端响应",
      description:
        "通过 adapter 将自有检索接口结构转换为 RerankQuery[]，同时演示 formatValue 与 labels 覆盖。",
      file: "rerank-list/adapter.tsx",
      directory: false,
    },
    {
      slug: "classic",
      name: "Classic · 查看最终排名",
      description:
        "以浅底和圆角标签区分问题与结果。默认展示入选的两条片段，点击播放可回看评分过程。",
      file: "rerank-list/classic.tsx",
      directory: false,
    },
    {
      slug: "extensions",
      name: "调整 Top K 并复核入选依据",
      description:
        "使用加减按钮调整进入提示词的片段数量。展开片段查看评分依据，超过十条时可在列表内滚动。",
      file: "rerank-list/extensions.tsx",
      directory: false,
    },
  ],
  api: [
    {
      name: "data",
      type: "readonly RerankQuery[] | TSource",
      defaultValue: "—",
      description: "问题与候选片段列表；缺省或为空时进入空态。",
    },
    {
      name: "adapter",
      type: "(source: TSource) => readonly RerankQuery[]",
      defaultValue: "—",
      description: "将自有检索接口结构转换为 RerankQuery[]。",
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
      name: "model",
      type: "RerankModel",
      defaultValue: "Reranker",
      description: "模型名称 name、副标题 subtitle 与生成像素标识的 id。",
    },
    {
      name: "topK",
      type: "number",
      defaultValue: "—",
      description: "受控的入选片段数量；问题自身的 topK 优先于此值。",
    },
    {
      name: "defaultTopK",
      type: "number",
      defaultValue: "3",
      description: "非受控的初始入选片段数量。",
    },
    {
      name: "page",
      type: "number",
      defaultValue: "—",
      description: "受控的当前问题索引。",
    },
    {
      name: "defaultPage",
      type: "number",
      defaultValue: "0",
      description: "非受控的初始问题索引。",
    },
    {
      name: "expandedId",
      type: "string | null",
      defaultValue: "—",
      description: "受控的当前展开片段 ID。",
    },
    {
      name: "defaultExpandedId",
      type: "string | null",
      defaultValue: "null",
      description: "非受控的初始展开片段 ID。",
    },
    {
      name: "autoPlay",
      type: "boolean",
      defaultValue: "true",
      description: "是否自动逐条播放重排过程。",
    },
    {
      name: "surface",
      type: '"clean" | "classic"',
      defaultValue: '"clean"',
      description: "选择简洁或经典外观。",
    },
    {
      name: "formatValue",
      type: "(value: number) => string",
      defaultValue: "保留两位小数",
      description: "覆盖相似度与相关性分数的展示格式。",
    },
    {
      name: "labels",
      type: "Partial<RerankListLabels>",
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
      name: "onTopKChange",
      type: "(topK: number, query: RerankQuery) => void",
      defaultValue: "—",
      description: "提供时结果区显示数量调节按钮并回调新值与当前问题。",
    },
    {
      name: "onPageChange",
      type: "(page: number, query: RerankQuery) => void",
      defaultValue: "—",
      description: "切换问题时回调新索引与对应问题。",
    },
    {
      name: "onExpandedIdChange",
      type: "(id: string | null, chunk?: RerankChunk) => void",
      defaultValue: "—",
      description: "展开或收起片段详情时触发。",
    },
  ],
  accessibility: [
    "Tab 进入列表，↑ 和 ↓ 按当前排名导航，Home 和 End 跳至首尾。Enter 或空格展开详情，Escape 收起。",
    "悬停或聚焦列表时暂缓播放。展开详情会暂停重排，点击播放继续。启用减少动态效果时直接显示最终结果。",
    "加载态标记 aria-busy，错误态以 role=alert 播报；读屏软件可读取片段来源、得分、排名变化和入选状态。",
  ],
};
