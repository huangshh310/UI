// 本文件由 scripts/generate-registry.mjs 从组件源码生成，请勿手工修改。
"use client";

/**
 * AnimatedFileUpload：支持拖拽高光、紧凑模式、文件校验、缩略图预览与适配器上传进度的动效上传组件。
 * 交互基于原生 <input type="file"> 与 HTML Drag & Drop；拖拽图标上浮与文件列表进出场由 motion 驱动。
 */

import { cn } from "@/lib/utils";
import {
  CheckCircle2,
  File as FileIcon,
  FileText,
  Image as ImageIcon,
  RotateCw,
  UploadCloud,
  X,
} from "lucide-react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import {
  type ChangeEvent,
  type ComponentProps,
  type DragEvent,
  type ReactNode,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
} from "react";

export const DROPZONE_BASE =
  "group relative flex w-full cursor-pointer border font-sans transition-[border-color,background-color,box-shadow,transform] duration-(--ui-duration-fast) outline-none active:scale-[0.995] focus-visible:border-ring focus-visible:outline-2 focus-visible:outline-solid focus-visible:-outline-offset-2 focus-visible:outline-ring data-dragging:border-signal data-dragging:bg-signal/6 disabled:pointer-events-none disabled:opacity-50";

export const DROPZONE_VARIANT_CLASSES: Record<AnimatedFileUploadVariant, string> = {
  default:
    "border-dashed border-input/75 bg-card/85 hover:border-foreground/25 hover:bg-card dark:hover:border-white/25",
  filled:
    "border-solid border-transparent bg-secondary/70 hover:bg-secondary dark:bg-white/7 dark:hover:bg-white/11",
  minimal:
    "border-solid border-border/85 bg-card shadow-[0_1px_2px_rgba(0,0,0,0.04)] hover:border-foreground/25 dark:border-white/12 dark:hover:border-white/22",
};

export const DROPZONE_LAYOUT_CLASSES = {
  regular: "min-h-[168px] flex-col items-center justify-center gap-3 rounded-2xl p-6 text-center",
  compact:
    "min-h-14 flex-row items-center justify-between gap-3 rounded-xl px-3.5 py-2.5 text-left",
};

export const DROPZONE_INVALID_CLASSES =
  "border-destructive hover:border-destructive focus-visible:border-destructive focus-visible:ring-destructive dark:border-destructive dark:hover:border-destructive";

export const DROPZONE_ICON_CLASSES =
  "inline-flex shrink-0 items-center justify-center rounded-xl border border-solid border-border/80 bg-background text-muted-foreground shadow-[0_1px_2px_rgba(0,0,0,0.04)] transition-colors duration-(--ui-duration-fast) group-hover:text-foreground dark:border-white/12 dark:bg-card";
export type UploadFileStatus = "ready" | "uploading" | "success" | "error";
export type AnimatedFileUploadVariant = "default" | "filled" | "minimal";

export interface UploadFileItem {
  id: string;
  file: File;
  name: string;
  size: number;
  type: string;
  previewUrl?: string;
  status: UploadFileStatus;
  progress: number;
  error?: string;
}

export interface UploadAdapterHelpers {
  onProgress: (percent: number) => void;
  signal: AbortSignal;
}

/** 外部注入的上传适配器，使组件不绑定任何具体云存储或后端协议 */
export type UploadAdapter = (file: File, helpers: UploadAdapterHelpers) => Promise<void>;

/** 组件内部生成的全部文案；含变量的文案为函数 */
export interface AnimatedFileUploadLabels {
  defaultLabel: string;
  defaultDescription: string;
  dropRelease: string;
  browse: string;
  fileInput: string;
  maxSizeBadge: (size: string) => string;
  maxFilesBadge: (count: number) => string;
  selectedSummary: (count: number, totalSize: string) => string;
  clearAll: string;
  statusUploading: (progress: number) => string;
  statusSuccess: string;
  statusReady: string;
  statusError: string;
  retryItem: (name: string) => string;
  removeItem: (name: string) => string;
  invalidTypeError: (name: string) => string;
  maxSizeError: (name: string, maxSize: string) => string;
  maxFilesError: (maxFiles: number) => string;
}

export interface AnimatedFileUploadProps extends Omit<
  ComponentProps<"div">,
  "children" | "onError"
> {
  /** 隐藏文件输入框的表单字段名 */
  name?: string;
  /** 允许的 MIME 类型或扩展名（与原生 accept 语义一致，逗号分隔） */
  accept?: string;
  /** 是否允许多选 */
  multiple?: boolean;
  /** 单文件最大字节数 */
  maxSize?: number;
  /** 最多允许保留的文件数 */
  maxFiles?: number;
  /** 受控的文件列表 */
  files?: UploadFileItem[];
  /** 非受控的初始文件列表 */
  defaultFiles?: UploadFileItem[];
  disabled?: boolean;
  readOnly?: boolean;
  required?: boolean;
  /** 拖拽区视觉风格 */
  variant?: AnimatedFileUploadVariant;
  /** 紧凑横向条模式，适合嵌入表单行或窄侧栏 */
  compact?: boolean;
  /** 是否在拖拽区展示体积与数量约束徽章，默认 true */
  showMetaBadges?: boolean;
  /** 外部表单校验错误文案 */
  error?: ReactNode;
  /** 拖拽区主提示文案 */
  label?: ReactNode;
  /** 拖拽区副说明文案 */
  description?: ReactNode;
  /** 可选异步上传适配器；未传入时文件选择后直接进入就绪状态 */
  uploadAdapter?: UploadAdapter;
  /** 文件列表发生变化时的回调 */
  onFilesChange?: (files: UploadFileItem[]) => void;
  /** 覆盖文件体积格式化 */
  formatSize?: (bytes: number) => string;
  /** 覆盖组件内部文案 */
  labels?: Partial<AnimatedFileUploadLabels>;
}
const DropzoneBadge = ({
  dragging,
  compact,
  reduceMotion,
}: {
  dragging: boolean;
  compact: boolean;
  reduceMotion: boolean;
}) => (
  <motion.span
    aria-hidden="true"
    animate={dragging && !reduceMotion ? { y: -3, scale: 1.06 } : { y: 0, scale: 1 }}
    transition={reduceMotion ? { duration: 0 } : { type: "spring", stiffness: 460, damping: 24 }}
    className={cn(
      DROPZONE_ICON_CLASSES,
      compact ? "size-8 rounded-lg" : "size-10 rounded-xl",
      dragging && "border-signal/40 bg-signal/10 text-signal",
    )}
  >
    <UploadCloud className={compact ? "size-4" : "size-5"} />
  </motion.span>
);

const MetaBadges = ({
  maxSize,
  maxFiles,
  formatSize,
  labels,
}: {
  maxSize?: number;
  maxFiles?: number;
  formatSize: (bytes: number) => string;
  labels: AnimatedFileUploadLabels;
}) => {
  if (maxSize === undefined && maxFiles === undefined) return null;
  return (
    <span className="flex flex-wrap items-center justify-center gap-1.5">
      {maxSize !== undefined && (
        <span className="rounded-full border border-solid border-border/75 bg-background/80 px-2 py-0.5 font-mono text-[11px] text-muted-foreground dark:border-white/10">
          {labels.maxSizeBadge(formatSize(maxSize))}
        </span>
      )}
      {maxFiles !== undefined && (
        <span className="rounded-full border border-solid border-border/75 bg-background/80 px-2 py-0.5 font-mono text-[11px] text-muted-foreground dark:border-white/10">
          {labels.maxFilesBadge(maxFiles)}
        </span>
      )}
    </span>
  );
};

const DropzoneTrail = ({
  compact,
  showMetaBadges,
  maxSize,
  maxFiles,
  formatSize,
  labels,
}: {
  compact: boolean;
  showMetaBadges: boolean;
  maxSize?: number;
  maxFiles?: number;
  formatSize: (bytes: number) => string;
  labels: AnimatedFileUploadLabels;
}) => {
  if (compact) {
    return (
      <span className="shrink-0 rounded-lg border border-solid border-border/80 bg-background px-2.5 py-1 text-xs font-medium text-foreground shadow-[0_1px_2px_rgba(0,0,0,0.03)] dark:border-white/12 dark:bg-card">
        {labels.browse}
      </span>
    );
  }
  if (!showMetaBadges) return null;
  return (
    <MetaBadges maxSize={maxSize} maxFiles={maxFiles} formatSize={formatSize} labels={labels} />
  );
};

interface DropzoneButtonProps {
  dragging: boolean;
  disabled: boolean;
  readOnly: boolean;
  invalid: boolean;
  errorId?: string;
  variant: AnimatedFileUploadVariant;
  compact: boolean;
  showMetaBadges: boolean;
  maxSize?: number;
  maxFiles?: number;
  label: ReactNode;
  description: ReactNode;
  reduceMotion: boolean;
  formatSize: (bytes: number) => string;
  labels: AnimatedFileUploadLabels;
  onBrowse: () => void;
  onDragState: (active: boolean) => void;
  onDropFiles: (files: File[]) => void;
}

const DropzoneButton = (props: DropzoneButtonProps) => {
  const { dragging, disabled, readOnly, invalid, variant, compact, reduceMotion, labels } = props;
  const locked = disabled || readOnly;
  const onLeave = (e: DragEvent<HTMLButtonElement>) => {
    if (!e.currentTarget.contains(e.relatedTarget as Node | null)) props.onDragState(false);
  };
  const onDrop = (e: DragEvent<HTMLButtonElement>) => {
    e.preventDefault();
    props.onDragState(false);
    const dropped = locked ? [] : Array.from(e.dataTransfer.files ?? []);
    if (dropped.length > 0) props.onDropFiles(dropped);
  };
  return (
    <button
      type="button"
      disabled={locked}
      aria-describedby={invalid ? props.errorId : undefined}
      data-slot="upload-dropzone"
      data-dragging={dragging ? "" : undefined}
      data-invalid={invalid ? "" : undefined}
      onClick={props.onBrowse}
      onDragEnter={(e) => (e.preventDefault(), !locked && props.onDragState(true))}
      onDragOver={(e) => e.preventDefault()}
      onDragLeave={onLeave}
      onDrop={onDrop}
      className={cn(
        DROPZONE_BASE,
        DROPZONE_VARIANT_CLASSES[variant],
        compact ? DROPZONE_LAYOUT_CLASSES.compact : DROPZONE_LAYOUT_CLASSES.regular,
        invalid && DROPZONE_INVALID_CLASSES,
      )}
    >
      <span className={cn("flex items-center gap-3", !compact && "flex-col")}>
        <DropzoneBadge dragging={dragging} compact={compact} reduceMotion={reduceMotion} />
        <span className="flex flex-col gap-0.5">
          <span className="text-[13px] font-medium text-foreground">
            {dragging ? labels.dropRelease : props.label}
          </span>
          <span className="text-xs text-muted-foreground">{props.description}</span>
        </span>
      </span>
      <DropzoneTrail {...props} />
    </button>
  );
};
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

const formatFileSize = (bytes: number): string => {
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

const matchesAccept = (file: File, accept?: string): boolean => {
  if (!accept) return true;
  return accept.split(",").some((rule) => matchesRule(file, rule));
};

const createPreviewUrl = (file: File): string | undefined => {
  if (!file.type.startsWith("image/") || typeof URL.createObjectURL !== "function")
    return undefined;
  return URL.createObjectURL(file);
};

const revokePreviewUrl = (url?: string) => {
  if (url && typeof URL.revokeObjectURL === "function") URL.revokeObjectURL(url);
};

interface ValidateFilesOptions {
  accept?: string;
  maxSize?: number;
  maxFiles?: number;
  formatSize: (bytes: number) => string;
  labels: Pick<AnimatedFileUploadLabels, "invalidTypeError" | "maxSizeError" | "maxFilesError">;
}

const validateFiles = (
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
const ROW_ACTION_CLASSES =
  "inline-flex size-7 shrink-0 cursor-pointer items-center justify-center rounded-lg border border-solid border-transparent bg-transparent text-muted-foreground outline-none transition-colors duration-(--ui-duration-fast) hover:bg-accent hover:text-foreground focus-visible:border-ring focus-visible:outline-2 focus-visible:outline-solid focus-visible:-outline-offset-2 focus-visible:outline-ring disabled:pointer-events-none disabled:opacity-50";

const FilePreview = ({ item }: { item: UploadFileItem }) => {
  if (item.previewUrl) {
    return (
      <img
        src={item.previewUrl}
        alt=""
        className="size-9 shrink-0 rounded-lg border border-solid border-border/80 object-cover dark:border-white/12"
      />
    );
  }
  const Icon = item.type.startsWith("image/")
    ? ImageIcon
    : item.type.includes("text") || item.type.includes("pdf")
      ? FileText
      : FileIcon;
  return (
    <span
      aria-hidden="true"
      className="inline-flex size-9 shrink-0 items-center justify-center rounded-lg border border-solid border-border/80 bg-secondary/70 text-muted-foreground dark:border-white/10"
    >
      <Icon className="size-4" />
    </span>
  );
};

const statusLabel = (item: UploadFileItem, labels: AnimatedFileUploadLabels) => {
  if (item.status === "uploading") return labels.statusUploading(Math.round(item.progress));
  if (item.status === "success") return labels.statusSuccess;
  if (item.status === "error") return item.error ?? labels.statusError;
  return labels.statusReady;
};

const RowInfo = ({ item, labels }: { item: UploadFileItem; labels: AnimatedFileUploadLabels }) => (
  <div className="min-w-0 flex-1">
    <p className="m-0 truncate text-[13px] font-medium text-foreground">{item.name}</p>
    <p
      className={cn(
        "m-0 mt-0.5 flex items-center gap-1 text-xs",
        item.status === "error" ? "text-destructive" : "text-muted-foreground",
      )}
    >
      {item.status === "success" && (
        <CheckCircle2 aria-hidden="true" className="size-3.5 shrink-0 text-success" />
      )}
      <span className="truncate">{statusLabel(item, labels)}</span>
    </p>
  </div>
);

interface RowActionsProps {
  item: UploadFileItem;
  disabled: boolean;
  readOnly: boolean;
  labels: AnimatedFileUploadLabels;
  onRemove: (id: string) => void;
  onRetry: (id: string) => void;
}

const RowActions = ({ item, disabled, readOnly, labels, onRemove, onRetry }: RowActionsProps) => {
  if (readOnly) return null;
  return (
    <div className="flex shrink-0 items-center gap-0.5">
      {item.status === "error" && (
        <button
          type="button"
          disabled={disabled}
          aria-label={labels.retryItem(item.name)}
          onClick={() => onRetry(item.id)}
          className={ROW_ACTION_CLASSES}
        >
          <RotateCw aria-hidden="true" className="size-3.5" />
        </button>
      )}
      <button
        type="button"
        disabled={disabled}
        aria-label={labels.removeItem(item.name)}
        onClick={() => onRemove(item.id)}
        className={ROW_ACTION_CLASSES}
      >
        <X aria-hidden="true" className="size-3.5" />
      </button>
    </div>
  );
};

const RowProgress = ({ progress, reduceMotion }: { progress: number; reduceMotion: boolean }) => (
  <span aria-hidden="true" className="absolute inset-x-0 bottom-0 h-0.5 bg-secondary">
    <motion.span
      className="block h-full bg-signal"
      initial={false}
      animate={{ width: `${Math.min(100, Math.max(0, progress))}%` }}
      transition={reduceMotion ? { duration: 0 } : { duration: 0.2, ease: "easeOut" }}
    />
  </span>
);

interface UploadRowProps {
  item: UploadFileItem;
  disabled: boolean;
  readOnly: boolean;
  reduceMotion: boolean;
  formatSize: (bytes: number) => string;
  labels: AnimatedFileUploadLabels;
  onRemove: (id: string) => void;
  onRetry: (id: string) => void;
}

const UploadRow = ({
  item,
  disabled,
  readOnly,
  reduceMotion,
  formatSize,
  labels,
  onRemove,
  onRetry,
}: UploadRowProps) => (
  <motion.li
    layout={!reduceMotion}
    initial={reduceMotion ? false : { opacity: 0, y: 8, scale: 0.98 }}
    animate={{ opacity: 1, y: 0, scale: 1 }}
    exit={reduceMotion ? { opacity: 0 } : { opacity: 0, x: 12, scale: 0.98 }}
    transition={reduceMotion ? { duration: 0 } : { type: "spring", stiffness: 460, damping: 32 }}
    data-slot="upload-file-row"
    data-status={item.status}
    className={cn(
      "relative flex items-center gap-3 overflow-hidden rounded-xl border border-solid border-border/80 bg-card px-3 py-2.5 shadow-[0_1px_2px_rgba(0,0,0,0.03)] dark:border-white/10",
      item.status === "error" && "border-destructive/65 bg-destructive/6 dark:border-destructive",
    )}
  >
    <FilePreview item={item} />
    <RowInfo item={item} labels={labels} />
    <span className="shrink-0 font-mono text-xs text-muted-foreground tabular-nums">
      {formatSize(item.size)}
    </span>
    <RowActions
      item={item}
      disabled={disabled}
      readOnly={readOnly}
      labels={labels}
      onRemove={onRemove}
      onRetry={onRetry}
    />
    {item.status === "uploading" && (
      <RowProgress progress={item.progress} reduceMotion={reduceMotion} />
    )}
  </motion.li>
);
interface UseFileUploadOptions {
  accept?: string;
  multiple: boolean;
  maxSize?: number;
  maxFiles?: number;
  disabled: boolean;
  readOnly: boolean;
  files?: UploadFileItem[];
  defaultFiles?: UploadFileItem[];
  uploadAdapter?: UploadAdapter;
  onFilesChange?: (files: UploadFileItem[]) => void;
  formatSize: (bytes: number) => string;
  labels: AnimatedFileUploadLabels;
}

const buildItem = (file: File, id: string, hasAdapter: boolean): UploadFileItem => ({
  id,
  file,
  name: file.name,
  size: file.size,
  type: file.type,
  previewUrl: createPreviewUrl(file),
  status: hasAdapter ? "uploading" : "ready",
  progress: hasAdapter ? 0 : 100,
});

const patchRow = (
  items: UploadFileItem[],
  id: string,
  patch: Partial<UploadFileItem>,
): UploadFileItem[] => items.map((row) => (row.id === id ? { ...row, ...patch } : row));

const cleanupItems = (items: UploadFileItem[], controllers: Map<string, AbortController>) => {
  for (const ctrl of controllers.values()) ctrl.abort();
  controllers.clear();
  for (const item of items) revokePreviewUrl(item.previewUrl);
};

interface TaskRuntime {
  adapter: UploadAdapter;
  fallbackError: string;
  controllers: Map<string, AbortController>;
  commit: (updater: (prev: UploadFileItem[]) => UploadFileItem[]) => void;
}

const runUploadTask = (item: UploadFileItem, runtime: TaskRuntime) => {
  const { adapter, fallbackError, controllers, commit } = runtime;
  const controller = new AbortController();
  controllers.set(item.id, controller);

  adapter(item.file, {
    signal: controller.signal,
    onProgress: (percent) => {
      if (controller.signal.aborted) return;
      commit((prev) => patchRow(prev, item.id, { status: "uploading", progress: percent }));
    },
  })
    .then(() => {
      controllers.delete(item.id);
      if (controller.signal.aborted) return;
      commit((prev) =>
        patchRow(prev, item.id, { status: "success", progress: 100, error: undefined }),
      );
    })
    .catch((err: unknown) => {
      controllers.delete(item.id);
      if (controller.signal.aborted) return;
      const message = err instanceof Error ? err.message : fallbackError;
      commit((prev) => patchRow(prev, item.id, { status: "error", error: message }));
    });
};

const createBatch = (accepted: File[], seqRef: { current: number }, hasAdapter: boolean) =>
  accepted.map((file) => {
    seqRef.current += 1;
    return buildItem(file, `upload-${seqRef.current}`, hasAdapter);
  });

const abortItem = (id: string, controllers: Map<string, AbortController>) => {
  controllers.get(id)?.abort();
  controllers.delete(id);
};

interface EnqueueContext {
  options: UseFileUploadOptions;
  state: { files: UploadFileItem[]; adapter?: UploadAdapter };
  seqRef: { current: number };
  controllers: Map<string, AbortController>;
  setErrorMessage: (msg: string | null) => void;
  commit: (updater: (prev: UploadFileItem[]) => UploadFileItem[]) => void;
}

const enqueueFiles = (incoming: File[], ctx: EnqueueContext) => {
  const { options, state, seqRef, controllers, setErrorMessage, commit } = ctx;
  if (options.disabled || options.readOnly) return;
  const list = options.multiple ? incoming : incoming.slice(0, 1);
  const { accepted, errors } = validateFiles(
    list,
    options.multiple ? state.files.length : 0,
    options,
  );
  setErrorMessage(errors.length > 0 ? errors.join("；") : null);
  if (accepted.length === 0) return;

  const created = createBatch(accepted, seqRef, Boolean(state.adapter));
  if (!options.multiple) cleanupItems(state.files, controllers);
  commit((prev) => (options.multiple ? [...prev, ...created] : created));
  if (state.adapter) {
    const runtime: TaskRuntime = {
      adapter: state.adapter,
      fallbackError: options.labels.statusError,
      controllers,
      commit,
    };
    for (const item of created) runUploadTask(item, runtime);
  }
};

const removeRow = (
  id: string,
  state: { files: UploadFileItem[] },
  controllers: Map<string, AbortController>,
  commit: (updater: (prev: UploadFileItem[]) => UploadFileItem[]) => void,
) => {
  abortItem(id, controllers);
  revokePreviewUrl(state.files.find((row) => row.id === id)?.previewUrl);
  commit((prev) => prev.filter((row) => row.id !== id));
};

const retryRow = (
  id: string,
  state: { files: UploadFileItem[]; adapter?: UploadAdapter; fallbackError: string },
  controllers: Map<string, AbortController>,
  commit: (updater: (prev: UploadFileItem[]) => UploadFileItem[]) => void,
) => {
  const target = state.files.find((row) => row.id === id);
  if (!target || !state.adapter) return;
  commit((prev) => patchRow(prev, id, { status: "uploading", progress: 0, error: undefined }));
  runUploadTask(target, {
    adapter: state.adapter,
    fallbackError: state.fallbackError,
    controllers,
    commit,
  });
};

function useSyncUploadRef(
  files: UploadFileItem[],
  controlled: boolean,
  options: UseFileUploadOptions,
) {
  const ref = useRef({
    files,
    controlled,
    onChange: options.onFilesChange,
    adapter: options.uploadAdapter,
    fallbackError: options.labels.statusError,
  });
  useEffect(() => {
    ref.current.files = files;
    ref.current.controlled = controlled;
    ref.current.onChange = options.onFilesChange;
    ref.current.adapter = options.uploadAdapter;
    ref.current.fallbackError = options.labels.statusError;
  }, [files, controlled, options.onFilesChange, options.uploadAdapter, options.labels.statusError]);
  return ref;
}

const useFileUpload = (options: UseFileUploadOptions) => {
  const [innerFiles, setInnerFiles] = useState<UploadFileItem[]>(() => options.defaultFiles ?? []);
  const files = options.files ?? innerFiles;
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const seqRef = useRef(0);
  const controllersRef = useRef(new Map<string, AbortController>());
  const stateRef = useSyncUploadRef(files, options.files !== undefined, options);

  useEffect(() => () => cleanupItems(stateRef.current.files, controllersRef.current), [stateRef]);

  const commit = (updater: (prev: UploadFileItem[]) => UploadFileItem[]) => {
    const next = updater(stateRef.current.files);
    if (!stateRef.current.controlled) {
      stateRef.current.files = next;
      setInnerFiles(next);
    }
    stateRef.current.onChange?.(next);
  };

  const locked = options.disabled || options.readOnly;
  const addFiles = (incoming: File[]) =>
    enqueueFiles(incoming, {
      options,
      state: stateRef.current,
      seqRef,
      controllers: controllersRef.current,
      setErrorMessage,
      commit,
    });
  const clearAll = () => {
    if (locked) return;
    cleanupItems(stateRef.current.files, controllersRef.current);
    setErrorMessage(null);
    commit(() => []);
  };

  return {
    files,
    errorMessage,
    addFiles,
    removeFile: (id: string) => {
      if (!locked) removeRow(id, stateRef.current, controllersRef.current, commit);
    },
    retryFile: (id: string) => {
      if (!locked) retryRow(id, stateRef.current, controllersRef.current, commit);
    },
    clearAll,
  };
};
function nativeDivProps(props: AnimatedFileUploadProps) {
  const {
    name: _name,
    accept: _accept,
    multiple: _multiple,
    maxSize: _maxSize,
    maxFiles: _maxFiles,
    files: _files,
    defaultFiles: _defaultFiles,
    disabled: _disabled,
    readOnly: _readOnly,
    required: _required,
    variant: _variant,
    compact: _compact,
    showMetaBadges: _showMetaBadges,
    error: _error,
    label: _label,
    description: _description,
    uploadAdapter: _uploadAdapter,
    onFilesChange: _onFilesChange,
    formatSize: _formatSize,
    labels: _labels,
    className: _className,
    ...rest
  } = props;
  return rest;
}

interface FileListSectionProps {
  files: UploadFileItem[];
  disabled: boolean;
  readOnly: boolean;
  reduceMotion: boolean;
  formatSize: (bytes: number) => string;
  labels: AnimatedFileUploadLabels;
  onClear: () => void;
  onRemove: (id: string) => void;
  onRetry: (id: string) => void;
}

const FileListSection = (p: FileListSectionProps) => {
  const totalBytes = p.files.reduce((sum, item) => sum + item.size, 0);
  return (
    <div data-slot="upload-list" className="flex flex-col gap-2">
      <div className="flex items-center justify-between px-1">
        <span className="font-mono text-[11px] font-medium tracking-wider text-muted-foreground tabular-nums uppercase">
          {p.labels.selectedSummary(p.files.length, p.formatSize(totalBytes))}
        </span>
        {!p.readOnly && (
          <button
            type="button"
            disabled={p.disabled}
            onClick={p.onClear}
            className="cursor-pointer rounded-md border border-solid border-transparent bg-transparent px-1.5 py-0.5 font-sans text-xs text-muted-foreground transition-colors duration-(--ui-duration-fast) hover:bg-accent hover:text-foreground outline-none focus-visible:border-ring focus-visible:outline-2 focus-visible:outline-solid focus-visible:-outline-offset-2 focus-visible:outline-ring disabled:pointer-events-none disabled:opacity-50"
          >
            {p.labels.clearAll}
          </button>
        )}
      </div>
      <ul className="m-0 flex list-none flex-col gap-2 p-0">
        <AnimatePresence initial={false}>
          {p.files.map((item) => (
            <UploadRow
              key={item.id}
              item={item}
              disabled={p.disabled}
              readOnly={p.readOnly}
              reduceMotion={p.reduceMotion}
              formatSize={p.formatSize}
              labels={p.labels}
              onRemove={p.onRemove}
              onRetry={p.onRetry}
            />
          ))}
        </AnimatePresence>
      </ul>
    </div>
  );
};

const ErrorAlert = ({ id, message }: { id: string; message: ReactNode }) => (
  <p
    id={id}
    role="alert"
    data-slot="upload-error"
    className="m-0 rounded-xl border border-solid border-destructive/40 bg-destructive/6 px-3 py-2 text-xs text-destructive dark:border-destructive/75"
  >
    {message}
  </p>
);

interface UploadConfig {
  multiple: boolean;
  disabled: boolean;
  readOnly: boolean;
  required: boolean;
  variant: AnimatedFileUploadVariant;
  compact: boolean;
  showMetaBadges: boolean;
  label: ReactNode;
  description: ReactNode;
  formatSize: (bytes: number) => string;
}

const resolveUploadConfig = (
  props: AnimatedFileUploadProps,
  labels: AnimatedFileUploadLabels,
): UploadConfig => ({
  multiple: props.multiple !== false,
  disabled: Boolean(props.disabled),
  readOnly: Boolean(props.readOnly),
  required: Boolean(props.required),
  variant: props.variant ?? "default",
  compact: Boolean(props.compact),
  showMetaBadges: props.showMetaBadges !== false,
  label: props.label ?? labels.defaultLabel,
  description: props.description ?? labels.defaultDescription,
  formatSize: props.formatSize ?? formatFileSize,
});

interface HiddenFileInputProps {
  inputRef: React.RefObject<HTMLInputElement | null>;
  name?: string;
  accept?: string;
  multiple: boolean;
  disabled: boolean;
  readOnly: boolean;
  required: boolean;
  invalid: boolean;
  ariaLabel: string;
  onFiles: (files: File[]) => void;
}

const HiddenFileInput = ({ inputRef, ...p }: HiddenFileInputProps) => (
  <input
    ref={inputRef}
    type="file"
    name={p.name}
    tabIndex={-1}
    aria-hidden="true"
    aria-label={p.ariaLabel}
    aria-invalid={p.invalid || undefined}
    aria-required={p.required || undefined}
    aria-readonly={p.readOnly || undefined}
    accept={p.accept}
    multiple={p.multiple}
    disabled={p.disabled || p.readOnly}
    required={p.required}
    onChange={(event: ChangeEvent<HTMLInputElement>) => {
      const picked = Array.from(event.target.files ?? []);
      if (picked.length > 0) p.onFiles(picked);
      event.target.value = "";
    }}
    className="sr-only"
  />
);

const AnimatedUploadList = ({
  state,
  cfg,
  labels,
  reduceMotion,
}: {
  state: ReturnType<typeof useFileUpload>;
  cfg: UploadConfig;
  labels: AnimatedFileUploadLabels;
  reduceMotion: boolean;
}) => (
  <AnimatePresence initial={false}>
    {state.files.length > 0 && (
      <motion.div
        key="upload-list-section"
        initial={reduceMotion ? false : { opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0, transition: { duration: reduceMotion ? 0 : 0.16 } }}
      >
        <FileListSection
          files={state.files}
          disabled={cfg.disabled}
          readOnly={cfg.readOnly}
          reduceMotion={reduceMotion}
          formatSize={cfg.formatSize}
          labels={labels}
          onClear={state.clearAll}
          onRemove={state.removeFile}
          onRetry={state.retryFile}
        />
      </motion.div>
    )}
  </AnimatePresence>
);

export const AnimatedFileUpload = (props: AnimatedFileUploadProps) => {
  const inputRef = useRef<HTMLInputElement>(null);
  const errorId = useId();
  const [dragging, setDragging] = useState(false);
  const reduceMotion = Boolean(useReducedMotion());
  const labels = useMemo(
    () => ({ ...DEFAULT_ANIMATED_FILE_UPLOAD_LABELS, ...props.labels }),
    [props.labels],
  );
  const cfg = resolveUploadConfig(props, labels);
  const state = useFileUpload({ ...props, ...cfg, labels });
  const activeError = state.errorMessage ?? props.error ?? null;
  const invalid = Boolean(activeError);

  return (
    <div
      data-slot="animated-file-upload"
      data-variant={cfg.variant}
      data-compact={cfg.compact ? "" : undefined}
      data-disabled={cfg.disabled ? "" : undefined}
      data-readonly={cfg.readOnly ? "" : undefined}
      data-invalid={invalid ? "" : undefined}
      className={cn("flex w-full max-w-md flex-col gap-3 font-sans", props.className)}
      {...nativeDivProps(props)}
    >
      <HiddenFileInput
        {...cfg}
        inputRef={inputRef}
        name={props.name}
        accept={props.accept}
        invalid={invalid}
        ariaLabel={labels.fileInput}
        onFiles={state.addFiles}
      />
      <DropzoneButton
        {...cfg}
        {...{ dragging, invalid, errorId, reduceMotion, labels }}
        maxSize={props.maxSize}
        maxFiles={props.maxFiles}
        onBrowse={() => inputRef.current?.click()}
        onDragState={setDragging}
        onDropFiles={state.addFiles}
      />
      {activeError && <ErrorAlert id={errorId} message={activeError} />}
      <AnimatedUploadList state={state} cfg={cfg} labels={labels} reduceMotion={reduceMotion} />
    </div>
  );
};
