// 本文件由 scripts/generate-registry.mjs 从组件源码生成，请勿手工修改。
"use client";

/**
 * ToolCallsNetwork：LLM 与工具调用的网络瀑布流检查器。调用记录由使用者提供（data，可经 adapter 转换），
 * 组件负责筛选、排序、时间轴概览、详情抽屉、失败调用重新发起回调与加载 / 空 / 错误状态。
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
import {
  ArrowUpDown,
  Check,
  Copy,
  Database,
  FileText,
  GitBranch,
  Globe,
  RotateCcw,
  Search,
  Terminal,
  Wrench,
  X,
} from "lucide-react";
import { motion, useReducedMotion } from "motion/react";
import {
  type ComponentProps,
  type ReactNode,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
} from "react";

export function toolCallsNetworkVariants({
  surface = "clean",
}: { surface?: ToolCallsNetworkSurface } = {}) {
  return cn(
    "@container/tcn relative flex w-full min-w-0 flex-col overflow-hidden text-card-foreground",
    surface === "classic"
      ? "rounded-[20px] bg-muted/55 p-1.5 pt-0 ring-1 ring-border/80"
      : "rounded-2xl border border-border/80 bg-card shadow-[var(--ui-shadow-sm)]",
  );
}

const DOT_CLASSES: Record<NetworkCallStatus, string> = {
  queued: "bg-muted-foreground/50",
  running: "bg-trail-strong",
  done: "bg-muted-foreground/45",
  failed: "bg-destructive",
};

export function networkStatusDotVariants({ status = "done" }: { status?: NetworkCallStatus } = {}) {
  return cn("inline-block size-1.5 shrink-0 rounded-full", DOT_CLASSES[status]);
}
export type ToolCallsNetworkSurface = "clean" | "classic";

export type NetworkCallKind = "llm" | "tool";

export type NetworkCallStatus = "queued" | "running" | "done" | "failed";

export interface NetworkCallPhases {
  queued?: number;
  waiting?: number;
}

export interface NetworkCallRetry {
  start: number;
  duration: number;
  code?: string;
  error?: string;
}

export interface NetworkCall {
  id: string;
  name: string;
  detail?: string;
  kind: NetworkCallKind;
  status: NetworkCallStatus;
  agent: string;
  start: number;
  end?: number;
  phases?: NetworkCallPhases;
  tokensIn?: number;
  tokensOut?: number;
  bytes?: number;
  code?: string;
  request?: unknown;
  response?: unknown;
  error?: string;
  retries?: readonly NetworkCallRetry[];
}

export interface NetworkAgent {
  id: string;
  name: string;
  color?: string;
}

/** 组件数据模型：调用记录与参与的智能体 */
export interface ToolCallsNetworkData {
  calls: readonly NetworkCall[];
  /** 智能体元数据，按 NetworkCall.agent 关联 */
  agents?: readonly NetworkAgent[];
}

/** 调用类型筛选 */
export type NetworkFilterKey = "all" | "llm" | "tool" | "errors" | "retries";

/** 组件内部生成的全部文案；含变量的文案为函数 */
export interface ToolCallsNetworkLabels extends DataStateLabels {
  live: string;
  filterLegend: string;
  filterAll: string;
  filterLlm: string;
  filterTool: string;
  filterErrors: string;
  filterRetries: string;
  searchLabel: string;
  searchPlaceholder: string;
  columnName: string;
  columnSize: string;
  columnDuration: string;
  columnWaterfall: string;
  listLabel: string;
  noMatch: string;
  callCount: (count: number) => string;
  failedCount: (count: number) => string;
  tokens: (value: string) => string;
  totalSpan: (value: string) => string;
  kindLlm: string;
  kindTool: string;
  statusQueued: string;
  statusRunning: string;
  statusDone: string;
  statusFailed: string;
  closeDetail: string;
  tabRequest: string;
  tabResponse: string;
  tabTiming: string;
  tabRetries: (count: number) => string;
  copyPayload: string;
  noPayload: string;
  phaseQueued: string;
  phaseWaiting: string;
  totalDuration: string;
  noRetries: string;
  retryAttempt: (index: number, code?: string, error?: string) => string;
  /** 失败调用详情中的重新发起按钮 */
  retryCall: string;
}

export interface ToolCallsNetworkBaseProps
  extends Omit<ComponentProps<"div">, "children" | "title">, DataStatusProps {
  /** 当前时间基准（ms），用于计算运行中调用的耗时；省略时取所有调用的最晚结束时间 */
  now?: number;
  /** 显示实时徽标 */
  live?: boolean;
  /** 受控的详情抽屉调用 id；null 表示关闭 */
  openId?: string | null;
  /** 非受控的初始详情调用 id */
  defaultOpenId?: string | null;
  onOpenChange?: (id: string | null) => void;
  /** 受控的类型筛选 */
  filter?: NetworkFilterKey;
  /** 非受控的初始类型筛选 */
  defaultFilter?: NetworkFilterKey;
  onFilterChange?: (filter: NetworkFilterKey) => void;
  /** 顶部标题，提供时渲染标题栏 */
  title?: ReactNode;
  surface?: ToolCallsNetworkSurface;
  /** 提供时失败调用的详情抽屉渲染「重新发起」按钮，回调该调用 */
  onRetryCall?: (call: NetworkCall) => void;
  /** 覆盖耗时格式化 */
  formatDuration?: (ms: number) => string;
  /** 覆盖组件内部文案 */
  labels?: Partial<ToolCallsNetworkLabels>;
}

export type ToolCallsNetworkProps<TSource = ToolCallsNetworkData> = ToolCallsNetworkBaseProps &
  DataSourceProps<ToolCallsNetworkData, TSource>;
function LiveBadge({ label, compact = false }: { label: string; compact?: boolean }) {
  return (
    <output
      className={cn(
        "inline-flex items-center gap-1 rounded-md bg-trail/12 font-medium text-trail-strong",
        compact ? "px-1.5 py-0.5 text-[10px]" : "px-2 py-0.5 text-[11px]",
      )}
    >
      <span aria-hidden="true" className="size-1.5 rounded-full bg-current" />
      <span>{label}</span>
    </output>
  );
}

function NetworkFooter({
  calls,
  span,
  showLive,
  view,
}: {
  calls: readonly NetworkCall[];
  span: number;
  showLive: boolean;
  view: NetworkView;
}) {
  const { labels } = view;
  const failedCount = calls.filter((c) => c.status === "failed").length;
  const totalTokens = calls.reduce((sum, c) => sum + (c.tokensIn ?? 0) + (c.tokensOut ?? 0), 0);
  const tokenText =
    totalTokens >= 1000 ? `${(totalTokens / 1000).toFixed(1)}k` : String(totalTokens);
  return (
    <div
      data-slot="tool-calls-network-footer"
      className="flex flex-wrap items-center justify-between gap-2 border-t border-border/70 bg-muted/15 px-3 py-2 text-[11px] tabular-nums text-muted-foreground"
    >
      <div className="flex flex-wrap items-center gap-3">
        <span>{labels.callCount(calls.length)}</span>
        {failedCount > 0 ? (
          <span className="text-destructive">{labels.failedCount(failedCount)}</span>
        ) : null}
        {totalTokens > 0 ? <span>{labels.tokens(tokenText)}</span> : null}
      </div>
      <div className="flex items-center gap-2">
        <span>{labels.totalSpan(view.format(span))}</span>
        {showLive ? <LiveBadge compact label={labels.live} /> : null}
      </div>
    </div>
  );
}

function NetworkCallList({
  visibleCalls,
  agentMap,
  activeOpenId,
  compact,
  minStart,
  span,
  now,
  view,
  onToggle,
}: {
  visibleCalls: readonly NetworkCall[];
  agentMap: ReadonlyMap<string, NetworkAgent>;
  activeOpenId: string | null;
  compact: boolean;
  minStart: number;
  span: number;
  now: number;
  view: NetworkView;
  onToggle: (id: string) => void;
}) {
  return (
    <ul aria-label={view.labels.listLabel} className="m-0 max-h-72 list-none overflow-y-auto p-0">
      {visibleCalls.length > 0 ? (
        visibleCalls.map((call) => (
          <NetworkCallRow
            agentMap={agentMap}
            call={call}
            compact={compact}
            key={call.id}
            minStart={minStart}
            now={now}
            onSelect={() => onToggle(call.id)}
            selected={activeOpenId === call.id}
            span={span}
            view={view}
          />
        ))
      ) : (
        <li className="px-3 py-6 text-center text-xs text-muted-foreground">
          {view.labels.noMatch}
        </li>
      )}
    </ul>
  );
}

function NetworkTitleBar({
  title,
  live,
  view,
}: {
  title?: ReactNode;
  live?: boolean;
  view: NetworkView;
}) {
  if (!title) return null;
  return (
    <div
      data-slot="tool-calls-network-title"
      className="flex items-center justify-between border-b border-border/70 px-3 py-2 text-xs font-semibold text-foreground"
    >
      <span>{title}</span>
      {live ? <LiveBadge label={view.labels.live} /> : null}
    </div>
  );
}
function DrawerTimingView({
  call,
  duration,
  view,
}: {
  call: NetworkCall;
  duration: number;
  view: NetworkView;
}) {
  const { labels, format } = view;
  return (
    <div className="flex flex-col gap-1.5 rounded-lg border border-border/70 bg-muted/25 p-2.5 tabular-nums">
      <div className="flex justify-between text-muted-foreground">
        <span>{labels.phaseQueued}</span>
        <span className="text-foreground">{format(call.phases?.queued ?? 0)}</span>
      </div>
      <div className="flex justify-between text-muted-foreground">
        <span>{labels.phaseWaiting}</span>
        <span className="text-foreground">{format(call.phases?.waiting ?? 0)}</span>
      </div>
      <div className="flex justify-between border-t border-border/60 pt-1.5 font-medium text-foreground">
        <span>{labels.totalDuration}</span>
        <span>{format(duration)}</span>
      </div>
    </div>
  );
}

function DrawerRetriesView({ call, view }: { call: NetworkCall; view: NetworkView }) {
  if (!call.retries || call.retries.length === 0) {
    return <div className="text-muted-foreground">{view.labels.noRetries}</div>;
  }
  return (
    <ul className="m-0 flex list-none flex-col gap-1.5 p-0">
      {call.retries.map((retry, index) => (
        <li
          className="flex items-center justify-between gap-2 rounded-lg border border-border/70 bg-muted/25 px-2.5 py-1.5 tabular-nums"
          key={`${retry.start}-${index}`}
        >
          <span className="min-w-0 truncate text-foreground">
            {view.labels.retryAttempt(index + 1, retry.code, retry.error)}
          </span>
          <span className="shrink-0 text-muted-foreground">{view.format(retry.duration)}</span>
        </li>
      ))}
    </ul>
  );
}

const STATUS_LABEL_KEYS = {
  queued: "statusQueued",
  running: "statusRunning",
  done: "statusDone",
  failed: "statusFailed",
} as const satisfies Record<NetworkCall["status"], keyof ToolCallsNetworkLabels>;

function DrawerStatusActions({
  status,
  labels,
  onClose,
}: {
  status: NetworkCall["status"];
  labels: ToolCallsNetworkLabels;
  onClose: () => void;
}) {
  const label = labels[STATUS_LABEL_KEYS[status]];
  return (
    <div className="flex shrink-0 items-center gap-1.5">
      <span
        className={cn(
          "rounded-md px-1.5 py-0.5 text-[10px] font-medium",
          status === "failed"
            ? "bg-destructive/12 text-destructive"
            : status === "done"
              ? "bg-success/12 text-success"
              : "bg-muted text-muted-foreground",
        )}
      >
        {label}
      </span>
      <button
        aria-label={labels.closeDetail}
        className="inline-flex size-6 cursor-pointer items-center justify-center rounded-md text-muted-foreground hover:bg-muted hover:text-foreground focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-1 focus-visible:outline-ring"
        onClick={onClose}
        type="button"
      >
        <X aria-hidden="true" className="size-3.5" />
      </button>
    </div>
  );
}

function DrawerTitleRow({
  call,
  duration,
  view,
  onClose,
}: {
  call: NetworkCall;
  duration: number;
  view: NetworkView;
  onClose: () => void;
}) {
  const { labels } = view;
  return (
    <div className="flex items-start justify-between gap-2 px-3 pt-2.5 pb-1.5">
      <div className="flex min-w-0 items-center gap-2">
        <span className="inline-flex size-6 shrink-0 items-center justify-center rounded-md border border-border/70 bg-muted/35">
          <CallBrandIcon call={call} />
        </span>
        <div className="min-w-0">
          <div className="truncate text-xs font-semibold text-foreground">{call.name}</div>
          <div className="text-[11px] tabular-nums text-muted-foreground">
            {[
              call.kind === "llm" ? labels.kindLlm : labels.kindTool,
              call.code,
              view.format(duration),
            ]
              .filter(Boolean)
              .join(" · ")}
          </div>
        </div>
      </div>
      <DrawerStatusActions labels={labels} onClose={onClose} status={call.status} />
    </div>
  );
}

function DrawerTabs({
  call,
  tab,
  labels,
  onTabChange,
}: {
  call: NetworkCall;
  tab: DetailTabKey;
  labels: ToolCallsNetworkLabels;
  onTabChange: (next: DetailTabKey) => void;
}) {
  const tabs: readonly { key: DetailTabKey; label: string }[] = [
    { key: "request", label: labels.tabRequest },
    { key: "response", label: labels.tabResponse },
    { key: "timing", label: labels.tabTiming },
    { key: "retries", label: labels.tabRetries(call.retries?.length ?? 0) },
  ];
  return (
    <div className="px-3 pb-2">
      <div className="inline-flex max-w-full flex-wrap items-center gap-0.5 rounded-lg bg-muted/55 p-0.5">
        {tabs.map((item) => (
          <button
            aria-pressed={tab === item.key}
            className={cn(
              "cursor-pointer rounded-md px-2 py-1 text-[11px] transition-colors focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-1 focus-visible:outline-ring",
              tab === item.key
                ? "bg-card font-medium text-foreground shadow-[var(--ui-shadow-xs)]"
                : "text-muted-foreground hover:text-foreground",
            )}
            key={item.key}
            onClick={() => onTabChange(item.key)}
            type="button"
          >
            {item.label}
          </button>
        ))}
      </div>
    </div>
  );
}

function RetryCallButton({ label, onClick }: { label: string; onClick: () => void }) {
  return (
    <button
      className="mt-2 inline-flex cursor-pointer items-center gap-1 rounded-md bg-card px-2 py-1 text-[11px] font-medium text-foreground ring-1 ring-border hover:bg-muted focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-1 focus-visible:outline-ring"
      onClick={onClick}
      type="button"
    >
      <RotateCcw aria-hidden="true" className="size-3" />
      <span>{label}</span>
    </button>
  );
}

function usePayloadCopy(payloadText: string) {
  const [copied, setCopied] = useState(false);
  const timer = useRef<number | undefined>(undefined);
  useEffect(() => () => window.clearTimeout(timer.current), []);
  const copy = () => {
    if (!payloadText || typeof navigator === "undefined" || !navigator.clipboard) return;
    void navigator.clipboard.writeText(payloadText).then(() => {
      setCopied(true);
      window.clearTimeout(timer.current);
      timer.current = window.setTimeout(() => setCopied(false), 1200);
    });
  };
  return { copied, copy };
}

function payloadFor(call: NetworkCall, tab: DetailTabKey, fallback: string): string {
  if (tab === "request") return formatJsonPayload(call.request, fallback);
  if (tab === "response") return formatJsonPayload(call.error ?? call.response, fallback);
  return "";
}

function NetworkDetailDrawer({
  call,
  now,
  view,
  onClose,
  onRetryCall,
}: {
  call: NetworkCall;
  now: number;
  view: NetworkView;
  onClose: () => void;
  onRetryCall?: (call: NetworkCall) => void;
}) {
  const reduced = Boolean(useReducedMotion());
  const [tab, setTab] = useState<DetailTabKey>("request");
  const duration = callDuration(call, now);
  const payloadText = payloadFor(call, tab, view.labels.noPayload);
  const { copied, copy } = usePayloadCopy(payloadText);

  return (
    <motion.div
      animate={{ opacity: 1, y: 0 }}
      data-slot="tool-calls-network-drawer"
      className="flex min-w-0 flex-col border-t border-border/70 bg-card @min-[40rem]/tcn:border-t-0 @min-[40rem]/tcn:border-l"
      initial={reduced ? false : { opacity: 0, y: 4 }}
      transition={reduced ? { duration: 0 } : { duration: 0.2, ease: "easeOut" }}
    >
      <DrawerTitleRow call={call} duration={duration} onClose={onClose} view={view} />
      <DrawerTabs call={call} labels={view.labels} onTabChange={setTab} tab={tab} />
      <div className="px-3 pb-3 text-xs">
        {payloadText ? (
          <DrawerPayloadView
            copied={copied}
            copyLabel={view.labels.copyPayload}
            onCopy={copy}
            text={payloadText}
          />
        ) : null}
        {tab === "timing" ? <DrawerTimingView call={call} duration={duration} view={view} /> : null}
        {tab === "retries" ? <DrawerRetriesView call={call} view={view} /> : null}
        {call.status === "failed" && onRetryCall ? (
          <RetryCallButton label={view.labels.retryCall} onClick={() => onRetryCall(call)} />
        ) : null}
      </div>
    </motion.div>
  );
}
type NetworkSortKey = "start" | "name" | "size" | "duration";
type DetailTabKey = "request" | "response" | "timing" | "retries";

function callDuration(call: NetworkCall, now: number): number {
  const end = call.end ?? now;
  return Math.max(0, end - call.start);
}

function callSizeScore(call: NetworkCall): number {
  const tokens = (call.tokensIn ?? 0) + (call.tokensOut ?? 0);
  if (tokens > 0) return tokens;
  return call.bytes ?? 0;
}

/** 默认耗时格式：1 秒以上保留两位小数的秒，其余为毫秒 */
export function formatNetworkDuration(ms: number): string {
  if (ms >= 1000) return `${(ms / 1000).toFixed(2)}s`;
  return `${Math.round(ms)}ms`;
}

function formatCallSize(call: NetworkCall): string {
  const tokens = (call.tokensIn ?? 0) + (call.tokensOut ?? 0);
  if (tokens > 0) {
    return tokens >= 1000 ? `${(tokens / 1000).toFixed(1)}k tok` : `${tokens} tok`;
  }
  const bytes = call.bytes ?? 0;
  if (bytes >= 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  if (bytes > 0) return `${bytes} B`;
  return "—";
}

function matchesFilter(call: NetworkCall, filter: NetworkFilterKey): boolean {
  if (filter === "llm") return call.kind === "llm";
  if (filter === "tool") return call.kind === "tool";
  if (filter === "errors") return call.status === "failed" || Boolean(call.error);
  if (filter === "retries") return Boolean(call.retries && call.retries.length > 0);
  return true;
}

function filterAndSortCalls(
  calls: readonly NetworkCall[],
  filter: NetworkFilterKey,
  query: string,
  sortKey: NetworkSortKey,
  sortAsc: boolean,
  now: number,
): NetworkCall[] {
  const q = query.trim().toLowerCase();
  const filtered = calls.filter((call) => {
    if (!matchesFilter(call, filter)) return false;
    if (!q) return true;
    const hay = `${call.name} ${call.detail ?? ""} ${call.agent} ${call.code ?? ""}`.toLowerCase();
    return hay.includes(q);
  });

  const dir = sortAsc ? 1 : -1;
  // oxlint-disable-next-line unicorn/no-array-sort -- tsconfig 编译目标为 ES2022，不含 toSorted 类型声明
  return [...filtered].sort((a, b) => {
    if (sortKey === "name") return a.name.localeCompare(b.name) * dir;
    if (sortKey === "size") return (callSizeScore(a) - callSizeScore(b)) * dir;
    if (sortKey === "duration") return (callDuration(a, now) - callDuration(b, now)) * dir;
    return (a.start - b.start) * dir;
  });
}

function computeBounds(
  calls: readonly NetworkCall[],
  now?: number,
): {
  minStart: number;
  maxEnd: number;
  span: number;
} {
  if (calls.length === 0) return { minStart: 0, maxEnd: 1000, span: 1000 };
  let minStart = calls[0]!.start;
  let maxEnd = now ?? calls[0]!.end ?? calls[0]!.start;
  for (const call of calls) {
    if (call.start < minStart) minStart = call.start;
    const end = call.end ?? now ?? call.start;
    if (end > maxEnd) maxEnd = end;
  }
  return { minStart, maxEnd, span: Math.max(1, maxEnd - minStart) };
}

function formatJsonPayload(payload: unknown, fallback: string): string {
  if (payload === undefined) return fallback;
  if (typeof payload === "string") return payload;
  try {
    return JSON.stringify(payload, null, 2);
  } catch {
    return String(payload);
  }
}
function SunburstModelIcon() {
  const rays = [0, 45, 90, 135, 180, 225, 270, 315];
  return (
    <svg aria-hidden="true" className="size-3.5 shrink-0 text-commit-release" viewBox="0 0 16 16">
      {rays.map((deg) => (
        <line
          key={deg}
          stroke="currentColor"
          strokeLinecap="round"
          strokeWidth="1.7"
          transform={`rotate(${deg} 8 8)`}
          x1="8"
          x2="8"
          y1="2.2"
          y2="5.4"
        />
      ))}
    </svg>
  );
}

function DiamondModelIcon() {
  return (
    <svg aria-hidden="true" className="size-3.5 shrink-0 text-trail-strong" viewBox="0 0 16 16">
      <path d="M8 1.4L9.9 6.1L14.6 8L9.9 9.9L8 14.6L6.1 9.9L1.4 8L6.1 6.1Z" fill="currentColor" />
    </svg>
  );
}

function HexModelIcon() {
  return (
    <svg aria-hidden="true" className="size-3.5 shrink-0 text-foreground" viewBox="0 0 16 16">
      <polygon
        fill="none"
        points="8,1.8 13.4,4.9 13.4,11.1 8,14.2 2.6,11.1 2.6,4.9"
        stroke="currentColor"
        strokeLinejoin="round"
        strokeWidth="1.5"
      />
      <circle cx="8" cy="8" fill="currentColor" r="2.1" />
    </svg>
  );
}

const TOOL_ICON_RULES: readonly {
  tokens: readonly string[];
  Icon: typeof Wrench;
  tone: string;
}[] = [
  { tokens: ["git"], Icon: GitBranch, tone: "text-foreground/85" },
  { tokens: ["shell", "bash", "exec"], Icon: Terminal, tone: "text-foreground/85" },
  { tokens: ["browser", "web", "http"], Icon: Globe, tone: "text-trail-strong" },
  { tokens: ["metric", "sql", "query", "db"], Icon: Database, tone: "text-warning" },
  { tokens: ["doc", "notion", "file", "page"], Icon: FileText, tone: "text-context-file" },
  { tokens: ["search"], Icon: Search, tone: "text-trail-strong" },
];

function CallBrandIcon({ call }: { call: NetworkCall }) {
  const key = call.name.toLowerCase();
  if (call.kind === "llm") {
    if (["claude", "sonnet", "opus"].some((t) => key.includes(t))) return <SunburstModelIcon />;
    return key.includes("gemini") ? <DiamondModelIcon /> : <HexModelIcon />;
  }
  const hit = TOOL_ICON_RULES.find((rule) => rule.tokens.some((t) => key.includes(t)));
  const Icon = hit?.Icon ?? Wrench;
  const tone = hit?.tone ?? "text-muted-foreground";
  return <Icon aria-hidden="true" className={`size-3.5 shrink-0 ${tone}`} />;
}

function AgentPixelMark({ color }: { color?: string }) {
  const fill = color ?? "var(--ui-trail-strong)";
  const opacities = [0.35, 1, 0.35, 1, 0.25, 1, 0.35, 1, 0.35];
  return (
    <span aria-hidden="true" className="inline-grid size-2.5 shrink-0 grid-cols-3 gap-[1px]">
      {opacities.map((opacity, idx) => (
        <span className="rounded-[0.5px]" key={idx} style={{ backgroundColor: fill, opacity }} />
      ))}
    </span>
  );
}
export const DEFAULT_TOOL_CALLS_NETWORK_LABELS: ToolCallsNetworkLabels = {
  ...DEFAULT_DATA_STATE_LABELS,
  empty: "暂无调用记录",
  live: "实时",
  filterLegend: "按类型筛选调用",
  filterAll: "全部",
  filterLlm: "LLM",
  filterTool: "工具",
  filterErrors: "错误",
  filterRetries: "重试",
  searchLabel: "筛选调用",
  searchPlaceholder: "筛选调用名称或智能体…",
  columnName: "名称",
  columnSize: "大小",
  columnDuration: "耗时",
  columnWaterfall: "瀑布流",
  listLabel: "工具调用列表",
  noMatch: "没有匹配的调用记录。",
  callCount: (count) => `${count} 次调用`,
  failedCount: (count) => `${count} 失败`,
  tokens: (value) => `${value} tokens`,
  totalSpan: (value) => `总跨度 ${value}`,
  kindLlm: "模型调用",
  kindTool: "工具调用",
  statusQueued: "排队中",
  statusRunning: "运行中",
  statusDone: "完成",
  statusFailed: "失败",
  closeDetail: "关闭详情",
  tabRequest: "请求",
  tabResponse: "响应",
  tabTiming: "耗时",
  tabRetries: (count) => `重试 (${count})`,
  copyPayload: "复制载荷",
  noPayload: "无数据",
  phaseQueued: "排队等待",
  phaseWaiting: "首字节等待",
  totalDuration: "总耗时",
  noRetries: "该调用未发生重试。",
  retryAttempt: (index, code, error) =>
    [`第 ${index} 次重试`, code, error].filter(Boolean).join(" · "),
  retryCall: "重新发起",
};

/** 渲染所需的文案与耗时格式化 */
interface NetworkView {
  labels: ToolCallsNetworkLabels;
  format: (ms: number) => string;
}
/** 取值为纯文本的文案键 */
type LabelKey = {
  [K in keyof ToolCallsNetworkLabels]: ToolCallsNetworkLabels[K] extends string ? K : never;
}[keyof ToolCallsNetworkLabels];

const FILTER_OPTIONS: readonly { key: NetworkFilterKey; label: LabelKey }[] = [
  { key: "all", label: "filterAll" },
  { key: "llm", label: "filterLlm" },
  { key: "tool", label: "filterTool" },
  { key: "errors", label: "filterErrors" },
  { key: "retries", label: "filterRetries" },
];

function FilterRadioGroup({
  calls,
  filter,
  labels,
  onFilterChange,
}: {
  calls: readonly NetworkCall[];
  filter: NetworkFilterKey;
  labels: ToolCallsNetworkLabels;
  onFilterChange: (next: NetworkFilterKey) => void;
}) {
  const groupName = useId();
  return (
    <fieldset className="m-0 inline-flex min-w-0 max-w-full flex-wrap items-center gap-0.5 rounded-lg bg-muted/55 p-0.5 border-0">
      <legend className="sr-only">{labels.filterLegend}</legend>
      {FILTER_OPTIONS.map((opt) => {
        const count = calls.filter((c) => matchesFilter(c, opt.key)).length;
        const active = filter === opt.key;
        return (
          <label
            className={cn(
              "relative inline-flex cursor-pointer items-center gap-1 rounded-md px-2 py-1 text-xs transition-colors focus-within:outline-2 focus-within:outline-offset-1 focus-within:outline-ring",
              active
                ? "bg-card font-medium text-foreground shadow-[var(--ui-shadow-xs)]"
                : "text-muted-foreground hover:text-foreground",
            )}
            key={opt.key}
          >
            <input
              checked={active}
              className="absolute inset-0 m-0 cursor-pointer opacity-0"
              name={groupName}
              onChange={() => onFilterChange(opt.key)}
              type="radio"
              value={opt.key}
            />
            <span>{labels[opt.label]}</span>
            <span className="text-[11px] tabular-nums text-muted-foreground">{count}</span>
          </label>
        );
      })}
    </fieldset>
  );
}

function NetworkToolbar({
  calls,
  filter,
  onFilterChange,
  query,
  labels,
  onQueryChange,
}: {
  calls: readonly NetworkCall[];
  filter: NetworkFilterKey;
  onFilterChange: (next: NetworkFilterKey) => void;
  query: string;
  labels: ToolCallsNetworkLabels;
  onQueryChange: (next: string) => void;
}) {
  return (
    <div
      data-slot="tool-calls-network-toolbar"
      className="flex flex-wrap items-center justify-between gap-2 border-b border-border/70 px-3 py-2"
    >
      <FilterRadioGroup
        calls={calls}
        filter={filter}
        labels={labels}
        onFilterChange={onFilterChange}
      />
      <div className="relative min-w-0 basis-40 flex-1 sm:max-w-52 sm:flex-none">
        <Search
          aria-hidden="true"
          className="pointer-events-none absolute top-1/2 left-2.5 size-3.5 -translate-y-1/2 text-muted-foreground"
        />
        <input
          aria-label={labels.searchLabel}
          className="h-7 w-full rounded-lg border border-transparent bg-muted/55 pr-2.5 pl-8 text-xs text-foreground placeholder:text-muted-foreground focus-visible:border-border focus-visible:bg-card focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-1 focus-visible:outline-ring"
          onChange={(e) => onQueryChange(e.target.value)}
          placeholder={labels.searchPlaceholder}
          type="search"
          value={query}
        />
      </div>
    </div>
  );
}

function getWaterfallBarClass(call: NetworkCall): string {
  if (call.status === "failed") return "bg-destructive/25 ring-1 ring-destructive/70";
  return call.kind === "llm"
    ? "bg-context-file/30 ring-1 ring-context-file/65"
    : "bg-trail/25 ring-1 ring-trail/65";
}

function SortColButton({
  active,
  label,
  alignRight,
  withIcon,
  onClick,
}: {
  active: boolean;
  label: string;
  alignRight?: boolean;
  withIcon?: boolean;
  onClick: () => void;
}) {
  return (
    <button
      className={cn(
        "inline-flex cursor-pointer items-center gap-1 text-[11px] font-medium transition-colors focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-1 focus-visible:outline-ring",
        active ? "text-foreground" : "text-muted-foreground hover:text-foreground",
        alignRight && "justify-end",
      )}
      onClick={onClick}
      type="button"
    >
      <span>{label}</span>
      {withIcon ? <ArrowUpDown aria-hidden="true" className="size-3" /> : null}
    </button>
  );
}

const FULL_COLS: readonly {
  key: NetworkSortKey;
  label: LabelKey;
  alignRight?: boolean;
  withIcon?: boolean;
}[] = [
  { key: "name", label: "columnName", withIcon: true },
  { key: "size", label: "columnSize", alignRight: true },
  { key: "duration", label: "columnDuration", alignRight: true },
  { key: "start", label: "columnWaterfall" },
];

const COMPACT_COLS: readonly {
  key: NetworkSortKey;
  label: LabelKey;
  alignRight?: boolean;
  withIcon?: boolean;
}[] = [
  { key: "name", label: "columnName", withIcon: true },
  { key: "duration", label: "columnDuration", alignRight: true },
];

function NetworkColumnHeader({
  sortKey,
  onToggleSort,
  compact,
  labels,
}: {
  sortKey: NetworkSortKey;
  onToggleSort: (key: NetworkSortKey) => void;
  compact: boolean;
  labels: ToolCallsNetworkLabels;
}) {
  const cols = compact ? COMPACT_COLS : FULL_COLS;
  return (
    <div
      className={cn(
        "grid items-center gap-2 border-b border-border/70 bg-muted/15 px-3 py-1.5",
        compact
          ? "grid-cols-[minmax(0,1fr)_56px]"
          : "grid-cols-[minmax(0,1.6fr)_62px_62px_minmax(96px,1.2fr)]",
      )}
    >
      {cols.map((col) => (
        <SortColButton
          active={sortKey === col.key}
          alignRight={col.alignRight}
          key={col.key}
          label={labels[col.label]}
          onClick={() => onToggleSort(col.key)}
          withIcon={col.withIcon}
        />
      ))}
    </div>
  );
}

interface NetworkCallRowProps {
  call: NetworkCall;
  agentMap: ReadonlyMap<string, NetworkAgent>;
  selected: boolean;
  compact: boolean;
  minStart: number;
  span: number;
  now: number;
  view: NetworkView;
  onSelect: () => void;
}

function CallNameCell({ call, agent }: { call: NetworkCall; agent?: NetworkAgent }) {
  return (
    <span className="flex min-w-0 items-center gap-2">
      <span aria-hidden="true" className={networkStatusDotVariants({ status: call.status })} />
      <CallBrandIcon call={call} />
      <span className="flex min-w-0 flex-1 items-baseline gap-1.5">
        <span className="shrink-0 font-medium text-foreground">{call.name}</span>
        {call.detail ? (
          <span className="min-w-0 truncate text-[11px] font-normal text-muted-foreground">
            {call.detail}
          </span>
        ) : null}
      </span>
      {agent ? (
        <span className="hidden shrink-0 items-center gap-1 text-[11px] text-muted-foreground sm:inline-flex">
          <AgentPixelMark color={agent.color} />
          <span>{agent.name}</span>
        </span>
      ) : null}
    </span>
  );
}

function WaterfallBarCell({
  call,
  left,
  width,
  reduced,
}: {
  call: NetworkCall;
  left: number;
  width: number;
  reduced: boolean;
}) {
  return (
    <span className="relative flex h-4 items-center">
      <span className="h-[1px] w-full bg-border/50" />
      <motion.span
        animate={{ width: `${width}%`, left: `${left}%` }}
        className={cn("absolute h-2.5 rounded-[3px]", getWaterfallBarClass(call))}
        initial={reduced ? false : { width: 0, left: `${left}%` }}
        transition={reduced ? { duration: 0 } : { duration: 0.28, ease: "easeOut" }}
      />
    </span>
  );
}

function NetworkCallRow(props: NetworkCallRowProps) {
  const reduced = Boolean(useReducedMotion());
  const { call } = props;
  const duration = callDuration(call, props.now);
  const left = ((call.start - props.minStart) / props.span) * 100;
  const width = Math.min(100 - left, Math.max(3, (duration / props.span) * 100));
  const durationText =
    call.code && call.status === "failed" ? call.code : props.view.format(duration);

  return (
    <li data-slot="tool-calls-network-row" className="border-b border-border/45 last:border-b-0">
      <button
        aria-expanded={props.selected}
        className={cn(
          "grid w-full cursor-pointer items-center gap-2 px-3 py-2 text-left text-xs transition-colors focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-[-2px] focus-visible:outline-ring",
          props.compact
            ? "grid-cols-[minmax(0,1fr)_56px]"
            : "grid-cols-[minmax(0,1.6fr)_62px_62px_minmax(96px,1.2fr)]",
          props.selected ? "bg-muted/75" : "hover:bg-muted/35",
        )}
        onClick={props.onSelect}
        type="button"
      >
        <CallNameCell agent={props.agentMap.get(call.agent)} call={call} />
        {!props.compact ? (
          <span className="text-right text-[11px] tabular-nums text-muted-foreground">
            {formatCallSize(call)}
          </span>
        ) : null}
        <span
          className={cn(
            "text-right text-[11px] tabular-nums",
            call.status === "failed" ? "font-medium text-destructive" : "text-muted-foreground",
          )}
        >
          {durationText}
        </span>
        {!props.compact ? (
          <WaterfallBarCell call={call} left={left} width={width} reduced={reduced} />
        ) : null}
      </button>
    </li>
  );
}
function renderHighlightedLine(line: string, index: number) {
  const match = /^(\s*)("[^"]+")(:\s*)(.*)$/.exec(line);
  if (!match) {
    return (
      <span className="block text-muted-foreground" key={index}>
        {line}
      </span>
    );
  }
  const [, indent, key, colon, rawVal] = match;
  const val = rawVal ?? "";
  const valCls = val.startsWith('"')
    ? "text-trail-strong"
    : /^(?:-?\d|true|false|null)/.test(val)
      ? "text-warning"
      : "text-muted-foreground";
  return (
    <span className="block" key={index}>
      <span>{indent}</span>
      <span className="text-foreground">{key}</span>
      <span className="text-muted-foreground">{colon}</span>
      <span className={valCls}>{val}</span>
    </span>
  );
}

function DrawerPayloadView({
  text,
  copied,
  copyLabel,
  onCopy,
}: {
  text: string;
  copied: boolean;
  copyLabel: string;
  onCopy: () => void;
}) {
  return (
    <div className="relative min-w-0">
      <button
        aria-label={copyLabel}
        className="absolute top-2 right-2 inline-flex size-6 cursor-pointer items-center justify-center rounded-md border border-border/80 bg-card text-muted-foreground shadow-[var(--ui-shadow-xs)] transition-colors hover:text-foreground focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-1 focus-visible:outline-ring"
        onClick={onCopy}
        type="button"
      >
        {copied ? (
          <Check aria-hidden="true" className="size-3 text-success" />
        ) : (
          <Copy aria-hidden="true" className="size-3" />
        )}
      </button>
      <pre
        className="m-0 max-h-52 max-w-full overflow-auto rounded-lg border border-border/70 bg-muted/35 p-2.5 pr-9 font-mono text-[11px] leading-relaxed text-foreground focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-1 focus-visible:outline-ring"
        // oxlint-disable-next-line jsx-a11y/no-noninteractive-tabindex -- 滚动代码容器需要键盘可聚焦
        tabIndex={0}
      >
        <span className="sr-only select-none">{text}</span>
        <code aria-hidden="true" className="block">
          {text.split("\n").map(renderHighlightedLine)}
        </code>
      </pre>
    </div>
  );
}
function getOverviewBarColor(call: NetworkCall): string {
  if (call.status === "failed") return "bg-destructive/80";
  return call.kind === "llm" ? "bg-context-file/80" : "bg-trail/85";
}

interface NetworkOverviewStripProps {
  calls: readonly NetworkCall[];
  minStart: number;
  span: number;
  now: number;
  live?: boolean;
  format: (ms: number) => string;
}

const OVERVIEW_TICKS = [0.25, 0.5, 0.75] as const;

function OverviewBar({
  call,
  idx,
  minStart,
  span,
  now,
}: {
  call: NetworkCall;
  idx: number;
  minStart: number;
  span: number;
  now: number;
}) {
  const left = ((call.start - minStart) / span) * 100;
  const width = Math.max(1.8, (callDuration(call, now) / span) * 100);
  return (
    <span
      className={cn("absolute h-[3px] rounded-full", getOverviewBarColor(call))}
      style={{ left: `${left}%`, width: `${width}%`, top: `${48 + (idx % 4) * 12}%` }}
    />
  );
}

function NetworkOverviewStrip({
  calls,
  minStart,
  span,
  now,
  live,
  format,
}: NetworkOverviewStripProps) {
  return (
    <div
      aria-hidden="true"
      data-slot="tool-calls-network-overview"
      className="relative h-12 w-full border-b border-border/70 bg-muted/20 px-3 py-1.5"
    >
      <div className="relative h-full w-full overflow-hidden rounded-md border border-border/60 bg-card/85">
        {OVERVIEW_TICKS.map((frac) => (
          <span
            className="pointer-events-none absolute inset-y-0 border-l border-border/60"
            key={frac}
            style={{ left: `${frac * 100}%` }}
          >
            <span className="absolute top-0.5 left-1 text-[9px] leading-none tabular-nums text-muted-foreground">
              {format(Math.round(span * frac))}
            </span>
          </span>
        ))}
        {calls.map((call, idx) => (
          <OverviewBar
            key={call.id}
            call={call}
            idx={idx}
            minStart={minStart}
            span={span}
            now={now}
          />
        ))}
        {live ? (
          <span className="pointer-events-none absolute inset-y-0 right-1 w-[1.5px] bg-trail-strong/75" />
        ) : null}
      </div>
    </div>
  );
}
/** 去掉组件自身的属性，剩余原生属性透传到根节点 */
function nativeDivProps<TSource>(props: ToolCallsNetworkProps<TSource>) {
  const {
    data: _data,
    adapter: _adapter,
    status: _status,
    error: _error,
    onRetry: _onRetry,
    loadingState: _loadingState,
    emptyState: _emptyState,
    errorState: _errorState,
    now: _now,
    live: _live,
    openId: _openId,
    defaultOpenId: _defaultOpenId,
    onOpenChange: _onOpenChange,
    filter: _filter,
    defaultFilter: _defaultFilter,
    onFilterChange: _onFilterChange,
    title: _title,
    surface: _surface,
    onRetryCall: _onRetryCall,
    formatDuration: _formatDuration,
    labels: _labels,
    className: _className,
    ...rest
  } = props;
  return rest;
}

function useNetworkState(props: ToolCallsNetworkBaseProps, data: ToolCallsNetworkData) {
  const [innerFilter, setInnerFilter] = useState<NetworkFilterKey>(props.defaultFilter ?? "all");
  const [query, setQuery] = useState("");
  const [sortKey, setSortKey] = useState<NetworkSortKey>("start");
  const [sortAsc, setSortAsc] = useState(true);
  const [innerOpenId, setInnerOpenId] = useState<string | null>(props.defaultOpenId ?? null);

  const filter = props.filter ?? innerFilter;
  const activeOpenId = props.openId === undefined ? innerOpenId : props.openId;
  const bounds = useMemo(() => computeBounds(data.calls, props.now), [data.calls, props.now]);
  const effectiveNow = props.now ?? bounds.maxEnd;
  const visibleCalls = useMemo(
    () => filterAndSortCalls(data.calls, filter, query, sortKey, sortAsc, effectiveNow),
    [data.calls, filter, query, sortKey, sortAsc, effectiveNow],
  );
  const agentMap = useMemo(
    () => new Map<string, NetworkAgent>((data.agents ?? []).map((a) => [a.id, a])),
    [data.agents],
  );
  const setFilter = (next: NetworkFilterKey) => {
    if (props.filter === undefined) setInnerFilter(next);
    props.onFilterChange?.(next);
  };
  const setOpenId = (next: string | null) => {
    if (props.openId === undefined) setInnerOpenId(next);
    props.onOpenChange?.(next);
  };
  const toggleSort = (nextKey: NetworkSortKey) => {
    setSortAsc((prev) => (sortKey === nextKey ? !prev : true));
    setSortKey(nextKey);
  };
  return {
    filter,
    setFilter,
    query,
    setQuery,
    sortKey,
    toggleSort,
    activeOpenId,
    setOpenId,
    bounds,
    effectiveNow,
    visibleCalls,
    agentMap,
  };
}

function NetworkScrollTable({
  s,
  compact,
  view,
}: {
  s: ReturnType<typeof useNetworkState>;
  compact: boolean;
  view: NetworkView;
}) {
  return (
    <div
      // oxlint-disable-next-line jsx-a11y/no-noninteractive-tabindex -- 窄屏支持键盘横向滚动浏览瀑布流列
      tabIndex={0}
      className="min-w-0 overflow-x-auto focus-visible:outline-2 focus-visible:outline-solid focus-visible:-outline-offset-2 focus-visible:outline-ring"
    >
      <div className={compact ? "min-w-[14rem]" : "min-w-[23rem]"}>
        <NetworkColumnHeader
          compact={compact}
          labels={view.labels}
          onToggleSort={s.toggleSort}
          sortKey={s.sortKey}
        />
        <NetworkCallList
          activeOpenId={s.activeOpenId}
          agentMap={s.agentMap}
          compact={compact}
          minStart={s.bounds.minStart}
          now={s.effectiveNow}
          onToggle={(id) => s.setOpenId(s.activeOpenId === id ? null : id)}
          span={s.bounds.span}
          view={view}
          visibleCalls={s.visibleCalls}
        />
      </div>
    </div>
  );
}

function NetworkMainPane({
  s,
  selectedCall,
  onRetryCall,
  view,
}: {
  s: ReturnType<typeof useNetworkState>;
  selectedCall: ToolCallsNetworkData["calls"][number] | null;
  onRetryCall: ToolCallsNetworkBaseProps["onRetryCall"];
  view: NetworkView;
}) {
  return (
    <div
      className={cn(
        "grid min-w-0 grid-cols-1",
        selectedCall ? "@min-[40rem]/tcn:grid-cols-[minmax(0,1fr)_18.5rem]" : "",
      )}
    >
      <NetworkScrollTable compact={selectedCall !== null} s={s} view={view} />
      {selectedCall ? (
        <NetworkDetailDrawer
          call={selectedCall}
          now={s.effectiveNow}
          onClose={() => s.setOpenId(null)}
          onRetryCall={onRetryCall}
          view={view}
        />
      ) : null}
    </div>
  );
}

interface NetworkContentProps {
  props: ToolCallsNetworkBaseProps;
  data: ToolCallsNetworkData;
  view: NetworkView;
}

function NetworkContent({ props, data, view }: NetworkContentProps) {
  const s = useNetworkState(props, data);
  const selectedCall = data.calls.find((c) => c.id === s.activeOpenId) ?? null;
  return (
    <>
      <NetworkToolbar
        calls={data.calls}
        filter={s.filter}
        labels={view.labels}
        onFilterChange={s.setFilter}
        onQueryChange={s.setQuery}
        query={s.query}
      />
      <NetworkOverviewStrip
        calls={data.calls}
        format={view.format}
        live={props.live}
        minStart={s.bounds.minStart}
        now={s.effectiveNow}
        span={s.bounds.span}
      />
      <NetworkMainPane
        s={s}
        selectedCall={selectedCall}
        onRetryCall={props.onRetryCall}
        view={view}
      />
      <NetworkFooter
        calls={data.calls}
        showLive={!props.title && Boolean(props.live)}
        span={s.bounds.span}
        view={view}
      />
    </>
  );
}

export function ToolCallsNetwork<TSource = ToolCallsNetworkData>(
  props: ToolCallsNetworkProps<TSource>,
) {
  const data = useAdaptedData(props);
  const status = resolveDataStatus(props.status, !data || data.calls.length === 0);
  const surface = props.surface ?? "clean";
  const labels = useMemo(
    () => ({ ...DEFAULT_TOOL_CALLS_NETWORK_LABELS, ...props.labels }),
    [props.labels],
  );
  const view: NetworkView = { labels, format: props.formatDuration ?? formatNetworkDuration };
  const body = (
    <>
      <NetworkTitleBar live={props.live} title={props.title} view={view} />
      <DataState
        status={status}
        error={props.error}
        onRetry={props.onRetry}
        loadingState={props.loadingState}
        emptyState={props.emptyState}
        errorState={props.errorState}
        labels={labels}
        skeletonRows={5}
      >
        {data && <NetworkContent props={props} data={data} view={view} />}
      </DataState>
    </>
  );

  return (
    <div
      {...nativeDivProps(props)}
      aria-busy={status === "loading" || undefined}
      className={cn(toolCallsNetworkVariants({ surface }), props.className)}
      data-slot="tool-calls-network"
      data-status={status}
      data-surface={surface}
    >
      {surface === "classic" ? (
        <div className="mt-1.5 flex flex-col overflow-hidden rounded-[14px] bg-card ring-1 ring-border/75">
          {body}
        </div>
      ) : (
        body
      )}
    </div>
  );
}
