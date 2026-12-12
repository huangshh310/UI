/**
 * VoiceRecorder 的类型定义：录音输入流程组件的公开契约。
 */
import type { ComponentProps, RefObject } from "react";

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

export interface VoiceRecorderProps extends Omit<ComponentProps<"div">, "children"> {
  /** 录音流程状态：idle 待录音、recording 录音中、error 出错 */
  state: VoiceRecorderState;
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
  /** 错误文案；error 状态缺省为「录音失败，请重试」 */
  errorMessage?: string;
  /** 取消按钮回调（idle 态按钮禁用不触发） */
  onCancel?: () => void;
  /** 确认按钮回调（idle/error 态按钮禁用不触发） */
  onConfirm?: () => void;
  /** 波形竖条数量，默认 40 */
  barCount?: number;
  /** 取消按钮的无障碍标签，默认「取消录音」 */
  cancelLabel?: string;
  /** 确认按钮的无障碍标签，默认「确认录音」 */
  confirmLabel?: string;
}
