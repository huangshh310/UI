"use client";

import { cn } from "@matt-ui/utils";
import { useMemo, useState } from "react";
import { NetworkDetailDrawer } from "./tool-calls-network.drawer.js";
import { computeBounds, filterAndSortCalls, formatDuration } from "./tool-calls-network.helpers.js";
import type { NetworkFilterKey, NetworkSortKey } from "./tool-calls-network.helpers.js";
import {
  NetworkCallRow,
  NetworkColumnHeader,
  NetworkOverviewStrip,
  NetworkToolbar,
} from "./tool-calls-network.parts.js";
import type {
  NetworkAgent,
  NetworkCall,
  ToolCallsNetworkProps,
} from "./tool-calls-network.types.js";
import { toolCallsNetworkVariants } from "./tool-calls-network.variants.js";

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
