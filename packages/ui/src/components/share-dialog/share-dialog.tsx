"use client";

/**
 * ShareDialog：支持切换访问权限的文档分享弹窗，复制链接后按钮转为对勾并依次弹出分享渠道。
 */
import { UxElement } from "../ux-element/index.js";
import { SHARE_DIALOG_SPEC } from "./share-dialog.data.js";
import type { ShareDialogProps } from "./share-dialog.types.js";

export const ShareDialog = (props: ShareDialogProps) => (
  <UxElement spec={SHARE_DIALOG_SPEC} {...props} />
);
