import type { DataSourceProps, DataStateLabels, DataStatusProps } from "@matt-ui/ui/data-state";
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

/** 组件数据模型：由使用者直接提供，或经 adapter 从自有接口数据转换 */
export interface ModelPullData {
  model: PullModel;
  layers: PullLayer[];
  phase: ModelPullPhase;
  /** 当前下载速率（bytes/s） */
  speed?: number;
  /** 剩余秒数 */
  eta?: number;
  /** 载入显存比例 0..1 */
  loaded?: number;
  /** 阶段失败时的原因文案 */
  failureReason?: string;
}

/** 组件内部生成的全部文案；含变量的文案为函数 */
export interface ModelPullLabels extends DataStateLabels {
  defaultTitle: string;
  phasePulling: string;
  phaseVerifying: string;
  phaseLoading: string;
  phaseReady: string;
  badgePulling: (pct: number) => string;
  badgeVerifying: string;
  badgeLoading: (pct: number) => string;
  badgeReady: string;
  badgeFailed: string;
  etaRemaining: (eta: string) => string;
  verifiedProgress: (verified: number, total: number) => string;
  loadingVram: string;
  runModel: string;
  retryPull: string;
  interrupted: string;
}

export interface ModelPullBaseProps
  extends Omit<ComponentProps<"article">, "title" | "children">, DataStatusProps {
  /** 卡片标题与可访问名称 */
  title?: ReactNode;
  surface?: ModelPullSurface;
  /** 覆盖字节大小格式化 */
  formatValue?: (bytes: number) => string;
  /** 覆盖下载速率格式化 */
  formatSpeed?: (bytesPerSec: number) => string;
  /** 覆盖剩余时长格式化 */
  formatEta?: (seconds: number) => string;
  /** 覆盖组件内部文案 */
  labels?: Partial<ModelPullLabels>;
  /** 就绪阶段点击运行按钮时触发；未提供时不渲染入口 */
  onRun?: (model: PullModel) => void;
}

export type ModelPullProps<TSource = ModelPullData> = ModelPullBaseProps &
  DataSourceProps<ModelPullData, TSource>;
