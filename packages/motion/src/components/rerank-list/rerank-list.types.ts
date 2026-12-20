import type { DataSourceProps, DataStateLabels, DataStatusProps } from "@matt-ui/ui/data-state";
import type { ComponentProps, ReactNode } from "react";

export type RerankListSurface = "clean" | "classic";

export interface RerankChunk {
  id: string;
  title: string;
  snippet?: string;
  source?: { name: string; logo?: ReactNode };
  similarity: number;
  relevance: number;
  reason?: string;
}

export interface RerankQuery {
  id: string;
  query: string;
  chunks: readonly RerankChunk[];
  topK?: number;
}

export type RerankListData = readonly RerankQuery[];

export interface RerankModel {
  id: string;
  name: string;
  subtitle?: string;
}

export interface RerankListLabels extends DataStateLabels {
  modelSubtitle: string;
  noChunks: string;
  topKPrefix: string;
  intoPrompt: string;
  recalled: (count: number) => string;
  reranking: (step: number, count: number) => string;
  pause: string;
  play: string;
  chunkCount: (count: number) => string;
  decreaseTopK: string;
  increaseTopK: string;
  similarity: string;
  relevance: string;
  previousQuery: string;
  nextQuery: string;
  cutoffSelected: string;
  cutoffEmpty: string;
  listAriaLabel: (query: string) => string;
  announcedSelected: (titles: string) => string;
  announcedEmpty: string;
  detailAriaLabel: (title: string) => string;
  rank: (rank: number) => string;
  reason: string;
  rankUp: (delta: number) => string;
  rankDown: (delta: number) => string;
  included: string;
  excluded: string;
}

export interface RerankListBaseProps
  extends Omit<ComponentProps<"div">, "children">, DataStatusProps {
  /** 兼容旧用法的问题列表；推荐使用 data + adapter */
  queries?: readonly RerankQuery[];
  model?: RerankModel;
  /** 受控的入选片段数 */
  topK?: number;
  /** 非受控的初始入选片段数 */
  defaultTopK?: number;
  /** 调节入选片段数回调；提供时显示加减控制 */
  onTopKChange?: (topK: number, query: RerankQuery) => void;
  /** 受控的当前问题索引 */
  page?: number;
  /** 非受控的初始问题索引 */
  defaultPage?: number;
  /** 切换问题时触发 */
  onPageChange?: (page: number, query: RerankQuery) => void;
  /** 受控的展开片段 ID */
  expandedId?: string | null;
  /** 非受控的初始展开片段 ID */
  defaultExpandedId?: string | null;
  /** 展开或收起片段详情时触发 */
  onExpandedIdChange?: (id: string | null, chunk?: RerankChunk) => void;
  autoPlay?: boolean;
  surface?: RerankListSurface;
  /** 覆盖相似度与相关性分数格式化 */
  formatValue?: (value: number) => string;
  /** 覆盖组件内部全部文案 */
  labels?: Partial<RerankListLabels>;
}

export type RerankListProps<TSource = RerankListData> = RerankListBaseProps &
  DataSourceProps<RerankListData, TSource>;
