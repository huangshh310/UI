import type { DropzoneItem, DropzoneLabels } from "./dropzone.types.js";

export const DEFAULT_MAX_SIZE = 25 * 1024 * 1024;

export const DEFAULT_DROPZONE_LABELS: DropzoneLabels = {
  title: "文件上传",
  dropLead: "拖拽文件到此处，或",
  browse: "浏览本地文件",
  dropActive: "松开即可添加文件",
  defaultHint: (acceptText, maxSizeText) => {
    const parts: string[] = [];
    if (acceptText) parts.push(`支持 ${acceptText}`);
    else parts.push("支持 PDF、PNG、JPG 等常见格式");
    if (maxSizeText) parts.push(`单文件上限 ${maxSizeText}`);
    return parts.join(" · ");
  },
  listAriaLabel: "上传文件列表",
  inputAriaLabel: "选择要上传的文件",
  statusReady: (sizeText) => `${sizeText} · 等待上传`,
  statusUploading: (uploadedText, totalText, etaText) =>
    `${uploadedText} / ${totalText} · ${etaText}`,
  etaStarting: "即将开始",
  etaAlmostDone: "即将完成",
  etaSeconds: (seconds) => `剩余 ${seconds} 秒`,
  uploadFailed: "上传失败，请重试",
  tooLargeError: (maxSizeText) => `文件过大，超出上限 ${maxSizeText}`,
  invalidTypeError: (acceptText) => `不支持该格式，仅支持 ${acceptText}`,
  tooManyFilesError: (maxFiles) => `最多上传 ${maxFiles} 个文件`,
  retryItem: (name) => `重试 ${name}`,
  removeItem: (name) => `移除 ${name}`,
  emptySummary: "暂无文件",
  uploadingSummary: (active, total, uploadedText, totalText) =>
    `正在上传 ${active} / ${total} · ${uploadedText} / ${totalText}`,
  allDoneSummary: (count) => `已上传 ${count} 个文件`,
  partialSummary: (done, total) => `已上传 ${done} / ${total}`,
  readySummary: (count) => `已选择 ${count} 个文件`,
  clear: "清空",
  liveStatus: (done, failed, total) =>
    failed > 0 ? `已上传 ${done} / ${total}，${failed} 个文件异常` : `已上传 ${done} / ${total}`,
};

export function formatDropzoneSize(bytes: number): string {
  const safe = Math.max(0, bytes);
  if (safe < 1024) return `${Math.round(safe)} B`;
  const kb = safe / 1024;
  if (kb < 1024) return `${kb < 10 ? kb.toFixed(1) : Math.round(kb)} KB`;
  const mb = kb / 1024;
  if (mb < 1024) {
    const rounded =
      mb >= 10 && Math.abs(mb - Math.round(mb)) < 0.05 ? String(Math.round(mb)) : mb.toFixed(1);
    return `${rounded.replace(/\.0$/, "")} MB`;
  }
  return `${(mb / 1024).toFixed(2).replace(/\.?0+$/, "")} GB`;
}

export function formatDropzoneEta(
  remainingSeconds: number | null | undefined,
  progress: number,
  labels: DropzoneLabels,
): string {
  if (progress >= 0.96) return labels.etaAlmostDone;
  if (
    typeof remainingSeconds !== "number" ||
    !Number.isFinite(remainingSeconds) ||
    remainingSeconds <= 0
  ) {
    return progress < 0.05 ? labels.etaStarting : labels.etaAlmostDone;
  }
  return labels.etaSeconds(Math.max(1, Math.ceil(remainingSeconds)));
}

export function formatAcceptText(accept?: string[]): string | null {
  if (!accept || accept.length === 0) return null;
  const cleaned = accept
    .map((entry) => entry.trim())
    .filter(Boolean)
    .map((entry) => entry.replace(/^\./, "").toUpperCase());
  return cleaned.length > 0 ? cleaned.join("、") : null;
}

export function getFileExtension(name: string): string {
  const dot = name.lastIndexOf(".");
  if (dot <= 0 || dot === name.length - 1) return "FILE";
  return name.slice(dot + 1, dot + 6).toUpperCase();
}

export interface FileBadgeTone {
  ext: string;
  accent: string;
}

const EXT_COLOR_MAP: Record<string, string> = {
  PDF: "var(--ui-destructive)",
  PNG: "var(--ui-info)",
  JPG: "var(--ui-info)",
  JPEG: "var(--ui-info)",
  WEBP: "var(--ui-info)",
  SVG: "var(--ui-info)",
  XLS: "var(--ui-success)",
  XLSX: "var(--ui-success)",
  CSV: "var(--ui-success)",
  MP4: "var(--ui-warning)",
  MOV: "var(--ui-warning)",
  MP3: "var(--ui-warning)",
  WAV: "var(--ui-warning)",
  DOC: "var(--ui-trail-strong)",
  DOCX: "var(--ui-trail-strong)",
  MD: "var(--ui-trail-strong)",
  ZIP: "var(--ui-info)",
  JSON: "var(--ui-info)",
};

export function resolveFileBadgeTone(name: string): FileBadgeTone {
  const ext = getFileExtension(name);
  const accent = Object.hasOwn(EXT_COLOR_MAP, ext)
    ? EXT_COLOR_MAP[ext]!
    : "var(--ui-muted-foreground)";
  return { ext, accent };
}

function matchesAcceptToken(file: File, token: string): boolean {
  const normalized = token.trim().toLowerCase();
  if (!normalized) return true;
  if (normalized.startsWith(".")) return file.name.toLowerCase().endsWith(normalized);
  if (normalized.endsWith("/*")) {
    return file.type.toLowerCase().startsWith(normalized.slice(0, -1));
  }
  return file.type.toLowerCase() === normalized;
}

export function validateDropzoneFile({
  file,
  accept,
  maxSize,
  formatSize,
  labels,
}: {
  file: File;
  accept?: string[];
  maxSize: number;
  formatSize: (bytes: number) => string;
  labels: DropzoneLabels;
}): string | null {
  if (accept && accept.length > 0 && !accept.some((token) => matchesAcceptToken(file, token))) {
    return labels.invalidTypeError(formatAcceptText(accept) ?? accept.join("、"));
  }
  if (maxSize > 0 && file.size > maxSize) {
    return labels.tooLargeError(formatSize(maxSize));
  }
  return null;
}

export function buildAddedDropzoneItems({
  files,
  currentCount,
  accept,
  maxSize,
  maxFiles,
  hasUploader,
  formatSize,
  labels,
  nextId,
}: {
  files: File[];
  currentCount: number;
  accept?: string[];
  maxSize: number;
  maxFiles?: number;
  hasUploader: boolean;
  formatSize: (bytes: number) => string;
  labels: DropzoneLabels;
  nextId: () => string;
}): DropzoneItem[] {
  let acceptedCount = currentCount;
  return files.map((file) => {
    const id = nextId();
    const error = validateDropzoneFile({ file, accept, maxSize, formatSize, labels });
    if (error) {
      return { id, name: file.name, size: file.size, status: "rejected", progress: 0, error, file };
    }
    if (typeof maxFiles === "number" && acceptedCount >= maxFiles) {
      return {
        id,
        name: file.name,
        size: file.size,
        status: "rejected",
        progress: 0,
        error: labels.tooManyFilesError(maxFiles),
        file,
      };
    }
    acceptedCount += 1;
    const status = hasUploader ? "uploading" : "ready";
    return { id, name: file.name, size: file.size, status, progress: 0, file };
  });
}

export interface DropzoneSummary {
  total: number;
  done: number;
  uploading: number;
  failed: number;
  ready: number;
  uploadedBytes: number;
  activeTotalBytes: number;
}

export function computeDropzoneSummary(items: DropzoneItem[]): DropzoneSummary {
  let done = 0;
  let uploading = 0;
  let failed = 0;
  let ready = 0;
  let uploadedBytes = 0;
  let activeTotalBytes = 0;

  for (const item of items) {
    if (item.status === "done") done += 1;
    else if (item.status === "uploading") {
      uploading += 1;
      activeTotalBytes += Math.max(0, item.size);
      uploadedBytes += Math.max(0, item.size) * Math.min(1, Math.max(0, item.progress));
    } else if (item.status === "error" || item.status === "rejected") failed += 1;
    else ready += 1;
  }

  return { total: items.length, done, uploading, failed, ready, uploadedBytes, activeTotalBytes };
}
