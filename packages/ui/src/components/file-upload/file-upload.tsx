"use client";

/**
 * FileUpload：文件拖放上传区在文件落入后触发环形进度加载，上传完成后自动弹出绿色对勾反馈。
 */
import { UxElement } from "../ux-element/index.js";
import { FILE_UPLOAD_SPEC } from "./file-upload.data.js";
import type { FileUploadProps } from "./file-upload.types.js";

export const FileUpload = (props: FileUploadProps) => (
  <UxElement spec={FILE_UPLOAD_SPEC} {...props} />
);
