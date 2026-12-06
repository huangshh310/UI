"use client";

/**
 * FileDropUpload：多文件拖拽上传区，拖入时虚线边框游动扩张，列表独立显示进度并支持失败任务重试。
 */
import { UxElement } from "../ux-element/index.js";
import { FILE_DROP_UPLOAD_SPEC } from "./file-drop-upload.data.js";
import type { FileDropUploadProps } from "./file-drop-upload.types.js";

export const FileDropUpload = (props: FileDropUploadProps) => (
  <UxElement spec={FILE_DROP_UPLOAD_SPEC} {...props} />
);
