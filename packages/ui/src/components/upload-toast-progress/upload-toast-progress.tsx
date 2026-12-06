"use client";

/**
 * UploadToastProgress：顶部带总进度圆环与剩余时间的悬浮上传面板，单文件独立展示进度并在失败时提供重试与折叠列表。
 */
import { UxElement } from "../ux-element/index.js";
import { UPLOAD_TOAST_PROGRESS_SPEC } from "./upload-toast-progress.data.js";
import type { UploadToastProgressProps } from "./upload-toast-progress.types.js";

export const UploadToastProgress = (props: UploadToastProgressProps) => (
  <UxElement spec={UPLOAD_TOAST_PROGRESS_SPEC} {...props} />
);
