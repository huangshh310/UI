import type { ComponentProps, ReactNode } from "react";

export type ModelPullSurface = "clean" | "classic";

export type ModelPullPhase = "pulling" | "verifying" | "loading" | "ready" | "failed";

export type PullLayerKind = "weights" | "tokenizer" | "template" | "license" | "other";

export type PullLayerStatus = "waiting" | "pulling" | "verifying" | "done" | "failed";

export interface PullModel {
  name: string;
  detail?: string;
  icon?: ReactNode;
}

export interface PullLayer {
  id: string;
  label: string;
  /** 层总字节数 */
  size: number;
  /** 已下载字节数 */
  done: number;
  /** 可选分片标签，如 "1 / 3" */
  part?: string;
  kind?: PullLayerKind;
  digest?: string;
  status?: PullLayerStatus;
}

export interface ModelPullProps extends Omit<ComponentProps<"article">, "title"> {
  model: PullModel;
  layers: PullLayer[];
  phase: ModelPullPhase;
  /** 当前下载速率（bytes/s） */
  speed?: number;
  /** 剩余秒数 */
  eta?: number;
  /** 载入显存比例 0..1 */
  loaded?: number;
  /** 失败原因文案 */
  error?: string;
  onRun?: () => void;
  onRetry?: () => void;
  surface?: ModelPullSurface;
  title?: string;
}
