/**
 * SettleModal 的兼容类型：行为类型由 canonical Dialog 定义，这里隐藏内部 motion 参数。
 */
import type {
  DialogAlign,
  DialogBackdrop,
  DialogLabels,
  DialogProps,
  DialogSize,
  DialogTone,
} from "../dialog/index.js";

export type SettleModalSize = DialogSize;
export type SettleModalTone = DialogTone;
export type SettleModalBackdrop = DialogBackdrop;
export type SettleModalAlign = DialogAlign;
/** SettleModal 内部文案（关闭按钮无障碍名称），经 labels 覆盖 */
export type SettleModalLabels = DialogLabels;
export type SettleModalProps = Omit<DialogProps, "motion">;
