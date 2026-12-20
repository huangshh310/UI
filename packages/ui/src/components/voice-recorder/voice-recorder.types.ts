/**
 * VoiceRecorder 的类型定义：录音输入流程组件的公开契约。
 */
import type { ComponentProps, ReactNode, RefObject } from "react";

/** 录音流程的三态 */
export type VoiceRecorderState = "idle" | "recording" | "error";

/**
 * 电平缓冲：按时间先后追加的归一化电平（0~1），最新值在数组末尾。
 * 波形从末尾取最近 N 个值绘制右对齐流动窗口。
 */
export type VoiceLevels = readonly number[];

/** useVoiceLevels 返回的电平环形缓冲引用（可变引用，绕过 React 渲染直通 DOM） */
export interface VoiceLevelsRef {
  /** 环形缓冲数组引用，最新电平在末尾；rAF 循环读取，不走 React state */
  levelsRef: RefObject<number[]>;
}

/** VoiceRecorder 内部生成的全部文案 */
export interface VoiceRecorderLabels {
  /** 待录音状态文案 */
  idle: string;
  /** 录音中状态文案；参数为已格式化的时长文本 */
  recording: (duration: string) => string;
  /** error 态未提供 error / errorMessage 时的默认错误文案 */
  error: string;
  /** 取消按钮的无障碍标签 */
  cancel: string;
  /** 确认按钮的无障碍标签 */
  confirm: string;
}

export interface VoiceRecorderProps extends Omit<ComponentProps<"div">, "children"> {
  /** 受控录音流程状态：idle 待录音、recording 录音中、error 出错 */
  state?: VoiceRecorderState;
  /** 非受控初始录音状态，默认 idle */
  defaultState?: VoiceRecorderState;
  /** 录音状态变化时触发 */
  onStateChange?: (state: VoiceRecorderState) => void;
  /**
   * 外部持有的麦克风流。提供时组件内部用 AnalyserNode 分析实时电平；
   * 组件永不自行调用 getUserMedia——权限请求是使用方的事。
   */
  stream?: MediaStream | null;
  /**
   * 注入的电平数组（0~1，按时间先后追加，最新在末尾）。
   * 注入优先于 stream 内部分析：UI 库不该强行接管麦克风流，
   * 宿主有自己的采样管线时（降噪、转写）直接喂电平即可。
   */
  levels?: VoiceLevels;
  /**
   * 受控的已录音时长（毫秒）。缺省时组件在 recording 期间内部走字计时。
   */
  elapsedMs?: number;
  /** 表单禁用态：禁用全部操作按钮 */
  disabled?: boolean;
  /** 表单必填态：向辅助技术标记 aria-required */
  required?: boolean;
  /** 表单只读态：阻止取消与确认操作并标记 aria-readonly */
  readOnly?: boolean;
  /** 错误提示内容；提供时进入错误态，以 role="alert" 播报并标记 aria-invalid */
  error?: ReactNode;
  /** 错误文案（兼容属性，优先读取 error）；缺省为 labels.error */
  errorMessage?: string;
  /** 取消按钮回调；未提供时不渲染取消按钮 */
  onCancel?: () => void;
  /** 确认按钮回调；未提供时不渲染确认按钮 */
  onConfirm?: () => void;
  /** 波形竖条数量，默认 40 */
  barCount?: number;
  /** 覆盖时长格式化，默认 formatVoiceDuration */
  formatDuration?: (ms: number) => string;
  /** 覆盖组件内部文案 */
  labels?: Partial<VoiceRecorderLabels>;
  /** 取消按钮的无障碍标签（兼容属性，优先于 labels.cancel） */
  cancelLabel?: string;
  /** 确认按钮的无障碍标签（兼容属性，优先于 labels.confirm） */
  confirmLabel?: string;
}
