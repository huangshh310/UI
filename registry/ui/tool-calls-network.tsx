// 本文件由 scripts/generate-registry.mjs 从组件源码生成，请勿手工修改。
"use client";

import { cn } from "@/lib/utils";
import {
  ArrowUpDown,
  Check,
  Copy,
  Database,
  FileText,
  GitBranch,
  Globe,
  Search,
  Terminal,
  Wrench,
  X,
} from "lucide-react";
import { motion, useReducedMotion } from "motion/react";
import { type ComponentProps, useId, useMemo, useState } from "react";

export function toolCallsNetworkVariants({
  surface = "clean",
}: { surface?: ToolCallsNetworkSurface } = {}) {
  return cn(
    "@container/tcn relative flex w-full flex-col overflow-hidden text-card-foreground",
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

export interface ToolCallsNetworkProps extends Omit<ComponentProps<"div">, "children"> {
  calls: readonly NetworkCall[];
  agents?: readonly NetworkAgent[];
  now?: number;
  live?: boolean;
  openId?: string | null;
  defaultOpenId?: string | null;
  onOpenChange?: (id: string | null) => void;
  title?: string;
  surface?: ToolCallsNetworkSurface;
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
  onCopy,
}: {
  text: string;
  copied: boolean;
  onCopy: () => void;
}) {
  return (
    <div className="relative">
      <button
        aria-label="复制载荷"
        className="absolute top-2 right-2 inline-flex size-6 cursor-pointer items-center justify-center rounded-md border border-border/80 bg-card text-muted-foreground shadow-[var(--ui-shadow-xs)] transition-colors hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-ring"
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
        className="m-0 max-h-52 overflow-auto rounded-lg border border-border/70 bg-muted/35 p-2.5 pr-9 font-mono text-[11px] leading-relaxed text-foreground focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-ring"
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

function DrawerTimingView({ call, duration }: { call: NetworkCall; duration: number }) {
  return (
    <div className="flex flex-col gap-1.5 rounded-lg border border-border/70 bg-muted/25 p-2.5 tabular-nums">
      <div className="flex justify-between text-muted-foreground">
        <span>排队等待</span>
        <span className="text-foreground">{formatDuration(call.phases?.queued ?? 0)}</span>
      </div>
      <div className="flex justify-between text-muted-foreground">
        <span>首字节等待</span>
        <span className="text-foreground">{formatDuration(call.phases?.waiting ?? 0)}</span>
      </div>
      <div className="flex justify-between border-t border-border/60 pt-1.5 font-medium text-foreground">
        <span>总耗时</span>
        <span>{formatDuration(duration)}</span>
      </div>
    </div>
  );
}

function DrawerRetriesView({ call }: { call: NetworkCall }) {
  if (!call.retries || call.retries.length === 0) {
    return <div className="text-muted-foreground">该调用未发生重试。</div>;
  }
  return (
    <ul className="m-0 flex list-none flex-col gap-1.5 p-0">
      {call.retries.map((retry, index) => (
        <li
          className="flex items-center justify-between gap-2 rounded-lg border border-border/70 bg-muted/25 px-2.5 py-1.5 tabular-nums"
          key={`${retry.start}-${index}`}
        >
          <span className="min-w-0 truncate text-foreground">
            第 {index + 1} 次重试 {retry.code ? `· ${retry.code}` : ""}
            {retry.error ? ` · ${retry.error}` : ""}
          </span>
          <span className="shrink-0 text-muted-foreground">{formatDuration(retry.duration)}</span>
        </li>
      ))}
    </ul>
  );
}

function DrawerStatusActions({
  status,
  onClose,
}: {
  status: NetworkCall["status"];
  onClose: () => void;
}) {
  const label = status === "failed" ? "失败" : status === "running" ? "运行中" : "完成";
  return (
    <div className="flex shrink-0 items-center gap-1.5">
      <span
        className={cn(
          "rounded-md px-1.5 py-0.5 text-[10px] font-medium",
          status === "failed" ? "bg-destructive/12 text-destructive" : "bg-success/12 text-success",
        )}
      >
        {label}
      </span>
      <button
        aria-label="关闭详情"
        className="inline-flex size-6 cursor-pointer items-center justify-center rounded-md text-muted-foreground hover:bg-muted hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-ring"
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
  onClose,
}: {
  call: NetworkCall;
  duration: number;
  onClose: () => void;
}) {
  return (
    <div className="flex items-start justify-between gap-2 px-3 pt-2.5 pb-1.5">
      <div className="flex min-w-0 items-center gap-2">
        <span className="inline-flex size-6 shrink-0 items-center justify-center rounded-md border border-border/70 bg-muted/35">
          <CallBrandIcon call={call} />
        </span>
        <div className="min-w-0">
          <div className="truncate text-xs font-semibold text-foreground">{call.name}</div>
          <div className="text-[11px] tabular-nums text-muted-foreground">
            {call.kind === "llm" ? "模型调用" : "工具调用"} · {call.code ?? "200"} ·{" "}
            {formatDuration(duration)}
          </div>
        </div>
      </div>
      <DrawerStatusActions onClose={onClose} status={call.status} />
    </div>
  );
}

function DrawerTabs({
  call,
  tab,
  onTabChange,
}: {
  call: NetworkCall;
  tab: DetailTabKey;
  onTabChange: (next: DetailTabKey) => void;
}) {
  const tabs: readonly { key: DetailTabKey; label: string }[] = [
    { key: "request", label: "请求" },
    { key: "response", label: "响应" },
    { key: "timing", label: "耗时" },
    { key: "retries", label: `重试 (${call.retries?.length ?? 0})` },
  ];
  return (
    <div className="px-3 pb-2">
      <div className="inline-flex items-center gap-0.5 rounded-lg bg-muted/55 p-0.5">
        {tabs.map((item) => (
          <button
            aria-pressed={tab === item.key}
            className={cn(
              "cursor-pointer rounded-md px-2 py-1 text-[11px] transition-colors focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-ring",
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

function NetworkDetailDrawer({
  call,
  now,
  onClose,
}: {
  call: NetworkCall;
  now: number;
  onClose: () => void;
}) {
  const reduced = Boolean(useReducedMotion());
  const [tab, setTab] = useState<DetailTabKey>("request");
  const [copied, setCopied] = useState(false);
  const duration = callDuration(call, now);
  const payloadText =
    tab === "request"
      ? formatJsonPayload(call.request)
      : tab === "response"
        ? formatJsonPayload(call.error ?? call.response)
        : "";

  const handleCopy = () => {
    if (!payloadText || typeof navigator === "undefined" || !navigator.clipboard) return;
    void navigator.clipboard.writeText(payloadText).then(() => {
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1200);
    });
  };

  return (
    <motion.div
      animate={{ opacity: 1, x: 0 }}
      className="flex flex-col border-t border-border/70 bg-card @min-[40rem]/tcn:border-t-0 @min-[40rem]/tcn:border-l"
      initial={reduced ? false : { opacity: 0, x: 8 }}
      transition={reduced ? { duration: 0 } : { duration: 0.2, ease: "easeOut" }}
    >
      <DrawerTitleRow call={call} duration={duration} onClose={onClose} />
      <DrawerTabs call={call} onTabChange={setTab} tab={tab} />
      <div className="px-3 pb-3 text-xs">
        {payloadText ? (
          <DrawerPayloadView copied={copied} onCopy={handleCopy} text={payloadText} />
        ) : null}
        {tab === "timing" ? <DrawerTimingView call={call} duration={duration} /> : null}
        {tab === "retries" ? <DrawerRetriesView call={call} /> : null}
      </div>
    </motion.div>
  );
}
type NetworkFilterKey = "all" | "llm" | "tool" | "errors" | "retries";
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

function formatDuration(ms: number): string {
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

function formatJsonPayload(payload: unknown): string {
  if (payload === undefined) return "无数据";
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
const FILTER_OPTIONS: readonly { key: NetworkFilterKey; label: string }[] = [
  { key: "all", label: "全部" },
  { key: "llm", label: "LLM" },
  { key: "tool", label: "工具" },
  { key: "errors", label: "错误" },
  { key: "retries", label: "重试" },
];

function FilterRadioGroup({
  calls,
  filter,
  onFilterChange,
}: {
  calls: readonly NetworkCall[];
  filter: NetworkFilterKey;
  onFilterChange: (next: NetworkFilterKey) => void;
}) {
  const groupName = useId();
  return (
    <fieldset className="m-0 inline-flex flex-wrap items-center gap-0.5 rounded-lg bg-muted/55 p-0.5 border-0">
      <legend className="sr-only">按类型筛选调用</legend>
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
            <span>{opt.label}</span>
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
  onQueryChange,
}: {
  calls: readonly NetworkCall[];
  filter: NetworkFilterKey;
  onFilterChange: (next: NetworkFilterKey) => void;
  query: string;
  onQueryChange: (next: string) => void;
}) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border/70 px-3 py-2">
      <FilterRadioGroup calls={calls} filter={filter} onFilterChange={onFilterChange} />
      <div className="relative min-w-40 flex-1 sm:max-w-52 sm:flex-none">
        <Search
          aria-hidden="true"
          className="pointer-events-none absolute top-1/2 left-2.5 size-3.5 -translate-y-1/2 text-muted-foreground"
        />
        <input
          aria-label="筛选调用"
          className="h-7 w-full rounded-lg border border-transparent bg-muted/55 pr-2.5 pl-8 text-xs text-foreground placeholder:text-muted-foreground focus-visible:border-border focus-visible:bg-card focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-ring"
          onChange={(e) => onQueryChange(e.target.value)}
          placeholder="筛选调用名称或智能体…"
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
        "inline-flex cursor-pointer items-center gap-1 text-[11px] font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-ring",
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
  label: string;
  alignRight?: boolean;
  withIcon?: boolean;
}[] = [
  { key: "name", label: "名称", withIcon: true },
  { key: "size", label: "大小", alignRight: true },
  { key: "duration", label: "耗时", alignRight: true },
  { key: "start", label: "瀑布流" },
];

const COMPACT_COLS: readonly {
  key: NetworkSortKey;
  label: string;
  alignRight?: boolean;
  withIcon?: boolean;
}[] = [
  { key: "name", label: "名称", withIcon: true },
  { key: "duration", label: "耗时", alignRight: true },
];

function NetworkColumnHeader({
  sortKey,
  onToggleSort,
  compact,
}: {
  sortKey: NetworkSortKey;
  onToggleSort: (key: NetworkSortKey) => void;
  compact: boolean;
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
          label={col.label}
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

function NetworkCallRow(props: NetworkCallRowProps) {
  const reduced = Boolean(useReducedMotion());
  const { call } = props;
  const duration = callDuration(call, props.now);
  const left = ((call.start - props.minStart) / props.span) * 100;
  const width = Math.min(100 - left, Math.max(3, (duration / props.span) * 100));
  const durationText = call.code && call.status === "failed" ? call.code : formatDuration(duration);

  return (
    <li className="border-b border-border/45 last:border-b-0">
      <button
        aria-expanded={props.selected}
        className={cn(
          "grid w-full cursor-pointer items-center gap-2 px-3 py-2 text-left text-xs transition-colors focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-ring",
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
          <span className="relative flex h-4 items-center">
            <span className="h-[1px] w-full bg-border/50" />
            <motion.span
              animate={{ width: `${width}%`, left: `${left}%` }}
              className={cn("absolute h-2.5 rounded-[3px]", getWaterfallBarClass(call))}
              initial={reduced ? false : { width: 0, left: `${left}%` }}
              transition={reduced ? { duration: 0 } : { duration: 0.28, ease: "easeOut" }}
            />
          </span>
        ) : null}
      </button>
    </li>
  );
}
function getOverviewBarColor(call: NetworkCall): string {
  if (call.status === "failed") return "bg-destructive/80";
  return call.kind === "llm" ? "bg-context-file/80" : "bg-trail/85";
}

function NetworkOverviewStrip({
  calls,
  minStart,
  span,
  now,
  live,
}: {
  calls: readonly NetworkCall[];
  minStart: number;
  span: number;
  now: number;
  live?: boolean;
}) {
  const ticks = [0.25, 0.5, 0.75];
  return (
    <div
      aria-hidden="true"
      className="relative h-12 w-full border-b border-border/70 bg-muted/20 px-3 py-1.5"
    >
      <div className="relative h-full w-full overflow-hidden rounded-md border border-border/60 bg-card/85">
        {ticks.map((frac) => (
          <span
            className="pointer-events-none absolute inset-y-0 border-l border-border/60"
            key={frac}
            style={{ left: `${frac * 100}%` }}
          >
            <span className="absolute top-0.5 left-1 text-[9px] leading-none tabular-nums text-muted-foreground">
              {formatDuration(Math.round(span * frac))}
            </span>
          </span>
        ))}
        {calls.map((call, idx) => {
          const left = ((call.start - minStart) / span) * 100;
          const width = Math.max(1.8, (callDuration(call, now) / span) * 100);
          return (
            <span
              className={cn("absolute h-[3px] rounded-full", getOverviewBarColor(call))}
              key={call.id}
              style={{ left: `${left}%`, width: `${width}%`, top: `${48 + (idx % 4) * 12}%` }}
            />
          );
        })}
        {live ? (
          <span className="pointer-events-none absolute inset-y-0 right-1 w-[1.5px] bg-trail-strong/75" />
        ) : null}
      </div>
    </div>
  );
}
function LiveBadge({ compact = false }: { compact?: boolean }) {
  return (
    <output
      className={cn(
        "inline-flex items-center gap-1 rounded-md bg-trail/12 font-medium text-trail-strong",
        compact ? "px-1.5 py-0.5 text-[10px]" : "px-2 py-0.5 text-[11px]",
      )}
    >
      <span aria-hidden="true" className="size-1.5 rounded-full bg-current" />
      <span>实时</span>
    </output>
  );
}

function NetworkFooter({
  calls,
  span,
  showLive,
}: {
  calls: readonly NetworkCall[];
  span: number;
  showLive: boolean;
}) {
  const failedCount = calls.filter((c) => c.status === "failed").length;
  const totalTokens = calls.reduce((sum, c) => sum + (c.tokensIn ?? 0) + (c.tokensOut ?? 0), 0);
  const tokenText =
    totalTokens >= 1000 ? `${(totalTokens / 1000).toFixed(1)}k` : String(totalTokens);
  return (
    <div className="flex flex-wrap items-center justify-between gap-2 border-t border-border/70 bg-muted/15 px-3 py-2 text-[11px] tabular-nums text-muted-foreground">
      <div className="flex flex-wrap items-center gap-3">
        <span>{calls.length} 次调用</span>
        {failedCount > 0 ? <span className="text-destructive">{failedCount} 失败</span> : null}
        {totalTokens > 0 ? <span>{tokenText} tokens</span> : null}
      </div>
      <div className="flex items-center gap-2">
        <span>总跨度 {formatDuration(span)}</span>
        {showLive ? <LiveBadge compact /> : null}
      </div>
    </div>
  );
}

function stripNetworkProps(props: ToolCallsNetworkProps) {
  const {
    calls: _c,
    agents: _a,
    now: _n,
    live: _l,
    openId: _o,
    defaultOpenId: _do,
    onOpenChange: _oc,
    title: _t,
    surface: _s,
    className: _cn,
    ...rest
  } = props;
  return rest;
}

function NetworkCallList({
  visibleCalls,
  agentMap,
  activeOpenId,
  compact,
  minStart,
  span,
  now,
  onToggle,
}: {
  visibleCalls: readonly NetworkCall[];
  agentMap: ReadonlyMap<string, NetworkAgent>;
  activeOpenId: string | null;
  compact: boolean;
  minStart: number;
  span: number;
  now: number;
  onToggle: (id: string) => void;
}) {
  return (
    <ul aria-label="工具调用列表" className="m-0 max-h-72 list-none overflow-y-auto p-0">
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
          />
        ))
      ) : (
        <li className="px-3 py-6 text-center text-xs text-muted-foreground">
          没有匹配的调用记录。
        </li>
      )}
    </ul>
  );
}

function useNetworkState(props: ToolCallsNetworkProps) {
  const [filter, setFilter] = useState<NetworkFilterKey>("all");
  const [query, setQuery] = useState("");
  const [sortKey, setSortKey] = useState<NetworkSortKey>("start");
  const [sortAsc, setSortAsc] = useState(true);
  const [internalOpenId, setInternalOpenId] = useState<string | null>(props.defaultOpenId ?? null);

  const activeOpenId = props.openId !== undefined ? props.openId : internalOpenId;
  const bounds = useMemo(() => computeBounds(props.calls, props.now), [props.calls, props.now]);
  const effectiveNow = props.now ?? bounds.maxEnd;
  const visibleCalls = useMemo(
    () => filterAndSortCalls(props.calls, filter, query, sortKey, sortAsc, effectiveNow),
    [props.calls, filter, query, sortKey, sortAsc, effectiveNow],
  );
  const agentMap = useMemo(
    () => new Map<string, NetworkAgent>((props.agents ?? []).map((a) => [a.id, a])),
    [props.agents],
  );
  const setOpenId = (next: string | null) => {
    if (props.openId === undefined) setInternalOpenId(next);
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

function NetworkTitleBar({ title, live }: { title?: string; live?: boolean }) {
  if (!title) return null;
  return (
    <div className="flex items-center justify-between border-b border-border/70 px-3 py-2 text-xs font-semibold text-foreground">
      <span>{title}</span>
      {live ? <LiveBadge /> : null}
    </div>
  );
}

function NetworkScrollTable({
  s,
  compact,
}: {
  s: ReturnType<typeof useNetworkState>;
  compact: boolean;
}) {
  return (
    <div
      // oxlint-disable-next-line jsx-a11y/no-noninteractive-tabindex -- 窄屏支持键盘横向滚动浏览瀑布流列
      tabIndex={0}
      className="min-w-0 overflow-x-auto focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring"
    >
      <div className={compact ? "min-w-[14rem]" : "min-w-[23rem]"}>
        <NetworkColumnHeader compact={compact} onToggleSort={s.toggleSort} sortKey={s.sortKey} />
        <NetworkCallList
          activeOpenId={s.activeOpenId}
          agentMap={s.agentMap}
          compact={compact}
          minStart={s.bounds.minStart}
          now={s.effectiveNow}
          onToggle={(id) => s.setOpenId(s.activeOpenId === id ? null : id)}
          span={s.bounds.span}
          visibleCalls={s.visibleCalls}
        />
      </div>
    </div>
  );
}

function NetworkSurfaceBody({
  props,
  s,
}: {
  props: ToolCallsNetworkProps;
  s: ReturnType<typeof useNetworkState>;
}) {
  const selectedCall = props.calls.find((c) => c.id === s.activeOpenId) ?? null;
  return (
    <>
      <NetworkTitleBar live={props.live} title={props.title} />
      <NetworkToolbar
        calls={props.calls}
        filter={s.filter}
        onFilterChange={s.setFilter}
        onQueryChange={s.setQuery}
        query={s.query}
      />
      <NetworkOverviewStrip
        calls={props.calls}
        live={props.live}
        minStart={s.bounds.minStart}
        now={s.effectiveNow}
        span={s.bounds.span}
      />
      <div
        className={cn(
          "grid grid-cols-1",
          selectedCall ? "@min-[40rem]/tcn:grid-cols-[minmax(0,1fr)_18.5rem]" : "",
        )}
      >
        <NetworkScrollTable compact={selectedCall !== null} s={s} />
        {selectedCall ? (
          <NetworkDetailDrawer
            call={selectedCall}
            now={s.effectiveNow}
            onClose={() => s.setOpenId(null)}
          />
        ) : null}
      </div>
      <NetworkFooter
        calls={props.calls}
        showLive={!props.title && Boolean(props.live)}
        span={s.bounds.span}
      />
    </>
  );
}

export function ToolCallsNetwork(props: ToolCallsNetworkProps) {
  const s = useNetworkState(props);
  const surface = props.surface ?? "clean";
  const body = <NetworkSurfaceBody props={props} s={s} />;

  return (
    <div
      {...stripNetworkProps(props)}
      className={cn(toolCallsNetworkVariants({ surface }), props.className)}
      data-slot="tool-calls-network"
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
