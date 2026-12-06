"use client";

/**
 * ConfirmModal：不可撤销操作的二次确认弹窗，点击删除时垃圾桶掀盖吞入文件后合盖收起，兼顾安全与反馈。
 */
import { UxElement } from "../ux-element/index.js";
import { CONFIRM_MODAL_SPEC } from "./confirm-modal.data.js";
import type { ConfirmModalProps } from "./confirm-modal.types.js";

export const ConfirmModal = (props: ConfirmModalProps) => (
  <UxElement spec={CONFIRM_MODAL_SPEC} {...props} />
);
