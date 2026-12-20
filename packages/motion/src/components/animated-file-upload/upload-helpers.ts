/**
 * AnimatedFileUpload 文件格式化、默认文案、校验与预览链接辅助函数。
 */
import type { AnimatedFileUploadLabels } from "./animated-file-upload.types.js";

export const DEFAULT_ANIMATED_FILE_UPLOAD_LABELS: AnimatedFileUploadLabels = {
  defaultLabel: "拖拽文件到此处，或点击浏览",
  defaultDescription: "支持图片、文档或代码片段",
  dropRelease: "松开以添加文件",
  browse: "选择文件",
  fileInput: "选择要上传的文件",
  maxSizeBadge: (size) => `单文件 ≤ ${size}`,
  maxFilesBadge: (count) => `最多 ${count} 份`,
  selectedSummary: (count, totalSize) => `已选文件 (${count}) · ${totalSize}`,
  clearAll: "清空",
  statusUploading: (progress) => `上传中 ${progress}%`,
  statusSuccess: "已上传",
  statusReady: "已就绪",
  statusError: "上传失败",
  retryItem: (name) => `重试 ${name}`,
  removeItem: (name) => `移除 ${name}`,
  invalidTypeError: (name) => `${name} 类型不受支持`,
  maxSizeError: (name, maxSize) => `${name} 超过 ${maxSize} 限制`,
  maxFilesError: (maxFiles) => `最多只能上传 ${maxFiles} 个文件`,
};

export const formatFileSize = (bytes: number): string => {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
};

const matchesRule = (file: File, rule: string): boolean => {
  const token = rule.trim().toLowerCase();
  if (!token || token === "*/*") return true;
  if (token.startsWith(".")) return file.name.toLowerCase().endsWith(token);
  if (token.endsWith("/*")) return file.type.toLowerCase().startsWith(token.slice(0, -1));
  return file.type.toLowerCase() === token;
};

export const matchesAccept = (file: File, accept?: string): boolean => {
  if (!accept) return true;
  return accept.split(",").some((rule) => matchesRule(file, rule));
};

export const createPreviewUrl = (file: File): string | undefined => {
  if (!file.type.startsWith("image/") || typeof URL.createObjectURL !== "function")
    return undefined;
  return URL.createObjectURL(file);
};

export const revokePreviewUrl = (url?: string) => {
  if (url && typeof URL.revokeObjectURL === "function") URL.revokeObjectURL(url);
};

export interface ValidateFilesOptions {
  accept?: string;
  maxSize?: number;
  maxFiles?: number;
  formatSize: (bytes: number) => string;
  labels: Pick<AnimatedFileUploadLabels, "invalidTypeError" | "maxSizeError" | "maxFilesError">;
}

export const validateFiles = (
  incoming: File[],
  existingCount: number,
  options: ValidateFilesOptions,
): { accepted: File[]; errors: string[] } => {
  const accepted: File[] = [];
  const errors: string[] = [];

  for (const file of incoming) {
    if (!matchesAccept(file, options.accept)) {
      errors.push(options.labels.invalidTypeError(file.name));
    } else if (options.maxSize !== undefined && file.size > options.maxSize) {
      errors.push(options.labels.maxSizeError(file.name, options.formatSize(options.maxSize)));
    } else if (
      options.maxFiles !== undefined &&
      existingCount + accepted.length >= options.maxFiles
    ) {
      errors.push(options.labels.maxFilesError(options.maxFiles));
    } else {
      accepted.push(file);
    }
  }

  return { accepted, errors };
};
