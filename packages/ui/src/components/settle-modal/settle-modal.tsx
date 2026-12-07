"use client";

/**
 * SettleModal：带阻尼落位动效的 Dialog 视觉变体。
 *
 * 焦点陷阱、滚动锁定、触发器、关闭按钮与表单语义集中在 canonical Dialog；
 * 这里只保留 settle 动效与历史组件名，不复制第二套模态行为。
 */
import { Dialog } from "../dialog/index.js";
import type { SettleModalProps } from "./settle-modal.types.js";
import { SETTLE_MODAL_MOTION } from "./settle-modal.variants.js";

export const SettleModal = (props: SettleModalProps) => (
  <Dialog {...props} motion={SETTLE_MODAL_MOTION} popupSlot="settle-modal" />
);
