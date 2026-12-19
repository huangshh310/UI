import type { ComponentProps, ReactNode } from "react";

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

export interface RerankModel {
  id: string;
  name: string;
  subtitle?: string;
}

export interface RerankListProps extends Omit<ComponentProps<"div">, "children"> {
  queries: readonly RerankQuery[];
  model?: RerankModel;
  topK?: number;
  autoPlay?: boolean;
  surface?: "clean" | "classic";
  onTopKChange?: (topK: number, query: RerankQuery) => void;
}
