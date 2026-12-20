// 本文件由 scripts/generate-registry.mjs 从组件源码生成，请勿手工修改。
"use client";

/**
 * SettleModal：带阻尼落位动效的 Dialog 视觉变体。
 *
 * 焦点陷阱、滚动锁定、触发器、关闭按钮与表单语义集中在 canonical Dialog；
 * 这里只保留 settle 动效与历史组件名，不复制第二套模态行为。
 */

import {
  Dialog,
  type DialogAlign,
  type DialogBackdrop,
  type DialogLabels,
  type DialogProps,
  type DialogSize,
  type DialogTone,
} from "@/components/ui/dialog";

export const SETTLE_MODAL_MOTION = "settle" as const;
export type SettleModalSize = DialogSize;
export type SettleModalTone = DialogTone;
export type SettleModalBackdrop = DialogBackdrop;
export type SettleModalAlign = DialogAlign;
/** SettleModal 内部文案（关闭按钮无障碍名称），经 labels 覆盖 */
export type SettleModalLabels = DialogLabels;
export type SettleModalProps = Omit<DialogProps, "motion">;
export const SettleModal = (props: SettleModalProps) => (
  <Dialog {...props} motion={SETTLE_MODAL_MOTION} popupSlot="settle-modal" />
);
