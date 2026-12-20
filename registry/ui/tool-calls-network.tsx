// 本文件由 scripts/generate-registry.mjs 从组件源码生成，请勿手工修改。
"use client";

import { cn } from "@/lib/utils";
import { ArrowUpDown, Check, Copy, Search, Sparkles, Wrench, X } from "lucide-react";
import { type ComponentProps, useId, useMemo, useState } from "react";

export function toolCallsNetworkVariants({
  surface = "clean",
}: { surface?: ToolCallsNetworkSurface } = {}) {
  return cn(
    "relative flex w-full flex-col overflow-hidden rounded-xl border border-border bg-card text-card-foreground",
    surface === "classic"
      ? "rounded-[18px] bg-card/95 shadow-[var(--ui-shadow-md)] ring-1 ring-border/80"
      : "shadow-[var(--ui-shadow-sm)]",
  );
}

const DOT_CLASSES: Record<NetworkCallStatus, string> = {
  queued: "bg-muted-foreground/50",
  running: "bg-trail-strong",
  done: "bg-success",
  failed: "bg-destructive",
};

export function networkStatusDotVariants({ status = "done" }: { status?: NetworkCallStatus } = {}) {
  return cn("inline-block size-2 shrink-0 rounded-full", DOT_CLASSES[status]);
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
function DrawerPayloadView({ text }: { text: string }) {
  return (
    <pre
      className="m-0 max-h-44 overflow-auto rounded-md border border-border/80 bg-background p-2.5 font-mono text-[11px] leading-relaxed text-foreground focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-ring"
      // oxlint-disable-next-line jsx-a11y/no-noninteractive-tabindex -- 滚动代码容器需要键盘可聚焦
      tabIndex={0}
    >
      {text}
    </pre>
  );
}

function DrawerTimingView({ call, duration }: { call: NetworkCall; duration: number }) {
  return (
    <div className="flex flex-col gap-1.5 tabular-nums">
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
          className="flex items-center justify-between rounded-md border border-border/70 bg-background px-2.5 py-1.5 tabular-nums"
          key={`${retry.start}-${index}`}
        >
          <span className="text-foreground">
            第 {index + 1} 次重试 {retry.code ? `· ${retry.code}` : ""}
            {retry.error ? ` · ${retry.error}` : ""}
          </span>
          <span className="text-muted-foreground">{formatDuration(retry.duration)}</span>
        </li>
      ))}
    </ul>
  );
}

function DrawerActions({
  payloadText,
  copied,
  onCopy,
  onClose,
}: {
  payloadText: string;
  copied: boolean;
  onCopy: () => void;
  onClose: () => void;
}) {
  return (
    <div className="flex items-center gap-1">
      {payloadText ? (
        <button
          aria-label="复制载荷"
          className="inline-flex cursor-pointer items-center gap-1 rounded-md border border-border bg-background px-2 py-1 text-[11px] text-muted-foreground hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-ring"
          onClick={onCopy}
          type="button"
        >
          {copied ? (
            <Check aria-hidden="true" className="size-3 text-success" />
          ) : (
            <Copy aria-hidden="true" className="size-3" />
          )}
          <span>{copied ? "已复制" : "复制"}</span>
        </button>
      ) : null}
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

function DrawerHeader(props: {
  call: NetworkCall;
  tab: DetailTabKey;
  onTabChange: (next: DetailTabKey) => void;
  payloadText: string;
  copied: boolean;
  onCopy: () => void;
  onClose: () => void;
}) {
  const tabs: readonly { key: DetailTabKey; label: string }[] = [
    { key: "request", label: "请求" },
    { key: "response", label: "响应" },
    { key: "timing", label: "耗时" },
    { key: "retries", label: `重试 (${props.call.retries?.length ?? 0})` },
  ];
  return (
    <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border/80 px-3 py-2">
      <div className="flex items-center gap-1">
        {tabs.map((item) => (
          <button
            aria-pressed={props.tab === item.key}
            className={cn(
              "cursor-pointer rounded-md px-2 py-1 text-xs transition-colors focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-ring",
              props.tab === item.key
                ? "bg-background font-medium text-foreground shadow-[var(--ui-shadow-xs)]"
                : "text-muted-foreground hover:text-foreground",
            )}
            key={item.key}
            onClick={() => props.onTabChange(item.key)}
            type="button"
          >
            {item.label}
          </button>
        ))}
      </div>
      <DrawerActions
        copied={props.copied}
        onClose={props.onClose}
        onCopy={props.onCopy}
        payloadText={props.payloadText}
      />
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
    <div className="flex flex-col border-t border-border bg-muted/20">
      <DrawerHeader
        call={call}
        copied={copied}
        onClose={onClose}
        onCopy={handleCopy}
        onTabChange={setTab}
        payloadText={payloadText}
        tab={tab}
      />
      <div className="p-3 text-xs">
        {payloadText ? <DrawerPayloadView text={payloadText} /> : null}
        {tab === "timing" ? <DrawerTimingView call={call} duration={duration} /> : null}
        {tab === "retries" ? <DrawerRetriesView call={call} /> : null}
      </div>
    </div>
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
    <fieldset className="m-0 flex flex-wrap items-center gap-1 border-0 p-0">
      <legend className="sr-only">按类型筛选调用</legend>
      {FILTER_OPTIONS.map((opt) => {
        const count = calls.filter((c) => matchesFilter(c, opt.key)).length;
        const active = filter === opt.key;
        return (
          <label
            className={cn(
              "relative inline-flex cursor-pointer items-center gap-1 rounded-md px-2 py-1 text-xs transition-colors focus-within:outline-2 focus-within:outline-offset-1 focus-within:outline-ring",
              active
                ? "bg-muted font-medium text-foreground"
                : "text-muted-foreground hover:bg-muted/50 hover:text-foreground",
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
    <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border px-3 py-2.5">
      <FilterRadioGroup calls={calls} filter={filter} onFilterChange={onFilterChange} />
      <div className="relative min-w-40 flex-1 sm:max-w-56 sm:flex-none">
        <Search
          aria-hidden="true"
          className="pointer-events-none absolute top-1/2 left-2.5 size-3.5 -translate-y-1/2 text-muted-foreground"
        />
        <input
          aria-label="筛选调用"
          className="h-7 w-full rounded-md border border-border bg-background pr-2.5 pl-8 text-xs text-foreground placeholder:text-muted-foreground focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-ring"
          onChange={(e) => onQueryChange(e.target.value)}
          placeholder="筛选调用名称或智能体…"
          type="search"
          value={query}
        />
      </div>
    </div>
  );
}

function getBarColor(call: NetworkCall): string {
  if (call.status === "failed") return "bg-destructive";
  return call.kind === "llm" ? "bg-commit-release" : "bg-trail-strong";
}

function NetworkOverviewStrip({
  calls,
  minStart,
  span,
  now,
}: {
  calls: readonly NetworkCall[];
  minStart: number;
  span: number;
  now: number;
}) {
  return (
    <div
      aria-hidden="true"
      className="relative h-7 w-full border-b border-border/80 bg-muted/25 px-3 py-1.5"
    >
      <div className="relative h-full w-full overflow-hidden rounded bg-muted/40">
        {calls.map((call, idx) => {
          const left = ((call.start - minStart) / span) * 100;
          const width = Math.max(1.5, (callDuration(call, now) / span) * 100);
          return (
            <span
              className={cn("absolute h-1 rounded-full opacity-85", getBarColor(call))}
              key={call.id}
              style={{ left: `${left}%`, width: `${width}%`, top: `${(idx % 3) * 33}%` }}
            />
          );
        })}
      </div>
    </div>
  );
}

function NetworkColumnHeader({
  sortKey,
  onToggleSort,
}: {
  sortKey: NetworkSortKey;
  onToggleSort: (key: NetworkSortKey) => void;
}) {
  const cls = (key: NetworkSortKey) =>
    cn(
      "inline-flex cursor-pointer items-center gap-1 text-[11px] font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-ring",
      sortKey === key ? "text-foreground" : "text-muted-foreground hover:text-foreground",
    );
  return (
    <div className="grid grid-cols-[minmax(0,1.6fr)_68px_68px_minmax(96px,1.2fr)] items-center gap-2 border-b border-border/80 bg-muted/20 px-3 py-1.5">
      <button className={cls("name")} onClick={() => onToggleSort("name")} type="button">
        <span>名称</span>
        <ArrowUpDown aria-hidden="true" className="size-3" />
      </button>
      <button
        className={cn(cls("size"), "justify-end")}
        onClick={() => onToggleSort("size")}
        type="button"
      >
        <span>大小</span>
      </button>
      <button
        className={cn(cls("duration"), "justify-end")}
        onClick={() => onToggleSort("duration")}
        type="button"
      >
        <span>耗时</span>
      </button>
      <button className={cls("start")} onClick={() => onToggleSort("start")} type="button">
        <span>瀑布流</span>
      </button>
    </div>
  );
}

interface NetworkCallRowProps {
  call: NetworkCall;
  agentMap: ReadonlyMap<string, NetworkAgent>;
  selected: boolean;
  minStart: number;
  span: number;
  now: number;
  onSelect: () => void;
}

function CallNameCell({ call, agent }: { call: NetworkCall; agent?: NetworkAgent }) {
  const KindIcon = call.kind === "llm" ? Sparkles : Wrench;
  const iconTone = call.kind === "llm" ? "text-commit-release" : "text-trail-strong";
  return (
    <span className="flex min-w-0 items-center gap-2">
      <span aria-hidden="true" className={networkStatusDotVariants({ status: call.status })} />
      <KindIcon aria-hidden="true" className={cn("size-3.5 shrink-0", iconTone)} />
      <span className="min-w-0 flex-1 truncate font-medium text-foreground">{call.name}</span>
      {agent ? (
        <span className="hidden shrink-0 rounded bg-muted px-1.5 py-0.5 text-[10px] text-muted-foreground sm:inline">
          {agent.name}
        </span>
      ) : null}
    </span>
  );
}

function NetworkCallRow(props: NetworkCallRowProps) {
  const { call } = props;
  const duration = callDuration(call, props.now);
  const left = ((call.start - props.minStart) / props.span) * 100;
  const width = Math.min(100 - left, Math.max(2, (duration / props.span) * 100));
  const durationText = call.code && call.status === "failed" ? call.code : formatDuration(duration);

  return (
    <li className="border-b border-border/50 last:border-b-0">
      <button
        aria-expanded={props.selected}
        className={cn(
          "grid w-full cursor-pointer grid-cols-[minmax(0,1.6fr)_68px_68px_minmax(96px,1.2fr)] items-center gap-2 px-3 py-2 text-left text-xs transition-colors focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-ring",
          props.selected ? "bg-muted/70" : "hover:bg-muted/35",
        )}
        onClick={props.onSelect}
        type="button"
      >
        <CallNameCell agent={props.agentMap.get(call.agent)} call={call} />
        <span className="text-right text-[11px] tabular-nums text-muted-foreground">
          {formatCallSize(call)}
        </span>
        <span
          className={cn(
            "text-right text-[11px] tabular-nums",
            call.status === "failed" ? "font-medium text-destructive" : "text-foreground",
          )}
        >
          {durationText}
        </span>
        <span className="relative flex h-4 items-center">
          <span className="h-1.5 w-full rounded-full bg-muted/60" />
          <span
            className={cn("absolute h-2 rounded-full", getBarColor(call))}
            style={{ left: `${left}%`, width: `${width}%` }}
          />
        </span>
      </button>
    </li>
  );
}
function LiveBadge({ compact = false }: { compact?: boolean }) {
  return (
    <output
      className={cn(
        "inline-flex items-center gap-1 rounded-full bg-success/15 font-medium text-success",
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
    <div className="flex flex-wrap items-center justify-between gap-2 border-t border-border bg-muted/20 px-3 py-2 text-[11px] tabular-nums text-muted-foreground">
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
  minStart,
  span,
  now,
  onToggle,
}: {
  visibleCalls: readonly NetworkCall[];
  agentMap: ReadonlyMap<string, NetworkAgent>;
  activeOpenId: string | null;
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
    <div className="flex items-center justify-between border-b border-border px-3 py-2 text-sm font-semibold text-foreground">
      <span>{title}</span>
      {live ? <LiveBadge /> : null}
    </div>
  );
}

function NetworkScrollTable({ s }: { s: ReturnType<typeof useNetworkState> }) {
  return (
    <div
      // oxlint-disable-next-line jsx-a11y/no-noninteractive-tabindex -- 窄屏支持键盘横向滚动浏览瀑布流列
      tabIndex={0}
      className="overflow-x-auto focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring"
    >
      <div className="min-w-[23rem]">
        <NetworkColumnHeader onToggleSort={s.toggleSort} sortKey={s.sortKey} />
        <NetworkCallList
          activeOpenId={s.activeOpenId}
          agentMap={s.agentMap}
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

export function ToolCallsNetwork(props: ToolCallsNetworkProps) {
  const s = useNetworkState(props);
  const surface = props.surface ?? "clean";
  const selectedCall = props.calls.find((c) => c.id === s.activeOpenId) ?? null;

  return (
    <div
      {...stripNetworkProps(props)}
      className={cn(toolCallsNetworkVariants({ surface }), props.className)}
      data-slot="tool-calls-network"
      data-surface={surface}
    >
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
        minStart={s.bounds.minStart}
        now={s.effectiveNow}
        span={s.bounds.span}
      />
      <NetworkScrollTable s={s} />
      {selectedCall ? (
        <NetworkDetailDrawer
          call={selectedCall}
          now={s.effectiveNow}
          onClose={() => s.setOpenId(null)}
        />
      ) : null}
      <NetworkFooter
        calls={props.calls}
        showLive={!props.title && Boolean(props.live)}
        span={s.bounds.span}
      />
    </div>
  );
}
