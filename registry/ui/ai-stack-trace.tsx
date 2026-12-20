// 本文件由 scripts/generate-registry.mjs 从组件源码生成，请勿手工修改。
"use client";

/**
 * AiStackTrace：错误堆栈与源码上下文排查面板。
 * 数据由使用者经 data 提供（可经 adapter 从自有日志或异常结构转换），
 * 支持终端退出码条、可选一键请求修复、源码高亮、框架帧折叠与加载 / 空 / 错误状态。
 */

import {
  DEFAULT_DATA_STATE_LABELS,
  DataState,
  resolveDataStatus,
  type DataSourceProps,
  type DataStateLabels,
  type DataStatus,
  type DataStatusProps,
  useAdaptedData,
} from "@/components/ui/data-state";
import { cn } from "@/lib/utils";
import { cva } from "class-variance-authority";
import { AlertCircle, Check, ChevronDown, Copy, FileCode2, Terminal, Wrench } from "lucide-react";
import { type ComponentProps, type ReactNode, useEffect, useMemo, useRef, useState } from "react";

export const aiStackTraceContainerVariants = cva("w-full text-foreground", {
  variants: {
    variant: {
      card: "rounded-2xl border border-solid border-border/85 bg-card p-4 shadow-[0_10px_34px_-18px_rgba(15,23,42,0.12)] sm:p-5 dark:border-white/10 dark:shadow-[0_20px_48px_-18px_rgba(0,0,0,0.72)]",
      seamless: "bg-transparent p-0",
    },
  },
  defaultVariants: {
    variant: "card",
  },
});

export const STACK_FOCUS_RING =
  "outline-none focus-visible:border-ring focus-visible:ring-1 focus-visible:ring-ring focus-visible:ring-inset";
export type AiStackTraceVariant = "card" | "seamless";

export interface AiStackCommand {
  /** 执行的命令文本 */
  command: string;
  /** 退出码（非 0 显示错误态徽章） */
  exitCode?: number;
  /** 执行耗时（如 1.8s） */
  duration?: string;
}

export interface AiStackCodeLine {
  lineNumber: number;
  content: string;
  highlight?: boolean;
}

export interface AiStackCodeSnippet {
  file: string;
  lines: readonly AiStackCodeLine[];
}

export interface AiStackFrame {
  id: string;
  /** 函数名（可选，如 async getUsers） */
  fn?: string;
  /** 文件与行列位置（如 lib/users.ts:10:26） */
  location: string;
  /** 是否属于框架/运行时内部帧（默认折叠归组） */
  framework?: boolean;
  /** 框架名分组标识（如 next） */
  frameworkLabel?: string;
  /** 内嵌源码上下文预览 */
  snippet?: AiStackCodeSnippet;
}

export interface AiStackCause {
  name: string;
  code?: string;
  message: string;
}

/** 组件数据模型：由使用者直接提供，或经 adapter 从自有日志/监控结构转换 */
export interface AiStackTraceData {
  /** 可选顶部命令执行摘要行 */
  command?: AiStackCommand | null;
  /** 错误类型名（如 TypeError） */
  errorName: string;
  /** 错误消息（如 fetch failed） */
  errorMessage: string;
  /** 调用栈帧列表 */
  frames: readonly AiStackFrame[];
  /** 折叠框架帧总数提示（默认按 framework 帧数计算） */
  frameworkFrameCount?: number;
  /** 框架分组标签（默认取首个框架帧的 frameworkLabel 或 labels.frameworkDefault） */
  frameworkGroupLabel?: string;
  /** 底层根因链（Caused by） */
  cause?: AiStackCause | null;
}

/** 点击“请求修复”时的事件载荷 */
export interface AiStackTraceFixPayload {
  name: string;
  message: string;
}

/** 复制代码片段时的事件载荷 */
export interface AiStackTraceSnippetCopyPayload {
  file: string;
  code: string;
}

/** 组件内部生成的全部文案；含变量的文案为函数 */
export interface AiStackTraceLabels extends DataStateLabels {
  /** 面板标题（当未传 title 时在非成功态或无障碍标签使用） */
  title: string;
  /** 命令执行前缀 */
  commandPrefix: string;
  /** 命令退出码展示模板 */
  exitCode: (code: string) => string;
  /** 错误头部的状态徽章 */
  failedBadge: string;
  /** 折叠堆栈按钮无障碍标签 */
  collapseTrace: string;
  /** 展开堆栈按钮无障碍标签 */
  expandTrace: string;
  /** 请求修复按钮文案 */
  askFix: string;
  /** 复制堆栈按钮无障碍标签 */
  copyTrace: string;
  /** 复制代码片段按钮无障碍标签 */
  copySnippet: (file: string) => string;
  /** 折叠框架帧按钮文案 */
  frameworkFrames: (count: string) => string;
  /** 框架分组缺失时的默认标签 */
  frameworkDefault: string;
  /** 根因链标题前缀 */
  causedBy: string;
}

export interface AiStackTraceBaseProps
  extends Omit<ComponentProps<"div">, "children" | "onCopy" | "title">, DataStatusProps {
  /** 可选面板标题；在加载、空与错误态保持可见 */
  title?: ReactNode;
  /** 受控的堆栈卡片展开状态 */
  open?: boolean;
  /** 非受控的初始展开状态，默认 true */
  defaultOpen?: boolean;
  /** 堆栈卡片展开状态变化时触发 */
  onOpenChange?: (open: boolean) => void;
  /** 受控的框架帧分组展开状态 */
  frameworkFramesOpen?: boolean;
  /** 非受控的框架帧分组初始展开状态，默认 false */
  defaultFrameworkFramesOpen?: boolean;
  /** 框架帧分组展开状态变化时触发 */
  onFrameworkFramesOpenChange?: (open: boolean) => void;
  /** 容器风格：card 或 seamless */
  variant?: AiStackTraceVariant;
  /** 覆盖行号、退出码、帧数等数字的格式化 */
  formatValue?: (value: number) => string;
  /** 覆盖组件内部文案 */
  labels?: Partial<AiStackTraceLabels>;
  /** 点击“请求修复”回调；未提供时不渲染该按钮 */
  onAskFix?: (payload: AiStackTraceFixPayload) => void;
  /** 点击复制堆栈回调 */
  onCopy?: (rawTrace: string) => void;
  /** 点击复制源码片段回调 */
  onCopySnippet?: (payload: AiStackTraceSnippetCopyPayload) => void;
}

export type AiStackTraceProps<TSource = AiStackTraceData> = AiStackTraceBaseProps &
  DataSourceProps<AiStackTraceData, TSource>;
const DEFAULT_AI_STACK_TRACE_LABELS: AiStackTraceLabels = {
  ...DEFAULT_DATA_STATE_LABELS,
  title: "错误堆栈",
  commandPrefix: "已执行",
  exitCode: (code) => `exit ${code}`,
  failedBadge: "失败",
  collapseTrace: "折叠错误堆栈",
  expandTrace: "展开错误堆栈",
  askFix: "请求修复",
  copyTrace: "复制错误堆栈",
  copySnippet: (file) => `复制 ${file} 代码片段`,
  frameworkFrames: (count) => `${count} 个框架帧`,
  frameworkDefault: "framework",
  causedBy: "Caused by",
};

const defaultFormatStackNumber = (value: number): string => String(value);

function formatRawTrace(
  name: string,
  message: string,
  frames: readonly AiStackFrame[],
  cause?: AiStackCause | null,
): string {
  const causeLine = cause
    ? [`Caused by ${cause.name}${cause.code ? ` ${cause.code}` : ""}: ${cause.message}`]
    : [];
  return [
    `${name}: ${message}`,
    ...frames.map((frame) => `  at ${frame.fn ? `${frame.fn} ` : ""}${frame.location}`),
    ...causeLine,
  ].join("\n");
}
function CommandExitBadge({
  exitCode,
  labels,
  formatValue,
}: {
  exitCode?: number;
  labels: AiStackTraceLabels;
  formatValue: (value: number) => string;
}) {
  if (typeof exitCode !== "number") return null;
  return (
    <span
      className={cn(
        "rounded-md px-1.5 py-0.5 font-mono text-[10.5px] font-medium",
        exitCode === 0
          ? "bg-emerald-500/12 text-emerald-700 dark:text-emerald-300"
          : "bg-rose-500/12 text-rose-700 dark:text-rose-300",
      )}
    >
      {labels.exitCode(formatValue(exitCode))}
    </span>
  );
}

function CommandToggleButton({
  open,
  labels,
  onToggle,
}: {
  open: boolean;
  labels: AiStackTraceLabels;
  onToggle: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onToggle}
      aria-expanded={open}
      aria-label={open ? labels.collapseTrace : labels.expandTrace}
      className={cn(
        "inline-flex size-6 cursor-pointer items-center justify-center rounded-md border-0 bg-transparent text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground",
        STACK_FOCUS_RING,
      )}
    >
      <ChevronDown
        aria-hidden="true"
        className={cn(
          "size-3.5 transition-transform duration-(--ui-duration-normal)",
          open && "rotate-180",
        )}
      />
    </button>
  );
}

function CommandHeader({
  command,
  open,
  labels,
  formatValue,
  onToggle,
}: {
  command: AiStackCommand;
  open: boolean;
  labels: AiStackTraceLabels;
  formatValue: (value: number) => string;
  onToggle: () => void;
}) {
  return (
    <div
      data-slot="ai-stack-trace-command"
      className="mb-2.5 flex items-center justify-between gap-3 rounded-xl border border-solid border-border/80 bg-muted/40 px-3 py-2 text-xs dark:border-white/10 dark:bg-white/[0.03]"
    >
      <div className="flex min-w-0 items-center gap-2 text-muted-foreground">
        <Terminal className="size-3.5 shrink-0" aria-hidden="true" />
        <span className="shrink-0">{labels.commandPrefix}</span>
        <code className="truncate font-mono text-[11.5px] font-medium text-foreground/90">
          {command.command}
        </code>
      </div>
      <div className="flex shrink-0 items-center gap-2">
        <CommandExitBadge exitCode={command.exitCode} labels={labels} formatValue={formatValue} />
        {command.duration ? (
          <span className="font-mono text-[11px] text-muted-foreground tabular-nums">
            {command.duration}
          </span>
        ) : null}
        <CommandToggleButton open={open} labels={labels} onToggle={onToggle} />
      </div>
    </div>
  );
}

function FrameRow({
  frame,
  labels,
  formatValue,
  onCopySnippet,
}: {
  frame: AiStackFrame;
  labels: AiStackTraceLabels;
  formatValue: (value: number) => string;
  onCopySnippet?: (payload: AiStackTraceSnippetCopyPayload) => void;
}) {
  return (
    <div data-slot="ai-stack-trace-frame" className="space-y-1">
      <div className="flex flex-wrap items-baseline gap-x-2 font-mono text-[11.5px] leading-relaxed">
        <span
          aria-hidden="true"
          className={cn(
            "inline-block size-1.5 shrink-0 -translate-y-0.5 rounded-full",
            frame.snippet ? "bg-rose-500" : "bg-muted-foreground/45",
          )}
        />
        {frame.fn ? <span className="font-semibold text-foreground">{frame.fn}</span> : null}
        <span className="break-all text-muted-foreground">{frame.location}</span>
      </div>
      {frame.snippet ? (
        <StackCodeSnippet
          snippet={frame.snippet}
          labels={labels}
          formatValue={formatValue}
          onCopySnippet={onCopySnippet}
        />
      ) : null}
    </div>
  );
}

function TraceCardActions({
  copied,
  labels,
  onAskFix,
  onCopy,
}: {
  copied: boolean;
  labels: AiStackTraceLabels;
  onAskFix?: () => void;
  onCopy: () => void;
}) {
  return (
    <div className="flex shrink-0 items-center gap-1.5">
      {onAskFix ? (
        <button
          type="button"
          onClick={onAskFix}
          className={cn(
            "inline-flex h-7 cursor-pointer items-center gap-1.5 rounded-full border-0 bg-foreground px-3 text-xs font-medium text-background transition-opacity hover:opacity-90",
            STACK_FOCUS_RING,
          )}
        >
          <Wrench className="size-3" aria-hidden="true" />
          {labels.askFix}
        </button>
      ) : null}
      <button
        type="button"
        onClick={onCopy}
        aria-label={labels.copyTrace}
        className={cn(
          "inline-flex size-7 cursor-pointer items-center justify-center rounded-full border border-solid border-border/80 bg-background text-muted-foreground transition-colors hover:border-foreground/20 hover:text-foreground dark:border-white/12 dark:bg-white/[0.05]",
          STACK_FOCUS_RING,
        )}
      >
        {copied ? (
          <Check className="size-3.5 text-emerald-600 dark:text-emerald-400" />
        ) : (
          <Copy className="size-3.5" />
        )}
      </button>
    </div>
  );
}

function TraceCardHeader(p: {
  errorName: string;
  errorMessage: string;
  copied: boolean;
  labels: AiStackTraceLabels;
  onAskFix?: () => void;
  onCopy: () => void;
}) {
  return (
    <div
      data-slot="ai-stack-trace-card-header"
      className="flex flex-wrap items-start justify-between gap-3 border-b border-solid border-border/75 bg-rose-500/[0.04] px-4 py-3 dark:border-white/10 dark:bg-rose-500/[0.07]"
    >
      <div className="min-w-0 space-y-1">
        <div className="flex items-center gap-2 text-xs">
          <AlertCircle className="size-4 shrink-0 text-destructive" aria-hidden="true" />
          <span className="rounded bg-rose-500/12 px-1.5 py-0.5 text-[10.5px] font-medium text-rose-700 dark:text-rose-300">
            {p.labels.failedBadge}
          </span>
          <span className="font-mono font-semibold text-foreground">{p.errorName}</span>
        </div>
        <p className="m-0 pl-6 text-[13.5px] font-medium text-foreground">{p.errorMessage}</p>
      </div>
      <TraceCardActions
        copied={p.copied}
        labels={p.labels}
        onAskFix={p.onAskFix}
        onCopy={p.onCopy}
      />
    </div>
  );
}
function useSnippetCopied() {
  const [copied, setCopied] = useState(false);
  const timerRef = useRef<number | null>(null);
  useEffect(
    () => () => {
      if (timerRef.current !== null) window.clearTimeout(timerRef.current);
    },
    [],
  );
  const markCopied = () => {
    setCopied(true);
    if (timerRef.current !== null) window.clearTimeout(timerRef.current);
    timerRef.current = window.setTimeout(() => {
      timerRef.current = null;
      setCopied(false);
    }, 1600);
  };
  return { copied, markCopied };
}

function SnippetCodeLine({
  line,
  formatValue,
}: {
  line: AiStackCodeSnippet["lines"][number];
  formatValue: (value: number) => string;
}) {
  return (
    <div
      className={cn(
        "relative flex items-start px-3 py-0.5",
        line.highlight
          ? "bg-rose-500/12 text-foreground dark:bg-rose-500/16"
          : "text-foreground/88",
      )}
    >
      {line.highlight ? (
        <span aria-hidden="true" className="absolute inset-y-0 left-0 w-0.5 bg-rose-500" />
      ) : null}
      <span
        className={cn(
          "mr-4 w-6 shrink-0 text-right tabular-nums select-none",
          line.highlight
            ? "font-semibold text-rose-700 dark:text-rose-300"
            : "text-muted-foreground/70",
        )}
      >
        {formatValue(line.lineNumber)}
      </span>
      <span className="min-w-0 break-all whitespace-pre-wrap">{line.content || " "}</span>
    </div>
  );
}

function SnippetCopyButton({
  copied,
  ariaLabel,
  onCopy,
}: {
  copied: boolean;
  ariaLabel: string;
  onCopy: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onCopy}
      aria-label={ariaLabel}
      className={cn(
        "inline-flex size-6 cursor-pointer items-center justify-center rounded border-0 bg-transparent text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground",
        STACK_FOCUS_RING,
      )}
    >
      {copied ? (
        <Check className="size-3.5 text-emerald-600 dark:text-emerald-400" />
      ) : (
        <Copy className="size-3.5" />
      )}
    </button>
  );
}

function StackCodeSnippet({
  snippet,
  labels,
  formatValue,
  onCopySnippet,
}: {
  snippet: AiStackCodeSnippet;
  labels: AiStackTraceLabels;
  formatValue: (value: number) => string;
  onCopySnippet?: (payload: AiStackTraceSnippetCopyPayload) => void;
}) {
  const { copied, markCopied } = useSnippetCopied();
  const handleCopySnippet = () => {
    const code = snippet.lines.map((line) => line.content).join("\n");
    onCopySnippet?.({ file: snippet.file, code });
    navigator.clipboard?.writeText(code).catch(() => undefined);
    markCopied();
  };

  return (
    <div
      data-slot="ai-stack-trace-snippet"
      className="my-2 overflow-hidden rounded-xl border border-solid border-border/85 bg-muted/20 dark:border-white/10 dark:bg-black/30"
    >
      <div className="flex items-center justify-between gap-2 border-b border-solid border-border/70 bg-muted/45 px-3 py-1.5 dark:border-white/[0.08] dark:bg-white/[0.03]">
        <span className="inline-flex items-center gap-1.5 font-mono text-[11px] font-medium text-foreground/80">
          <FileCode2 className="size-3.5 shrink-0 text-muted-foreground" aria-hidden="true" />
          {snippet.file}
        </span>
        <SnippetCopyButton
          copied={copied}
          ariaLabel={labels.copySnippet(snippet.file)}
          onCopy={handleCopySnippet}
        />
      </div>
      <div className="py-1.5 font-mono text-[11.5px] leading-5">
        {snippet.lines.map((line) => (
          <SnippetCodeLine key={line.lineNumber} line={line} formatValue={formatValue} />
        ))}
      </div>
    </div>
  );
}

function FrameworkFramesList({ frames }: { frames: readonly AiStackFrame[] }) {
  return (
    <div className="mt-2 ml-2.5 space-y-1 border-l border-solid border-border/75 pl-3 font-mono text-[11px] text-muted-foreground dark:border-white/10">
      {frames.map((frame) => (
        <div key={frame.id} className="truncate">
          {frame.fn ? <span className="mr-2 text-foreground/85">{frame.fn}</span> : null}
          <span>{frame.location}</span>
        </div>
      ))}
    </div>
  );
}

function FrameworkFramesToggle({
  frames,
  count,
  groupLabel,
  open,
  labels,
  formatValue,
  onToggle,
}: {
  frames: readonly AiStackFrame[];
  count: number;
  groupLabel: string;
  open: boolean;
  labels: AiStackTraceLabels;
  formatValue: (value: number) => string;
  onToggle: () => void;
}) {
  if (frames.length === 0) return null;

  return (
    <div data-slot="ai-stack-trace-framework-frames" className="pt-1">
      <button
        type="button"
        onClick={onToggle}
        aria-expanded={open}
        className={cn(
          "inline-flex h-7 cursor-pointer items-center gap-1.5 rounded-lg border border-dashed border-border/90 bg-muted/35 px-2.5 font-mono text-[11px] text-muted-foreground transition-colors hover:border-foreground/25 hover:text-foreground dark:border-white/14 dark:bg-white/[0.03]",
          STACK_FOCUS_RING,
        )}
      >
        <ChevronDown
          aria-hidden="true"
          className={cn(
            "size-3.5 transition-transform duration-(--ui-duration-normal)",
            !open && "-rotate-90",
          )}
        />
        <span>{labels.frameworkFrames(formatValue(count))}</span>
        <span className="rounded bg-background/90 px-1.5 py-0.5 text-[10px] text-foreground/75 dark:bg-white/10">
          {groupLabel}
        </span>
      </button>
      {open ? <FrameworkFramesList frames={frames} /> : null}
    </div>
  );
}

function StackCauseFooter({ cause, labels }: { cause: AiStackCause; labels: AiStackTraceLabels }) {
  return (
    <div
      data-slot="ai-stack-trace-cause"
      className="border-t border-solid border-border/75 bg-amber-500/[0.04] px-4 py-3 font-mono text-xs dark:border-white/10 dark:bg-amber-500/[0.06]"
    >
      <div className="flex flex-wrap items-center gap-2">
        <span className="text-[11px] font-medium tracking-wide text-muted-foreground uppercase">
          {labels.causedBy}
        </span>
        <span className="font-semibold text-foreground">{cause.name}</span>
        {cause.code ? (
          <span className="rounded-md border border-solid border-rose-500/30 bg-rose-500/10 px-1.5 py-0.5 text-[10.5px] font-semibold text-rose-700 dark:text-rose-300">
            {cause.code}
          </span>
        ) : null}
      </div>
      <p className="m-0 mt-1 text-[11.5px] text-muted-foreground">{cause.message}</p>
    </div>
  );
}
function nativeDivProps<TSource>(props: AiStackTraceProps<TSource>) {
  const {
    data: _data,
    adapter: _adapter,
    status: _status,
    error: _error,
    onRetry: _onRetry,
    loadingState: _loadingState,
    emptyState: _emptyState,
    errorState: _errorState,
    title: _title,
    open: _open,
    defaultOpen: _defaultOpen,
    onOpenChange: _onOpenChange,
    frameworkFramesOpen: _fwOpen,
    defaultFrameworkFramesOpen: _defaultFwOpen,
    onFrameworkFramesOpenChange: _onFwOpenChange,
    variant: _variant,
    formatValue: _formatValue,
    labels: _labels,
    onAskFix: _onAskFix,
    onCopy: _onCopy,
    onCopySnippet: _onCopySnippet,
    className: _className,
    ...rest
  } = props;
  return rest;
}

function useControlledBoolean(
  value: boolean | undefined,
  defaultValue: boolean,
  onChange?: (next: boolean) => void,
) {
  const [inner, setInner] = useState(defaultValue);
  const current = value ?? inner;
  const set = (next: boolean) => {
    if (value === undefined) setInner(next);
    onChange?.(next);
  };
  return [current, set] as const;
}

const useCopyStatus = () => {
  const [copied, setCopied] = useState(false);
  const timerRef = useRef<number | null>(null);
  useEffect(
    () => () => {
      if (timerRef.current !== null) window.clearTimeout(timerRef.current);
    },
    [],
  );
  const trigger = () => {
    setCopied(true);
    if (timerRef.current !== null) window.clearTimeout(timerRef.current);
    timerRef.current = window.setTimeout(() => {
      timerRef.current = null;
      setCopied(false);
    }, 1600);
  };
  return { copied, trigger };
};

interface TraceCardProps {
  props: AiStackTraceBaseProps;
  data: AiStackTraceData;
  appFrames: readonly AiStackFrame[];
  fwFrames: readonly AiStackFrame[];
  copied: boolean;
  fwOpen: boolean;
  labels: AiStackTraceLabels;
  formatValue: (value: number) => string;
  onCopyTrace: () => void;
  onToggleFw: () => void;
}

function TraceCard(p: TraceCardProps) {
  const { props, data, appFrames, fwFrames, copied, fwOpen, labels, formatValue } = p;
  const fwCount = data.frameworkFrameCount ?? fwFrames.length;
  const fwGroupLabel =
    data.frameworkGroupLabel ?? fwFrames[0]?.frameworkLabel ?? labels.frameworkDefault;
  const onAskFix = props.onAskFix
    ? () => props.onAskFix?.({ name: data.errorName, message: data.errorMessage })
    : undefined;

  return (
    <div
      data-slot="ai-stack-trace-card"
      className="overflow-hidden rounded-2xl border border-solid border-border/85 bg-card shadow-xs dark:border-white/10"
    >
      <TraceCardHeader
        errorName={data.errorName}
        errorMessage={data.errorMessage}
        copied={copied}
        labels={labels}
        onAskFix={onAskFix}
        onCopy={p.onCopyTrace}
      />
      <div data-slot="ai-stack-trace-frames" className="space-y-2.5 px-4 py-3.5">
        {appFrames.map((frame) => (
          <FrameRow
            key={frame.id}
            frame={frame}
            labels={labels}
            formatValue={formatValue}
            onCopySnippet={props.onCopySnippet}
          />
        ))}
        <FrameworkFramesToggle
          frames={fwFrames}
          count={fwCount}
          groupLabel={fwGroupLabel}
          open={fwOpen}
          labels={labels}
          formatValue={formatValue}
          onToggle={p.onToggleFw}
        />
      </div>
      {data.cause ? <StackCauseFooter cause={data.cause} labels={labels} /> : null}
    </div>
  );
}

interface TraceContentProps {
  props: AiStackTraceBaseProps;
  data: AiStackTraceData;
  labels: AiStackTraceLabels;
  formatValue: (value: number) => string;
}

function StackTraceContent({ props, data, labels, formatValue }: TraceContentProps) {
  const [open, setOpen] = useControlledBoolean(
    props.open,
    props.defaultOpen ?? true,
    props.onOpenChange,
  );
  const [fwOpen, setFwOpen] = useControlledBoolean(
    props.frameworkFramesOpen,
    props.defaultFrameworkFramesOpen ?? false,
    props.onFrameworkFramesOpenChange,
  );
  const { copied, trigger } = useCopyStatus();
  const appFrames = useMemo(() => data.frames.filter((frame) => !frame.framework), [data.frames]);
  const fwFrames = useMemo(() => data.frames.filter((frame) => frame.framework), [data.frames]);

  const handleCopyTrace = () => {
    const text = formatRawTrace(data.errorName, data.errorMessage, data.frames, data.cause);
    props.onCopy?.(text);
    navigator.clipboard?.writeText(text).catch(() => undefined);
    trigger();
  };

  return (
    <>
      {data.command ? (
        <CommandHeader
          command={data.command}
          open={open}
          labels={labels}
          formatValue={formatValue}
          onToggle={() => setOpen(!open)}
        />
      ) : null}
      {open ? (
        <TraceCard
          props={props}
          data={data}
          appFrames={appFrames}
          fwFrames={fwFrames}
          copied={copied}
          fwOpen={fwOpen}
          labels={labels}
          formatValue={formatValue}
          onCopyTrace={handleCopyTrace}
          onToggleFw={() => setFwOpen(!fwOpen)}
        />
      ) : null}
    </>
  );
}

export function AiStackTrace<TSource = AiStackTraceData>(props: AiStackTraceProps<TSource>) {
  const data = useAdaptedData(props);
  const status: DataStatus = resolveDataStatus(props.status, data === undefined);
  const labels = useMemo(
    () => ({ ...DEFAULT_AI_STACK_TRACE_LABELS, ...props.labels }),
    [props.labels],
  );
  const variant = props.variant ?? "card";
  const formatValue = props.formatValue ?? defaultFormatStackNumber;

  return (
    <div
      data-slot="ai-stack-trace"
      data-variant={variant}
      data-status={status}
      aria-busy={status === "loading" || undefined}
      className={cn(aiStackTraceContainerVariants({ variant }), props.className)}
      {...nativeDivProps(props)}
    >
      {props.title ? (
        <div
          data-slot="ai-stack-trace-header"
          className="mb-3 flex items-center justify-between gap-2 text-xs font-semibold text-foreground"
        >
          {props.title}
        </div>
      ) : null}
      <DataState
        status={status}
        error={props.error}
        onRetry={props.onRetry}
        loadingState={props.loadingState}
        emptyState={props.emptyState}
        errorState={props.errorState}
        labels={labels}
      >
        {data ? (
          <StackTraceContent props={props} data={data} labels={labels} formatValue={formatValue} />
        ) : null}
      </DataState>
    </div>
  );
}
