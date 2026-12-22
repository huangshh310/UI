// 本文件由 scripts/generate-registry.mjs 从组件源码生成，请勿手工修改。
"use client";

/**
 * Dropzone：多文件拖拽与选择上传区。
 * 组件不包含内置业务样例与模拟上传定时器：校验逻辑纯前端执行，上传与重试通过外部
 * onUpload 回调或受控 items 驱动，支持 Clean（单层卡片）与 Classic（双层托盘）双表面。
 */

import { cn } from "@/lib/utils";
import { AlertCircle, AlertTriangle, Check, CheckCircle2, RotateCw, Upload, X } from "lucide-react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import {
  type ChangeEvent,
  type ComponentProps,
  type DragEvent,
  type ReactNode,
  useCallback,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
} from "react";

export const dzRoot = [
  "group/dz @container/dz box-border w-full min-w-0 max-w-[32.5rem] font-sans text-[13px] text-card-foreground antialiased tabular-nums",
  "rounded-[14px] bg-card shadow-xs dark:shadow-sm",
  "data-[surface=classic]:rounded-[18px] data-[surface=classic]:bg-muted/75 data-[surface=classic]:p-1.5",
  "data-[surface=classic]:shadow-[0_0_0_1px_var(--ui-border),0_2px_6px_rgba(0,0,0,0.05)] dark:data-[surface=classic]:bg-muted/35 dark:data-[surface=classic]:shadow-[0_0_0_1px_rgba(255,255,255,0.09),0_4px_14px_rgba(0,0,0,0.45)]",
].join(" ");

export const dzInnerCard = [
  "overflow-hidden rounded-[14px]",
  "group-data-[surface=classic]/dz:rounded-[13px] group-data-[surface=classic]/dz:bg-card group-data-[surface=classic]/dz:shadow-[0_1px_2px_rgba(0,0,0,0.05),0_0_0_1px_var(--ui-border)] dark:group-data-[surface=classic]/dz:shadow-[0_1px_4px_rgba(0,0,0,0.35),0_0_0_1px_rgba(255,255,255,0.08)]",
].join(" ");

export const dzDropPadding = "p-2.5";

export const dzDropArea = [
  "group/zone relative flex min-h-[136px] w-full cursor-pointer flex-col items-center justify-center rounded-[10px] border border-dashed border-border bg-transparent px-4 py-5 text-center transition-colors duration-(--ui-duration-fast)",
  "hover:border-foreground/25 hover:bg-muted/25",
  "focus-visible:outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring focus-visible:ring-offset-card",
  "data-[dragging=true]:border-trail data-[dragging=true]:bg-trail/[0.06]",
  "group-data-[surface=classic]/dz:data-[dragging=true]:border-solid group-data-[surface=classic]/dz:data-[dragging=true]:border-trail group-data-[surface=classic]/dz:data-[dragging=true]:bg-transparent",
  "disabled:cursor-not-allowed disabled:opacity-55 disabled:hover:border-border disabled:hover:bg-transparent",
  "dark:border-white/14 dark:hover:border-white/25",
].join(" ");

export const dzList =
  "m-0 list-none divide-y divide-border/80 border-t border-border/80 p-0 dark:divide-white/8 dark:border-white/8";

export const dzRow = [
  "flex min-w-0 items-center gap-3 px-3.5 py-2.5",
  "group-data-[surface=classic]/dz:gap-3.5 group-data-[surface=classic]/dz:py-3",
].join(" ");

export const dzActionBtn = [
  "inline-flex size-6 shrink-0 cursor-pointer items-center justify-center rounded-md border-0 bg-transparent text-muted-foreground transition-colors duration-(--ui-duration-fast)",
  "hover:bg-accent hover:text-foreground focus-visible:outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring",
].join(" ");

export const dzProgressTrack =
  "mt-1.5 h-[2.5px] w-full overflow-hidden rounded-full bg-muted dark:bg-white/10";

export const dzProgressFill = [
  "h-full origin-left rounded-full transition-transform duration-(--ui-duration-fast)",
  "bg-trail group-data-[surface=classic]/dz:bg-foreground",
  "data-[error=true]:bg-destructive group-data-[surface=classic]/dz:data-[error=true]:bg-destructive",
].join(" ");

export const dzFooter = [
  "flex flex-wrap items-center justify-between gap-2 border-t border-border/80 px-3.5 py-2.5 text-xs dark:border-white/8",
  "group-data-[surface=classic]/dz:border-t-0 group-data-[surface=classic]/dz:px-3 group-data-[surface=classic]/dz:pt-2.5 group-data-[surface=classic]/dz:pb-1.5",
].join(" ");

export const dzClearBtn = [
  "inline-flex h-7 cursor-pointer items-center justify-center rounded-md border border-border bg-card px-2.5 text-xs font-medium text-foreground shadow-2xs transition-colors duration-(--ui-duration-fast)",
  "hover:bg-accent focus-visible:outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring",
  "group-data-[surface=classic]/dz:h-6 group-data-[surface=classic]/dz:border-transparent group-data-[surface=classic]/dz:bg-transparent group-data-[surface=classic]/dz:px-1.5 group-data-[surface=classic]/dz:shadow-none group-data-[surface=classic]/dz:text-muted-foreground group-data-[surface=classic]/dz:hover:bg-transparent group-data-[surface=classic]/dz:hover:text-foreground",
  "dark:border-white/12",
].join(" ");
export type DropzoneSurface = "clean" | "classic";

export type DropzoneItemStatus = "ready" | "uploading" | "done" | "error" | "rejected";

export interface DropzoneItem {
  /** 条目唯一标识 */
  id: string;
  /** 文件名（含扩展名） */
  name: string;
  /** 文件大小（字节） */
  size: number;
  /** 当前状态：就绪、上传中、已完成、上传失败、校验拒绝 */
  status: DropzoneItemStatus;
  /** 上传进度（0 ~ 1） */
  progress: number;
  /** 剩余秒数估算（可选，用于上传中行内展示） */
  remainingSeconds?: number | null;
  /** 失败或校验拒绝原因 */
  error?: string;
  /** 关联的原始 File 对象（受控或外部历史数据可省略） */
  file?: File;
}

export interface DropzoneUploadHelpers {
  /** 上报上传进度，取值范围 0 ~ 1 */
  onProgress: (progress: number) => void;
  /** 文件被移除或清空时触发中止 */
  signal: AbortSignal;
}

/** 外部注入的单文件上传器，组件不绑定具体上传协议或后端接口 */
export type DropzoneUploader = (file: File, helpers: DropzoneUploadHelpers) => Promise<void>;

/** 组件内部生成的全部用户可见文案 */
export interface DropzoneLabels {
  /** 区域无障碍名称 */
  title: string;
  /** 拖拽区主提示前半句 */
  dropLead: string;
  /** 拖拽区高亮浏览触发词 */
  browse: string;
  /** 拖拽悬停时的主提示 */
  dropActive: string;
  /** 未传 hint 时的默认副提示（有 accept 时传入扩展名列表） */
  defaultHint: (acceptText: string | null, maxSizeText: string | null) => string;
  /** 上传列表无障碍名称 */
  listAriaLabel: string;
  /** 隐藏文件输入框无障碍名称 */
  inputAriaLabel: string;
  /** 就绪态副文案 */
  statusReady: (sizeText: string) => string;
  /** 上传中副文案 */
  statusUploading: (uploadedText: string, totalText: string, etaText: string) => string;
  /** 刚开始上传尚无速度估算时的剩余时间文本 */
  etaStarting: string;
  /** 接近完成时的剩余时间文本 */
  etaAlmostDone: string;
  /** 剩余秒数文本 */
  etaSeconds: (seconds: number) => string;
  /** 默认上传失败文案 */
  uploadFailed: string;
  /** 超出体积限制的校验错误 */
  tooLargeError: (maxSizeText: string) => string;
  /** 不支持文件类型的校验错误 */
  invalidTypeError: (acceptText: string) => string;
  /** 超出最大数量限制的校验错误 */
  tooManyFilesError: (maxFiles: number) => string;
  /** 重试按钮无障碍名称 */
  retryItem: (name: string) => string;
  /** 移除按钮无障碍名称 */
  removeItem: (name: string) => string;
  /** 底栏空态文案 */
  emptySummary: string;
  /** 底栏上传中汇总 */
  uploadingSummary: (
    active: number,
    total: number,
    uploadedText: string,
    totalText: string,
  ) => string;
  /** 底栏全部完成汇总 */
  allDoneSummary: (count: number) => string;
  /** 底栏部分完成/含异常汇总 */
  partialSummary: (done: number, total: number) => string;
  /** 底栏就绪汇总 */
  readySummary: (count: number) => string;
  /** 清空按钮文案 */
  clear: string;
  /** 读屏状态变更播报 */
  liveStatus: (done: number, failed: number, total: number) => string;
}

export interface DropzoneProps extends Omit<ComponentProps<"article">, "children" | "onChange"> {
  /** 隐藏文件输入框的表单字段名 */
  name?: string;
  /** 允许的扩展名或 MIME 类型列表（如 [".pdf", ".png"]） */
  accept?: string[];
  /** 是否允许多选，默认 true */
  multiple?: boolean;
  /** 单文件最大字节数，默认 25 MB */
  maxSize?: number;
  /** 最多允许的文件总数 */
  maxFiles?: number;
  /** 视觉表面：clean 为单层蓝条紧凑卡片，classic 为双层嵌套托盘与大号文件徽章 */
  surface?: DropzoneSurface;
  /** 拖拽区主提示下的副说明；省略时按 accept 与 maxSize 自动生成 */
  hint?: ReactNode;
  /** 受控文件列表 */
  items?: DropzoneItem[];
  /** 非受控初始文件列表 */
  defaultItems?: DropzoneItem[];
  /** 禁用拖拽、选择与行内操作 */
  disabled?: boolean;
  /** 只读态：可查看已选文件列表，不可新增、重试或删除 */
  readOnly?: boolean;
  /** 表单必填标记 */
  required?: boolean;
  /** 外部表单级校验错误提示 */
  error?: ReactNode;
  /** 单文件上传回调；不传时校验通过的文件进入 ready 状态，不模拟上传 */
  onUpload?: DropzoneUploader;
  /** 文件列表变更回调 */
  onItemsChange?: (items: DropzoneItem[]) => void;
  /** 拖入或选择原生文件时的回调 */
  onFilesDrop?: (files: File[]) => void;
  /** 点击单条重试按钮时的回调（未传 onUpload 且在受控模式下也可单独监听） */
  onRetry?: (item: DropzoneItem) => void;
  /** 点击单条移除按钮时的回调 */
  onRemove?: (item: DropzoneItem) => void;
  /** 点击清空按钮时的回调 */
  onClear?: () => void;
  /** 覆盖字节大小格式化 */
  formatSize?: (bytes: number) => string;
  /** 覆盖组件内部文案 */
  labels?: Partial<DropzoneLabels>;
}
function WarningIcon({ surface }: { surface: DropzoneSurface }) {
  if (surface === "classic") {
    return <AlertTriangle className="size-3.5 shrink-0 text-muted-foreground" aria-hidden="true" />;
  }
  return <AlertCircle className="size-3.5 shrink-0 text-warning" aria-hidden="true" />;
}

function UploadingSummaryText({
  summary,
  surface,
  formatSize,
  labels,
}: {
  summary: DropzoneSummary;
  surface: DropzoneSurface;
  formatSize: (bytes: number) => string;
  labels: DropzoneLabels;
}) {
  const text = labels.uploadingSummary(
    summary.uploading,
    summary.total,
    formatSize(summary.uploadedBytes),
    formatSize(summary.activeTotalBytes),
  );
  const shimmer = surface === "clean" ? "animate-pulse motion-reduce:animate-none" : "";
  return (
    <span data-uploading="true" className={`text-muted-foreground ${shimmer}`}>
      {text}
    </span>
  );
}

function SummaryContent({
  summary,
  surface,
  formatSize,
  labels,
}: {
  summary: DropzoneSummary;
  surface: DropzoneSurface;
  formatSize: (bytes: number) => string;
  labels: DropzoneLabels;
}) {
  if (summary.total === 0) {
    return <span className="text-muted-foreground">{labels.emptySummary}</span>;
  }
  if (summary.uploading > 0) {
    return (
      <UploadingSummaryText
        summary={summary}
        surface={surface}
        formatSize={formatSize}
        labels={labels}
      />
    );
  }
  if (summary.failed > 0) {
    return (
      <span className="inline-flex items-center gap-1.5 text-foreground">
        <WarningIcon surface={surface} />
        <span>{labels.partialSummary(summary.done, summary.total)}</span>
      </span>
    );
  }
  if (summary.done === summary.total) {
    return (
      <span className="inline-flex items-center gap-1.5 text-foreground">
        {surface === "clean" && (
          <CheckCircle2 className="size-3.5 shrink-0 text-success" aria-hidden="true" />
        )}
        <span>{labels.allDoneSummary(summary.done)}</span>
      </span>
    );
  }
  return <span className="text-muted-foreground">{labels.readySummary(summary.total)}</span>;
}

/** 底部摘要与清空操作栏 */
function DropzoneFooter({
  summary,
  surface,
  interactive,
  formatSize,
  labels,
  onClear,
}: {
  summary: DropzoneSummary;
  surface: DropzoneSurface;
  interactive: boolean;
  formatSize: (bytes: number) => string;
  labels: DropzoneLabels;
  onClear: () => void;
}) {
  const showClear = interactive && summary.total > 0 && summary.uploading === 0;
  return (
    <div data-slot="dropzone-footer" className={dzFooter}>
      <SummaryContent summary={summary} surface={surface} formatSize={formatSize} labels={labels} />
      {showClear && (
        <button type="button" data-slot="dropzone-clear" onClick={onClear} className={dzClearBtn}>
          {labels.clear}
        </button>
      )}
    </div>
  );
}
type CommitFn = (updater: (prev: DropzoneItem[]) => DropzoneItem[]) => void;

function useDropzoneItems(props: DropzoneProps) {
  const [internal, setInternal] = useState<DropzoneItem[]>(() => props.defaultItems ?? []);
  const isControlled = props.items !== undefined;
  const items = isControlled ? props.items! : internal;
  const itemsRef = useRef(items);
  const onChangeRef = useRef(props.onItemsChange);

  useEffect(() => {
    itemsRef.current = items;
  }, [items]);

  useEffect(() => {
    onChangeRef.current = props.onItemsChange;
  }, [props.onItemsChange]);

  const commit = useCallback<CommitFn>(
    (updater) => {
      const next = updater(itemsRef.current);
      itemsRef.current = next;
      if (!isControlled) setInternal(next);
      onChangeRef.current?.(next);
    },
    [isControlled],
  );

  return { items, itemsRef, commit };
}

function startFileUpload({
  id,
  file,
  controller,
  onUpload,
  fallbackError,
  controllers,
  commit,
}: {
  id: string;
  file: File;
  controller: AbortController;
  onUpload: NonNullable<DropzoneProps["onUpload"]>;
  fallbackError: string;
  controllers: Map<string, AbortController>;
  commit: CommitFn;
}) {
  const startedAt = Date.now();
  const patch = (fields: Partial<DropzoneItem>) =>
    commit((prev) => prev.map((it) => (it.id === id ? { ...it, ...fields } : it)));

  patch({ status: "uploading", progress: 0, remainingSeconds: null, error: undefined });
  void onUpload(file, {
    signal: controller.signal,
    onProgress: (raw) => {
      if (controller.signal.aborted) return;
      const progress = Math.min(1, Math.max(0, raw));
      const elapsedSec = (Date.now() - startedAt) / 1000;
      const eta = progress > 0.05 && progress < 1 ? (elapsedSec * (1 - progress)) / progress : null;
      patch({ status: "uploading", progress, remainingSeconds: eta });
    },
  })
    .then(() => {
      if (controller.signal.aborted) return;
      controllers.delete(id);
      patch({ status: "done", progress: 1, remainingSeconds: 0 });
    })
    .catch((err: unknown) => {
      if (controller.signal.aborted) return;
      controllers.delete(id);
      const error = err instanceof Error && err.message ? err.message : fallbackError;
      patch({ status: "error", remainingSeconds: null, error });
    });
}

function useUploadRunner({
  onUpload,
  labels,
  commit,
}: {
  onUpload: DropzoneProps["onUpload"];
  labels: DropzoneLabels;
  commit: CommitFn;
}) {
  const controllersRef = useRef(new Map<string, AbortController>());

  useEffect(() => {
    const map = controllersRef.current;
    return () => {
      for (const ctrl of map.values()) ctrl.abort();
      map.clear();
    };
  }, []);

  const abortItem = useCallback((id: string) => {
    controllersRef.current.get(id)?.abort();
    controllersRef.current.delete(id);
  }, []);

  const abortAll = useCallback(() => {
    for (const ctrl of controllersRef.current.values()) ctrl.abort();
    controllersRef.current.clear();
  }, []);

  const runUpload = useCallback(
    (id: string, file: File) => {
      if (!onUpload) return;
      abortItem(id);
      const controller = new AbortController();
      controllersRef.current.set(id, controller);
      startFileUpload({
        id,
        file,
        controller,
        onUpload,
        fallbackError: labels.uploadFailed,
        controllers: controllersRef.current,
        commit,
      });
    },
    [onUpload, labels.uploadFailed, abortItem, commit],
  );

  return { runUpload, abortItem, abortAll };
}

interface HandlerDeps {
  props: DropzoneProps;
  labels: DropzoneLabels;
  formatSize: (bytes: number) => string;
  interactive: boolean;
  itemsRef: React.RefObject<DropzoneItem[]>;
  commit: CommitFn;
  runUpload: (id: string, file: File) => void;
  abortItem: (id: string) => void;
  abortAll: () => void;
}

function useIngestFiles(deps: HandlerDeps) {
  const { props, labels, formatSize, interactive, itemsRef, commit, runUpload } = deps;
  const seqRef = useRef(0);
  const maxSize = props.maxSize ?? DEFAULT_MAX_SIZE;
  const multiple = props.multiple ?? true;

  return useCallback(
    (rawFiles: File[]) => {
      if (!interactive || rawFiles.length === 0) return;
      const incoming = multiple ? rawFiles : rawFiles.slice(0, 1);
      props.onFilesDrop?.(incoming);
      const added = buildAddedDropzoneItems({
        files: incoming,
        currentCount: multiple ? itemsRef.current.length : 0,
        accept: props.accept,
        maxSize,
        maxFiles: props.maxFiles,
        hasUploader: Boolean(props.onUpload),
        formatSize,
        labels,
        nextId: () => `dz-${(seqRef.current += 1)}`,
      });
      commit((prev) => (multiple ? [...prev, ...added] : added));
      if (!props.onUpload) return;
      for (const item of added) {
        if (item.status === "uploading" && item.file) runUpload(item.id, item.file);
      }
    },
    [interactive, multiple, props, maxSize, formatSize, labels, itemsRef, commit, runUpload],
  );
}

function useDropzoneHandlers(deps: HandlerDeps) {
  const { props, interactive, commit, runUpload, abortItem, abortAll } = deps;
  const ingestFiles = useIngestFiles(deps);

  const handleRetry = useCallback(
    (item: DropzoneItem) => {
      if (!interactive) return;
      props.onRetry?.(item);
      if (props.onUpload && item.file) runUpload(item.id, item.file);
    },
    [interactive, props, runUpload],
  );

  const handleRemove = useCallback(
    (item: DropzoneItem) => {
      if (!interactive) return;
      abortItem(item.id);
      props.onRemove?.(item);
      commit((prev) => prev.filter((it) => it.id !== item.id));
    },
    [interactive, abortItem, props, commit],
  );

  const handleClear = useCallback(() => {
    if (!interactive) return;
    abortAll();
    props.onClear?.();
    commit(() => []);
  }, [interactive, abortAll, props, commit]);

  return { ingestFiles, handleRetry, handleRemove, handleClear };
}
/** 拖拽区顶部三张叠放扇形文档插画，拖拽或悬停时平滑扇形展开 */
function FanningDocumentsIcon({
  active,
  reducedMotion,
}: {
  active: boolean;
  reducedMotion: boolean;
}) {
  const spring = reducedMotion
    ? { duration: 0 }
    : { type: "spring" as const, stiffness: 360, damping: 24 };

  return (
    <div
      aria-hidden="true"
      data-slot="dropzone-fan-icon"
      className="relative mb-2.5 flex h-11 w-16 items-center justify-center"
    >
      <motion.div
        animate={{ rotate: active ? -18 : -10, x: active ? -13 : -9, y: active ? 2 : 3 }}
        transition={spring}
        className="absolute flex h-9 w-7 flex-col justify-end rounded-[6px] border border-border bg-card p-1 shadow-xs dark:border-white/14"
      >
        <span className="block rounded-[2px] bg-destructive/15 px-0.5 py-px text-center font-mono text-[6.5px] font-bold leading-none text-destructive">
          PDF
        </span>
      </motion.div>

      <motion.div
        animate={{ rotate: active ? 18 : 10, x: active ? 13 : 9, y: active ? 2 : 3 }}
        transition={spring}
        className="absolute flex h-9 w-7 flex-col justify-end rounded-[6px] border border-border bg-card p-1 shadow-xs dark:border-white/14"
      >
        <span className="block rounded-[2px] bg-primary/15 px-0.5 py-px text-center font-mono text-[6.5px] font-bold leading-none text-primary">
          PNG
        </span>
      </motion.div>

      <motion.div
        animate={{ y: active ? -3 : 0, scale: active ? 1.04 : 1 }}
        transition={spring}
        className="relative z-10 flex h-10 w-8 items-center justify-center rounded-[7px] border border-border bg-card text-muted-foreground shadow-xs dark:border-white/16"
      >
        <Upload className="size-3.5" />
      </motion.div>
    </div>
  );
}

/** 文件类型彩色徽章：Clean 为紧凑折角小图标，Classic 为大号纸页扩展名徽章 */
function FileTypeBadge({ name, surface }: { name: string; surface: DropzoneSurface }) {
  const { ext, accent } = resolveFileBadgeTone(name);

  if (surface === "classic") {
    return (
      <span
        aria-hidden="true"
        data-slot="dropzone-file-badge"
        className="relative inline-flex h-8 w-7 shrink-0 flex-col justify-end overflow-hidden rounded-[6px] border border-border bg-card pb-1 shadow-2xs dark:border-white/12"
      >
        <span
          className="absolute top-0 right-0 size-2 border-b border-l border-border/80 bg-muted/80 dark:border-white/12"
          style={{ borderBottomLeftRadius: 2 }}
        />
        <span
          className="mx-0.5 truncate rounded-[2px] px-0.5 py-px text-center font-mono text-[7.5px] font-bold leading-none tracking-tight"
          style={{
            color: accent,
            backgroundColor: `color-mix(in srgb, ${accent} 13%, transparent)`,
          }}
        >
          {ext.slice(0, 4)}
        </span>
      </span>
    );
  }

  return (
    <span
      aria-hidden="true"
      data-slot="dropzone-file-badge"
      className="relative inline-flex h-[20px] w-[17px] shrink-0 items-end justify-center overflow-hidden rounded-[3.5px] border border-border bg-card dark:border-white/14"
    >
      <span
        className="absolute top-0 right-0 size-[5px] border-b border-l border-border/80 bg-muted dark:border-white/14"
        style={{ borderBottomLeftRadius: 1 }}
      />
      <span className="h-[6px] w-full" style={{ backgroundColor: accent }} />
    </span>
  );
}
const DEFAULT_MAX_SIZE = 25 * 1024 * 1024;

const DEFAULT_DROPZONE_LABELS: DropzoneLabels = {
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

function formatDropzoneSize(bytes: number): string {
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

function formatDropzoneEta(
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

function formatAcceptText(accept?: string[]): string | null {
  if (!accept || accept.length === 0) return null;
  const cleaned = accept
    .map((entry) => entry.trim())
    .filter(Boolean)
    .map((entry) => entry.replace(/^\./, "").toUpperCase());
  return cleaned.length > 0 ? cleaned.join("、") : null;
}

function getFileExtension(name: string): string {
  const dot = name.lastIndexOf(".");
  if (dot <= 0 || dot === name.length - 1) return "FILE";
  return name.slice(dot + 1, dot + 6).toUpperCase();
}

interface FileBadgeTone {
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

function resolveFileBadgeTone(name: string): FileBadgeTone {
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

function validateDropzoneFile({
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

function buildAddedDropzoneItems({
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

interface DropzoneSummary {
  total: number;
  done: number;
  uploading: number;
  failed: number;
  ready: number;
  uploadedBytes: number;
  activeTotalBytes: number;
}

function computeDropzoneSummary(items: DropzoneItem[]): DropzoneSummary {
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
function DoneCheckMark({ surface }: { surface: DropzoneSurface }) {
  if (surface === "classic") {
    return <Check className="size-3.5 shrink-0 text-muted-foreground" aria-hidden="true" />;
  }
  return (
    <span
      aria-hidden="true"
      className="inline-flex size-3.5 shrink-0 items-center justify-center rounded-full bg-success text-success-foreground"
    >
      <Check className="size-2.5 stroke-[2.8]" />
    </span>
  );
}

function RowSubtitle({
  item,
  formatSize,
  labels,
}: {
  item: DropzoneItem;
  formatSize: (bytes: number) => string;
  labels: DropzoneLabels;
}) {
  if (item.status === "error" || item.status === "rejected") {
    return (
      <p className="mt-0.5 truncate text-[12px] text-destructive">
        {item.error ?? labels.uploadFailed}
      </p>
    );
  }
  if (item.status === "uploading") {
    const clamped = Math.min(1, Math.max(0, item.progress));
    const uploaded = formatSize(item.size * clamped);
    const total = formatSize(item.size);
    const eta = formatDropzoneEta(item.remainingSeconds, clamped, labels);
    return (
      <p className="mt-0.5 truncate text-[12px] text-muted-foreground">
        {labels.statusUploading(uploaded, total, eta)}
      </p>
    );
  }
  const text =
    item.status === "ready" ? labels.statusReady(formatSize(item.size)) : formatSize(item.size);
  return <p className="mt-0.5 truncate text-[12px] text-muted-foreground">{text}</p>;
}

function RowProgressBar({ item }: { item: DropzoneItem }) {
  const pct = Math.round(Math.min(1, Math.max(0, item.progress)) * 100);
  return (
    <div className={dzProgressTrack}>
      <progress value={pct} max={100} aria-label={item.name} className="sr-only" />
      <div
        aria-hidden="true"
        data-error={item.status === "error" || undefined}
        className={dzProgressFill}
        style={{ transform: `scaleX(${Math.max(0.02, pct / 100)})` }}
      />
    </div>
  );
}

function RowActions({
  item,
  canRetry,
  canRemove,
  labels,
  onRetry,
  onRemove,
}: {
  item: DropzoneItem;
  canRetry: boolean;
  canRemove: boolean;
  labels: DropzoneLabels;
  onRetry?: (item: DropzoneItem) => void;
  onRemove?: (item: DropzoneItem) => void;
}) {
  if (!canRetry && !canRemove) return null;
  return (
    <div className="flex shrink-0 items-center gap-0.5">
      {canRetry && (
        <button
          type="button"
          data-slot="dropzone-retry"
          aria-label={labels.retryItem(item.name)}
          onClick={() => onRetry?.(item)}
          className={dzActionBtn}
        >
          <RotateCw className="size-3.5" aria-hidden="true" />
        </button>
      )}
      {canRemove && (
        <button
          type="button"
          data-slot="dropzone-remove"
          aria-label={labels.removeItem(item.name)}
          onClick={() => onRemove?.(item)}
          className={dzActionBtn}
        >
          <X className="size-3.5" aria-hidden="true" />
        </button>
      )}
    </div>
  );
}

function resolveRowMotion(status: DropzoneItem["status"], reducedMotion: boolean) {
  if (reducedMotion) {
    return {
      layout: false as const,
      initial: false as const,
      animate: { opacity: 1, x: 0 },
      exit: undefined,
      transition: { duration: 0 },
    };
  }
  const animate =
    status === "error" ? { opacity: 1, x: [0, -4, 4, -2, 2, 0] } : { opacity: 1, x: 0 };
  return {
    layout: "position" as const,
    initial: { opacity: 0, y: -4 },
    animate,
    exit: { opacity: 0, height: 0, overflow: "hidden" },
    transition: { duration: 0.2 },
  };
}

/** 单个文件上传行 */
function DropzoneFileRow(props: {
  item: DropzoneItem;
  surface: DropzoneSurface;
  interactive: boolean;
  allowRetry: boolean;
  reducedMotion: boolean;
  formatSize: (bytes: number) => string;
  labels: DropzoneLabels;
  onRetry?: (item: DropzoneItem) => void;
  onRemove?: (item: DropzoneItem) => void;
}) {
  const { item, surface, interactive, allowRetry, reducedMotion, formatSize, labels } = props;
  const showBar = item.status === "uploading" || item.status === "error";
  const motionProps = resolveRowMotion(item.status, reducedMotion);

  return (
    <motion.li
      {...motionProps}
      data-slot="dropzone-item"
      data-status={item.status}
      className={dzRow}
    >
      <FileTypeBadge name={item.name} surface={surface} />
      <div className="min-w-0 flex-1">
        <div className="flex min-w-0 items-center gap-1.5">
          <span className="truncate text-[13px] font-medium text-foreground">{item.name}</span>
          {item.status === "done" && <DoneCheckMark surface={surface} />}
        </div>
        <RowSubtitle item={item} formatSize={formatSize} labels={labels} />
        {showBar && <RowProgressBar item={item} />}
      </div>
      <RowActions
        item={item}
        canRetry={interactive && item.status === "error" && allowRetry}
        canRemove={interactive}
        labels={labels}
        onRetry={props.onRetry}
        onRemove={props.onRemove}
      />
    </motion.li>
  );
}
function useDragInteraction(interactive: boolean, onFilesDropped: (files: File[]) => void) {
  const dragDepthRef = useRef(0);
  const [dragging, setDragging] = useState(false);
  const [hovered, setHovered] = useState(false);

  const onDragEnter = (e: DragEvent<HTMLButtonElement>) => {
    e.preventDefault();
    if (!interactive) return;
    dragDepthRef.current += 1;
    setDragging(true);
  };
  const onDragLeave = (e: DragEvent<HTMLButtonElement>) => {
    e.preventDefault();
    dragDepthRef.current = Math.max(0, dragDepthRef.current - 1);
    if (dragDepthRef.current === 0) setDragging(false);
  };
  const onDrop = (e: DragEvent<HTMLButtonElement>) => {
    e.preventDefault();
    dragDepthRef.current = 0;
    setDragging(false);
    if (interactive) onFilesDropped(Array.from(e.dataTransfer.files));
  };

  return { dragging, hovered, setHovered, onDragEnter, onDragLeave, onDrop };
}

function TriggerPrompt({
  dragging,
  hintText,
  labels,
}: {
  dragging: boolean;
  hintText: ReactNode;
  labels: DropzoneLabels;
}) {
  return (
    <>
      <p className="text-[13.5px] font-medium text-foreground">
        {dragging ? (
          labels.dropActive
        ) : (
          <>
            {labels.dropLead}{" "}
            <span className="text-trail-strong underline-offset-2 group-hover/zone:underline">
              {labels.browse}
            </span>
          </>
        )}
      </p>
      <p className="mt-1 text-[12px] text-muted-foreground">{hintText}</p>
    </>
  );
}

/** 顶部虚线/实线拖拽上传区按钮 */
function DropzoneTrigger({
  interactive,
  reducedMotion,
  hintText,
  labels,
  onBrowseClick,
  onFilesDropped,
}: {
  interactive: boolean;
  reducedMotion: boolean;
  hintText: ReactNode;
  labels: DropzoneLabels;
  onBrowseClick: () => void;
  onFilesDropped: (files: File[]) => void;
}) {
  const drag = useDragInteraction(interactive, onFilesDropped);

  return (
    <div className={dzDropPadding}>
      <button
        type="button"
        data-slot="dropzone-trigger"
        data-dragging={drag.dragging || undefined}
        disabled={!interactive}
        onClick={() => interactive && onBrowseClick()}
        onMouseEnter={() => drag.setHovered(true)}
        onMouseLeave={() => drag.setHovered(false)}
        onDragEnter={drag.onDragEnter}
        onDragOver={(e) => e.preventDefault()}
        onDragLeave={drag.onDragLeave}
        onDrop={drag.onDrop}
        className={dzDropArea}
      >
        <FanningDocumentsIcon
          active={interactive && (drag.dragging || drag.hovered)}
          reducedMotion={reducedMotion}
        />
        <TriggerPrompt dragging={drag.dragging} hintText={hintText} labels={labels} />
      </button>
    </div>
  );
}
function nativeArticleProps(props: DropzoneProps) {
  const {
    name: _name,
    accept: _accept,
    multiple: _multiple,
    maxSize: _maxSize,
    maxFiles: _maxFiles,
    surface: _surface,
    hint: _hint,
    items: _items,
    defaultItems: _defaultItems,
    disabled: _disabled,
    readOnly: _readOnly,
    required: _required,
    error: _error,
    onUpload: _onUpload,
    onItemsChange: _onItemsChange,
    onFilesDrop: _onFilesDrop,
    onRetry: _onRetry,
    onRemove: _onRemove,
    onClear: _onClear,
    formatSize: _formatSize,
    labels: _labels,
    className: _className,
    ...rest
  } = props;
  return rest;
}

function DropzoneFileList({
  items,
  surface,
  interactive,
  allowRetry,
  reducedMotion,
  formatSize,
  labels,
  onRetry,
  onRemove,
}: {
  items: DropzoneItem[];
  surface: DropzoneSurface;
  interactive: boolean;
  allowRetry: boolean;
  reducedMotion: boolean;
  formatSize: (bytes: number) => string;
  labels: DropzoneLabels;
  onRetry: (item: DropzoneItem) => void;
  onRemove: (item: DropzoneItem) => void;
}) {
  if (items.length === 0) return null;
  return (
    <ul aria-label={labels.listAriaLabel} data-slot="dropzone-list" className={dzList}>
      <AnimatePresence initial={false}>
        {items.map((item) => (
          <DropzoneFileRow
            key={item.id}
            item={item}
            surface={surface}
            interactive={interactive}
            allowRetry={allowRetry}
            reducedMotion={reducedMotion}
            formatSize={formatSize}
            labels={labels}
            onRetry={onRetry}
            onRemove={onRemove}
          />
        ))}
      </AnimatePresence>
    </ul>
  );
}

function DropzoneHiddenInput({
  inputRef,
  props,
  interactive,
  ariaLabel,
  onIngest,
}: {
  inputRef: React.RefObject<HTMLInputElement | null>;
  props: DropzoneProps;
  interactive: boolean;
  ariaLabel: string;
  onIngest: (files: File[]) => void;
}) {
  const handleChange = (e: ChangeEvent<HTMLInputElement>) => {
    const selected = e.target.files ? Array.from(e.target.files) : [];
    e.target.value = "";
    onIngest(selected);
  };
  return (
    <input
      ref={inputRef}
      type="file"
      name={props.name}
      accept={props.accept?.join(",")}
      multiple={props.multiple ?? true}
      disabled={!interactive}
      required={props.required}
      aria-label={ariaLabel}
      tabIndex={-1}
      onChange={handleChange}
      className="sr-only"
    />
  );
}

function DropzoneStatusRegions({
  errorId,
  error,
  liveText,
}: {
  errorId: string;
  error: DropzoneProps["error"];
  liveText: string;
}) {
  return (
    <>
      {error && (
        <p id={errorId} role="alert" className="px-3.5 pb-2.5 text-xs text-destructive">
          {error}
        </p>
      )}
      <span className="sr-only" aria-live="polite">
        {liveText}
      </span>
    </>
  );
}

function useDropzoneController(props: DropzoneProps) {
  const formatSize = props.formatSize ?? formatDropzoneSize;
  const maxSize = props.maxSize ?? DEFAULT_MAX_SIZE;
  const labels = useMemo(() => ({ ...DEFAULT_DROPZONE_LABELS, ...props.labels }), [props.labels]);
  const interactive = !props.disabled && !props.readOnly;
  const { items, itemsRef, commit } = useDropzoneItems(props);
  const runner = useUploadRunner({ onUpload: props.onUpload, labels, commit });
  const handlers = useDropzoneHandlers({
    props,
    labels,
    formatSize,
    interactive,
    itemsRef,
    commit,
    ...runner,
  });
  const summary = useMemo(() => computeDropzoneSummary(items), [items]);
  const hintText =
    props.hint ??
    labels.defaultHint(formatAcceptText(props.accept), maxSize > 0 ? formatSize(maxSize) : null);
  const liveText =
    summary.total > 0 ? labels.liveStatus(summary.done, summary.failed, summary.total) : "";
  return { formatSize, labels, interactive, items, summary, handlers, hintText, liveText };
}

interface DropzoneBodyProps {
  ctrl: ReturnType<typeof useDropzoneController>;
  surface: DropzoneSurface;
  reducedMotion: boolean;
  allowRetry: boolean;
  onBrowseClick: () => void;
}

function DropzoneBody({
  ctrl,
  surface,
  reducedMotion,
  allowRetry,
  onBrowseClick,
}: DropzoneBodyProps) {
  const footer = (
    <DropzoneFooter
      summary={ctrl.summary}
      surface={surface}
      interactive={ctrl.interactive}
      formatSize={ctrl.formatSize}
      labels={ctrl.labels}
      onClear={ctrl.handlers.handleClear}
    />
  );

  return (
    <>
      <div className={dzInnerCard}>
        <DropzoneTrigger
          interactive={ctrl.interactive}
          reducedMotion={reducedMotion}
          hintText={ctrl.hintText}
          labels={ctrl.labels}
          onBrowseClick={onBrowseClick}
          onFilesDropped={ctrl.handlers.ingestFiles}
        />
        <DropzoneFileList
          items={ctrl.items}
          surface={surface}
          interactive={ctrl.interactive}
          allowRetry={allowRetry}
          reducedMotion={reducedMotion}
          formatSize={ctrl.formatSize}
          labels={ctrl.labels}
          onRetry={ctrl.handlers.handleRetry}
          onRemove={ctrl.handlers.handleRemove}
        />
        {surface === "clean" && footer}
      </div>
      {surface === "classic" && footer}
    </>
  );
}

export function Dropzone(props: DropzoneProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const errorId = useId();
  const reducedMotion = Boolean(useReducedMotion());
  const surface = props.surface ?? "clean";
  const ctrl = useDropzoneController(props);

  return (
    <article
      aria-label={ctrl.labels.title}
      aria-describedby={props.error ? errorId : undefined}
      data-slot="dropzone"
      data-surface={surface}
      data-disabled={props.disabled || undefined}
      data-readonly={props.readOnly || undefined}
      className={cn(dzRoot, props.className)}
      {...nativeArticleProps(props)}
    >
      <DropzoneHiddenInput
        inputRef={inputRef}
        props={props}
        interactive={ctrl.interactive}
        ariaLabel={ctrl.labels.inputAriaLabel}
        onIngest={ctrl.handlers.ingestFiles}
      />
      <DropzoneBody
        ctrl={ctrl}
        surface={surface}
        reducedMotion={reducedMotion}
        allowRetry={Boolean(props.onUpload || props.onRetry)}
        onBrowseClick={() => inputRef.current?.click()}
      />
      <DropzoneStatusRegions errorId={errorId} error={props.error} liveText={ctrl.liveText} />
    </article>
  );
}
