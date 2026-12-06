/**
 * SettleModal 的兼容类型：行为类型由 canonical Dialog 定义，这里隐藏内部 motion 参数。
 */
import type {
  DialogAlign,
  DialogBackdrop,
  DialogProps,
  DialogSize,
  DialogTone,
} from "../dialog/index.js";

export type SettleModalSize = DialogSize;
export type SettleModalTone = DialogTone;
export type SettleModalBackdrop = DialogBackdrop;
export type SettleModalAlign = DialogAlign;
export type SettleModalProps = Omit<DialogProps, "motion">;
