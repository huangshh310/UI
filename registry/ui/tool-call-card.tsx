// 本文件由 scripts/generate-registry.mjs 从组件源码生成，请勿手工修改。
"use client";

/**
 * ToolCallCard：紧凑单行的工具调用状态卡。调用记录由使用者提供（data，可经 adapter 转换），
 * 组件负责实时计时、入参 / 结果展开复制、失败重试回调与加载 / 空 / 错误状态。
 */

import {
  DEFAULT_DATA_STATE_LABELS,
  DataState,
  resolveDataStatus,
  type DataSourceProps,
  type DataStateLabels,
  type DataStatusProps,
  useAdaptedData,
} from "@/components/ui/data-state";
import { cn } from "@/lib/utils";
import { AlertCircle, Check, ChevronDown, Copy, Loader2, RotateCcw, Wrench } from "lucide-react";
import {
  Children,
  isValidElement,
  type ComponentProps,
  type ReactElement,
  type ReactNode,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
} from "react";

export const tccRoot = [
  "group/tcc overflow-hidden rounded-xl bg-card font-sans text-card-foreground ring-1 ring-border shadow-2xs",
  "data-[surface=classic]:rounded-lg data-[surface=classic]:shadow-none",
].join(" ");

export const tccHeaderBtn = [
  "m-0 flex w-full cursor-pointer appearance-none items-center justify-between gap-2.5 border-0 bg-transparent px-3 py-2.5 text-start font-sans text-xs",
  "transition-colors hover:bg-muted/45 focus-visible:outline-2 focus-visible:outline-solid focus-visible:-outline-offset-2 focus-visible:outline-ring",
].join(" ");

export const tccCodeBox = [
  "m-0 overflow-hidden whitespace-pre-wrap break-words rounded-lg bg-muted/55 p-2.5 font-mono text-[11.5px] leading-5 text-card-foreground",
  "group-data-[surface=classic]/tcc:ring-1 group-data-[surface=classic]/tcc:ring-border",
].join(" ");

export const tccGroupBtn = [
  "m-0 inline-flex cursor-pointer appearance-none items-center gap-2 rounded-lg border-0 bg-transparent px-1 py-1 font-sans text-xs text-muted-foreground",
  "transition-colors hover:text-card-foreground focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring",
].join(" ");
/** 工具调用自身的执行状态（区别于数据加载状态 status） */
export type ToolCallCardStatus = "running" | "success" | "error";
export type ToolCallCardSurface = "clean" | "classic";

/** 组件数据模型：一次工具调用记录 */
export interface ToolCallCardData {
  /** 工具名称 */
  name: string;
  /** 执行状态 */
  state: ToolCallCardStatus;
  /** 头部摘要 */
  summary?: ReactNode;
  /** 入参载荷，字符串原样展示，其余序列化为 JSON */
  args?: unknown;
  /** 返回结果载荷 */
  result?: unknown;
  /** state 为 "error" 时展示的失败信息 */
  failure?: string;
  /** 运行中的起始时间戳（ms），用于实时计时 */
  startedAt?: number;
  /** 已完成的耗时（ms） */
  duration?: number;
}

/** ToolCallCard 内部生成的全部文案 */
export interface ToolCallCardLabels extends DataStateLabels {
  /** 运行中且无耗时时的状态文字 */
  running: string;
  /** 失败状态文字 */
  failed: string;
  /** 运行中尚无结果时的提示 */
  waiting: string;
  /** 入参区块标题 */
  arguments: string;
  /** 结果区块标题 */
  result: string;
  /** 失败调用的重试按钮文字 */
  retryCall: string;
  /** 复制按钮的无障碍名称 */
  copy: (section: string) => string;
  /** 复制成功后的无障碍名称 */
  copied: string;
  /** 长内容展开按钮 */
  expand: string;
  /** 长内容收起按钮 */
  collapse: string;
}

export interface ToolCallCardBaseProps
  extends Omit<ComponentProps<"div">, "children">, DataStatusProps {
  /** 头部图标；省略时为扳手图标 */
  icon?: ReactNode;
  /** 非受控的初始展开状态；省略时按 openOnError 推导 */
  defaultOpen?: boolean;
  /** 受控的展开状态 */
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  /** 未指定 defaultOpen 时，失败调用是否默认展开 */
  openOnError?: boolean;
  /** 提供时失败调用渲染「重试调用」按钮，回调当前调用记录 */
  onRetryCall?: (call: ToolCallCardData) => void;
  /** 折叠状态下长载荷的最大高度（px） */
  maxCodeHeight?: number;
  surface?: ToolCallCardSurface;
  /** 覆盖耗时格式化 */
  formatDuration?: (ms: number) => string;
  /** 覆盖组件内部文案 */
  labels?: Partial<ToolCallCardLabels>;
}

export type ToolCallCardProps<TSource = ToolCallCardData> = ToolCallCardBaseProps &
  DataSourceProps<ToolCallCardData, TSource>;

/** ToolCallGroup 内部生成的全部文案 */
export interface ToolCallGroupLabels {
  /** 分组标题，参数为子卡片数量 */
  title: (count: number) => string;
  /** 存在运行中调用时的分组标题 */
  running: string;
  /** 失败数量提示 */
  failed: (count: number) => string;
}

export interface ToolCallGroupProps extends Omit<ComponentProps<"div">, "children"> {
  /** ToolCallCard 子卡片 */
  children: ReactNode;
  /** 分组总耗时（ms）；省略时累加子卡片耗时 */
  duration?: number;
  defaultOpen?: boolean;
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  surface?: ToolCallCardSurface;
  /** 覆盖耗时格式化 */
  formatDuration?: (ms: number) => string;
  /** 覆盖分组文案 */
  labels?: Partial<ToolCallGroupLabels>;
}
/** 子卡片上与汇总相关的属性；adapter 的源数据类型在分组层面未知 */
interface ChildCardProps extends Pick<ToolCallCardBaseProps, "icon"> {
  data?: unknown;
  adapter?: (source: unknown) => ToolCallCardData;
}

function childCall(props: ChildCardProps): ToolCallCardData | undefined {
  if (props.data === undefined) return undefined;
  return props.adapter ? props.adapter(props.data) : (props.data as ToolCallCardData);
}

function summarizeGroupChildren(children: ReactNode) {
  let count = 0;
  let running = 0;
  let failed = 0;
  let totalMs = 0;
  const icons: ReactNode[] = [];
  Children.forEach(children, (child) => {
    if (!isValidElement(child)) return;
    const props = (child as ReactElement<ChildCardProps>).props;
    const call = childCall(props);
    if (!call) return;
    count += 1;
    if (icons.length < 3) icons.push(props.icon ?? <Wrench size={11} />);
    if (call.state === "running") running += 1;
    if (call.state === "error") failed += 1;
    if (typeof call.duration === "number") totalMs += call.duration;
  });
  return { count, running, failed, totalMs, icons };
}

function nativeGroupDivProps(props: ToolCallGroupProps) {
  const {
    children: _children,
    duration: _duration,
    defaultOpen: _defaultOpen,
    open: _open,
    onOpenChange: _onOpenChange,
    surface: _surface,
    formatDuration: _formatDuration,
    labels: _labels,
    className: _className,
    ...rest
  } = props;
  return rest;
}

function StackedToolIcons({ icons }: { icons: readonly ReactNode[] }) {
  if (icons.length === 0) return null;
  return (
    <span aria-hidden="true" className="flex items-center -space-x-1.5">
      {icons.map((icon, idx) => (
        <span
          className="inline-flex h-5 w-5 items-center justify-center rounded-md bg-card text-muted-foreground ring-1 ring-border shadow-2xs"
          key={idx}
        >
          {icon}
        </span>
      ))}
    </span>
  );
}

function GroupSummary({
  props,
  labels,
}: {
  props: ToolCallGroupProps;
  labels: ToolCallGroupLabels;
}) {
  const stats = summarizeGroupChildren(props.children);
  const ms = props.duration ?? (stats.totalMs > 0 ? stats.totalMs : undefined);
  const durationText = ms === undefined ? "" : (props.formatDuration ?? formatToolCallDuration)(ms);
  return (
    <>
      <StackedToolIcons icons={stats.icons} />
      <span className="font-medium text-card-foreground">
        {stats.running > 0 ? labels.running : labels.title(stats.count)}
      </span>
      {stats.failed > 0 && (
        <span className="font-medium text-destructive">· {labels.failed(stats.failed)}</span>
      )}
      {durationText && <span className="tabular-nums">· {durationText}</span>}
    </>
  );
}

export function ToolCallGroup(props: ToolCallGroupProps) {
  const [inner, setInner] = useState(props.defaultOpen ?? false);
  const isOpen = props.open ?? inner;
  const listId = useId();
  const labels = useMemo(
    () => ({ ...DEFAULT_TOOL_CALL_GROUP_LABELS, ...props.labels }),
    [props.labels],
  );
  const toggle = () => {
    if (props.open === undefined) setInner(!isOpen);
    props.onOpenChange?.(!isOpen);
  };

  return (
    <div
      {...nativeGroupDivProps(props)}
      data-slot="tool-call-group"
      data-surface={props.surface ?? "clean"}
      className={cn("flex w-full flex-col gap-2 font-sans", props.className)}
    >
      <button
        type="button"
        data-slot="tool-call-group-trigger"
        aria-expanded={isOpen}
        aria-controls={listId}
        onClick={toggle}
        className={tccGroupBtn}
      >
        <GroupSummary props={props} labels={labels} />
        <ChevronDown
          size={13}
          aria-hidden="true"
          className={cn(
            "transition-transform duration-(--ui-duration-fast) motion-reduce:transition-none",
            isOpen && "rotate-180",
          )}
        />
      </button>
      {isOpen && (
        <div id={listId} data-slot="tool-call-group-list" className="flex flex-col gap-2">
          {props.children}
        </div>
      )}
    </div>
  );
}
export const DEFAULT_TOOL_CALL_CARD_LABELS: ToolCallCardLabels = {
  ...DEFAULT_DATA_STATE_LABELS,
  empty: "暂无调用记录",
  running: "运行中",
  failed: "失败",
  waiting: "等待返回结果…",
  arguments: "Arguments",
  result: "Result",
  retryCall: "重试",
  copy: (section) => `复制 ${section}`,
  copied: "已复制",
  expand: "展开全部",
  collapse: "收起内容",
};

export const DEFAULT_TOOL_CALL_GROUP_LABELS: ToolCallGroupLabels = {
  title: (count) => `已调用 ${count} 个工具`,
  running: "正在调用工具…",
  failed: (count) => `${count} 失败`,
};

/** 默认耗时格式：1 秒内为毫秒，其余保留一位小数的秒 */
export function formatToolCallDuration(ms: number): string {
  if (ms < 1000) return `${Math.max(0, Math.round(ms))}ms`;
  return `${(ms / 1000).toFixed(1)}s`;
}

function serializePayload(value: unknown): string {
  if (typeof value === "string") return value;
  try {
    return JSON.stringify(value, null, 2);
  } catch {
    return String(value);
  }
}
function StatusIndicator(props: {
  status: ToolCallCardStatus;
  durationText: string;
  surface: ToolCallCardSurface;
  labels: ToolCallCardLabels;
}) {
  const { status, durationText, surface, labels } = props;
  if (status === "running") {
    return (
      <span className="inline-flex shrink-0 items-center gap-1.5 text-trail-strong tabular-nums">
        <Loader2 size={13} aria-hidden="true" className="animate-spin motion-reduce:animate-none" />
        <span>{durationText || labels.running}</span>
      </span>
    );
  }
  if (status === "error") {
    return (
      <span className="inline-flex shrink-0 items-center gap-1 font-medium text-destructive">
        <AlertCircle size={13} aria-hidden="true" />
        <span>{labels.failed}</span>
      </span>
    );
  }
  return (
    <span className="inline-flex shrink-0 items-center gap-1.5 text-muted-foreground tabular-nums">
      <span
        aria-hidden="true"
        className={cn(
          "inline-flex h-4 w-4 items-center justify-center rounded-full",
          surface === "classic" ? "text-trail-strong" : "bg-trail-strong text-white",
        )}
      >
        <Check size={10} strokeWidth={2.5} />
      </span>
      {durationText && <span>{durationText}</span>}
    </span>
  );
}

function renderJsonLine(line: string, index: number) {
  const kv = /^(\s*)("[^"]+")(:\s*)(.*)$/.exec(line);
  if (!kv) {
    return (
      <span className="block text-muted-foreground" key={index}>
        {line}
      </span>
    );
  }
  const [, indent, key, colon, rawVal] = kv;
  const val = rawVal ?? "";
  const isStr = val.startsWith('"');
  const isNumOrBool = /^(?:-?\d|true|false|null)/.test(val);
  const valClass = isStr
    ? "text-trail-strong"
    : isNumOrBool
      ? "text-warning"
      : "text-muted-foreground";
  return (
    <span className="block" key={index}>
      <span>{indent}</span>
      <span className="text-card-foreground">{key}</span>
      <span className="text-muted-foreground">{colon}</span>
      <span className={valClass}>{val}</span>
    </span>
  );
}

function PayloadHeader({
  label,
  classic,
  copied,
  labels,
  onCopy,
}: {
  label: string;
  classic: boolean;
  copied: boolean;
  labels: ToolCallCardLabels;
  onCopy: () => void;
}) {
  return (
    <div className="flex items-center justify-between gap-2">
      <span
        className={cn(
          "text-[10.5px] font-semibold text-muted-foreground",
          !classic && "tracking-wider uppercase",
        )}
      >
        {label}
      </span>
      <button
        type="button"
        aria-label={copied ? labels.copied : labels.copy(label)}
        onClick={onCopy}
        className="m-0 inline-flex h-6 w-6 cursor-pointer appearance-none items-center justify-center rounded-md border border-border/80 bg-card text-muted-foreground shadow-2xs transition-colors hover:bg-muted hover:text-card-foreground focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-1 focus-visible:outline-ring"
      >
        {copied ? <Check size={11} className="text-trail-strong" /> : <Copy size={11} />}
      </button>
    </div>
  );
}

function useCopyFeedback(text: string) {
  const [copied, setCopied] = useState(false);
  const timer = useRef<number | undefined>(undefined);
  useEffect(() => () => window.clearTimeout(timer.current), []);
  const copy = () => {
    void navigator.clipboard?.writeText(text);
    setCopied(true);
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setCopied(false), 1400);
  };
  return { copied, copy };
}

interface PayloadSectionProps {
  label: string;
  payload: unknown;
  maxCodeHeight: number;
  classic: boolean;
  labels: ToolCallCardLabels;
}

function PayloadSection(props: PayloadSectionProps) {
  const [expanded, setExpanded] = useState(false);
  const text = serializePayload(props.payload);
  const lines = text.split("\n");
  const isLong = lines.length > 8 || text.length > 360;
  const { copied, copy } = useCopyFeedback(text);

  return (
    <div className="flex flex-col gap-1.5">
      <PayloadHeader
        classic={props.classic}
        copied={copied}
        label={props.label}
        labels={props.labels}
        onCopy={copy}
      />
      <div className="relative">
        <pre
          style={!expanded && isLong ? { maxHeight: props.maxCodeHeight } : undefined}
          className={tccCodeBox}
        >
          <span className="sr-only select-none">{text}</span>
          <code aria-hidden="true" className="block">
            {lines.map(renderJsonLine)}
          </code>
        </pre>
        {isLong && (
          <button
            type="button"
            onClick={() => setExpanded((v) => !v)}
            className="m-0 mt-1 cursor-pointer appearance-none border-0 bg-transparent p-0 text-[11px] font-medium text-trail-strong hover:underline focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-1 focus-visible:outline-ring"
          >
            {expanded ? props.labels.collapse : props.labels.expand}
          </button>
        )}
      </div>
    </div>
  );
}

function ErrorBanner({
  failure,
  retryLabel,
  onRetry,
}: {
  failure: string;
  retryLabel: string;
  onRetry?: () => void;
}) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg bg-destructive/10 px-3 py-2 text-xs text-destructive ring-1 ring-destructive/25">
      <span className="flex min-w-0 flex-1 items-center gap-1.5">
        <AlertCircle size={13} aria-hidden="true" className="shrink-0" />
        <span className="break-words">{failure}</span>
      </span>
      {onRetry && (
        <button
          type="button"
          onClick={onRetry}
          className="m-0 inline-flex shrink-0 cursor-pointer appearance-none items-center gap-1 rounded-md border-0 bg-card px-2 py-1 text-xs font-medium text-card-foreground ring-1 ring-border hover:bg-muted focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-1 focus-visible:outline-ring"
        >
          <RotateCcw size={11} aria-hidden="true" />
          <span>{retryLabel}</span>
        </button>
      )}
    </div>
  );
}
function useLiveElapsed(
  state: ToolCallCardStatus | undefined,
  startedAt?: number,
  duration?: number,
) {
  const [elapsed, setElapsed] = useState(duration ?? 0);
  useEffect(() => {
    if (state !== "running") return;
    const base = startedAt ?? Date.now();
    const tick = window.setInterval(() => setElapsed(Date.now() - base), 200);
    return () => window.clearInterval(tick);
  }, [state, startedAt]);
  return state === "running" ? elapsed : duration;
}

/** 去掉组件自身的属性，剩余原生属性透传到根节点 */
function nativeDivProps<TSource>(props: ToolCallCardProps<TSource>) {
  const {
    data: _data,
    adapter: _adapter,
    status: _status,
    error: _error,
    onRetry: _onRetry,
    loadingState: _loadingState,
    emptyState: _emptyState,
    errorState: _errorState,
    icon: _icon,
    defaultOpen: _defaultOpen,
    open: _open,
    onOpenChange: _onOpenChange,
    openOnError: _openOnError,
    onRetryCall: _onRetryCall,
    maxCodeHeight: _maxCodeHeight,
    surface: _surface,
    formatDuration: _formatDuration,
    labels: _labels,
    className: _className,
    ...rest
  } = props;
  return rest;
}

function useOpenState(props: ToolCallCardBaseProps, call: ToolCallCardData | undefined) {
  const [inner, setInner] = useState(
    () => props.defaultOpen ?? ((props.openOnError ?? true) && call?.state === "error"),
  );
  const isOpen = props.open ?? inner;
  const toggle = () => {
    if (props.open === undefined) setInner(!isOpen);
    props.onOpenChange?.(!isOpen);
  };
  return { isOpen, toggle };
}

interface CardView {
  labels: ToolCallCardLabels;
  surface: ToolCallCardSurface;
  maxCodeHeight: number;
}

function CardBodyPanel({
  call,
  bodyId,
  view,
  onRetryCall,
}: {
  call: ToolCallCardData;
  bodyId: string;
  view: CardView;
  onRetryCall?: (call: ToolCallCardData) => void;
}) {
  const classic = view.surface === "classic";
  const payload = (label: string, value: unknown) => (
    <PayloadSection
      label={label}
      payload={value}
      maxCodeHeight={view.maxCodeHeight}
      classic={classic}
      labels={view.labels}
    />
  );
  return (
    <div
      id={bodyId}
      data-slot="tool-call-card-body"
      className="flex flex-col gap-3 border-t border-border/65 px-3 py-3"
    >
      {call.state === "error" && call.failure && (
        <ErrorBanner
          failure={call.failure}
          retryLabel={view.labels.retryCall}
          onRetry={onRetryCall && (() => onRetryCall(call))}
        />
      )}
      {call.args !== undefined &&
        payload(classic ? view.labels.arguments : view.labels.arguments.toUpperCase(), call.args)}
      {call.result !== undefined &&
        payload(classic ? view.labels.result : view.labels.result.toUpperCase(), call.result)}
      {call.result === undefined && call.state === "running" && (
        <p className="m-0 text-xs text-muted-foreground">{view.labels.waiting}</p>
      )}
    </div>
  );
}

interface CardHeaderButtonProps {
  call: ToolCallCardData;
  icon?: ReactNode;
  bodyId: string;
  isOpen: boolean;
  view: CardView;
  durationText: string;
  onToggle: () => void;
}

function CardHeaderButton(props: CardHeaderButtonProps) {
  const { call, view } = props;
  return (
    <button
      type="button"
      data-slot="tool-call-card-trigger"
      aria-expanded={props.isOpen}
      aria-controls={props.bodyId}
      onClick={props.onToggle}
      className={tccHeaderBtn}
    >
      <span className="flex min-w-0 flex-1 items-center gap-2">
        <span
          aria-hidden="true"
          className={cn(
            "inline-flex shrink-0 items-center justify-center text-muted-foreground",
            view.surface === "classic" && "h-6 w-6 rounded-md bg-muted",
          )}
        >
          {props.icon ?? <Wrench size={14} />}
        </span>
        <span className="shrink-0 font-mono text-xs font-semibold text-card-foreground">
          {call.name}
        </span>
        {call.summary && <span className="truncate text-muted-foreground">{call.summary}</span>}
      </span>
      <span className="flex shrink-0 items-center gap-2">
        <StatusIndicator
          durationText={props.durationText}
          status={call.state}
          surface={view.surface}
          labels={view.labels}
        />
        <ChevronDown
          aria-hidden="true"
          className={cn(
            "text-muted-foreground transition-transform duration-(--ui-duration-fast) motion-reduce:transition-none",
            props.isOpen && "rotate-180",
          )}
          size={13}
        />
      </span>
    </button>
  );
}

function CardContent({
  call,
  view,
  props,
}: {
  call: ToolCallCardData;
  view: CardView;
  props: ToolCallCardBaseProps;
}) {
  const { isOpen, toggle } = useOpenState(props, call);
  const bodyId = useId();
  const ms = useLiveElapsed(call.state, call.startedAt, call.duration);
  const format = props.formatDuration ?? formatToolCallDuration;
  return (
    <>
      <CardHeaderButton
        call={call}
        icon={props.icon}
        bodyId={bodyId}
        isOpen={isOpen}
        view={view}
        durationText={ms === undefined || !Number.isFinite(ms) ? "" : format(ms)}
        onToggle={toggle}
      />
      {isOpen && (
        <CardBodyPanel call={call} bodyId={bodyId} view={view} onRetryCall={props.onRetryCall} />
      )}
    </>
  );
}

export function ToolCallCard<TSource = ToolCallCardData>(props: ToolCallCardProps<TSource>) {
  const call = useAdaptedData(props);
  const status = resolveDataStatus(props.status, call === undefined);
  const labels = useMemo(
    () => ({ ...DEFAULT_TOOL_CALL_CARD_LABELS, ...props.labels }),
    [props.labels],
  );
  const view: CardView = {
    labels,
    surface: props.surface ?? "clean",
    maxCodeHeight: props.maxCodeHeight ?? 220,
  };

  return (
    <div
      {...nativeDivProps(props)}
      data-slot="tool-call-card"
      data-surface={view.surface}
      data-status={status}
      data-state={status === "success" ? call?.state : undefined}
      aria-busy={status === "loading" || undefined}
      className={cn(tccRoot, props.className)}
    >
      <DataState
        status={status}
        error={props.error}
        onRetry={props.onRetry}
        loadingState={props.loadingState}
        emptyState={props.emptyState}
        errorState={props.errorState}
        labels={labels}
        skeletonRows={1}
        className="py-4"
      >
        {call && <CardContent call={call} view={view} props={props} />}
      </DataState>
    </div>
  );
}
