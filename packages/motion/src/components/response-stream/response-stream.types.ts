import type { DataSourceProps, DataStateLabels, DataStatusProps } from "@matt-ui/ui/data-state";
import type { ComponentProps } from "react";

export type ResponseStreamStatus = "streaming" | "stopped" | "failed" | "done";

export type ResponseStreamSurface = "clean" | "classic";

export type ResponseSteerKind = "steer" | "queued";

export type ResponseFeedback = "up" | "down" | null;

export type ResponseStreamFormatUnit = "seconds" | "tokens" | "rate";

export interface ResponseSteer {
  id: string;
  text: string;
  kind: ResponseSteerKind;
}

export interface ResponseBend {
  at: number;
  text?: string;
}

export interface ResponseAgent {
  id: string;
  name: string;
  color?: string;
}

export interface ResponseMeta {
  tokens?: number;
  ms?: number;
}

/** 组件数据模型：由使用者直接提供，或经 adapter 从自有接口数据转换 */
export interface ResponseStreamData {
  text: string;
  streamStatus?: ResponseStreamStatus;
  error?: string;
  steer?: readonly ResponseSteer[];
  bends?: readonly ResponseBend[];
  agent?: ResponseAgent;
  meta?: ResponseMeta;
}

export interface ResponseStreamLabels extends DataStateLabels {
  generating: string;
  articleAriaLabel: (agentName: string) => string;
  announcedStopped: string;
  announcedFailed: (error?: string) => string;
  announcedDone: string;
  steerListAriaLabel: string;
  steerBadge: string;
  nextQueuedBadge: string;
  queuedBadge: string;
  removeSteer: (text: string) => string;
  collapseSteers: string;
  moreSteers: (count: number) => string;
  bendDefault: string;
  bendPrefix: (text: string) => string;
  bendAriaLabel: (text: string) => string;
  copyCode: string;
  codeCopied: string;
  steerInputPlaceholder: string;
  steerInputAriaLabel: string;
  sendSteer: string;
  addToQueue: string;
  closeSteerInput: string;
  stop: string;
  addInstruction: string;
  stopped: string;
  continue: string;
  dismiss: string;
  helpful: string;
  unhelpful: string;
  copyResponse: string;
  responseCopied: string;
  regenerate: string;
  tokensUnit: string;
  rateUnit: string;
}

export interface ResponseStreamBaseProps
  extends Omit<ComponentProps<"article">, "children" | "onCopy">, DataStatusProps {
  /** 覆盖回答生成生命周期状态（优先于 data.streamStatus） */
  streamStatus?: ResponseStreamStatus;
  /** 覆盖回答者信息（优先于 data.agent；在加载/空/错误态也保持标题可见） */
  agent?: ResponseAgent;
  /** 是否在完成态/流式态显示 tok/s 速率 */
  showRate?: boolean;
  surface?: ResponseStreamSurface;
  /** 焦点不在输入框内时是否允许按 Esc 停止生成 */
  escToStop?: boolean;
  /** 受控反馈值 */
  feedback?: ResponseFeedback;
  /** 非受控初始反馈值 */
  defaultFeedback?: ResponseFeedback;
  /** 反馈变化回调 */
  onFeedbackChange?: (value: ResponseFeedback) => void;
  /** 反馈回调（与 onFeedbackChange 等价，提供任一时渲染反馈按钮） */
  onFeedback?: (value: ResponseFeedback) => void;
  /** 覆盖耗时、token 数与速率的数值格式 */
  formatValue?: (value: number, unit: ResponseStreamFormatUnit) => string;
  /** 覆盖组件内部全部文案 */
  labels?: Partial<ResponseStreamLabels>;
  onStop?: () => void;
  onContinue?: () => void;
  onDismiss?: () => void;
  onRemoveSteer?: (id: string) => void;
  onSteer?: (text: string, kind: ResponseSteerKind) => void;
  onCopy?: (text: string) => void;
  onRegenerate?: () => void;
}

export type ResponseStreamProps<TSource = ResponseStreamData> = ResponseStreamBaseProps &
  DataSourceProps<ResponseStreamData, TSource>;
