"use client";

/**
 * ToolCallsNetwork：LLM 与工具调用的网络瀑布流检查器。调用记录由使用者提供（data，可经 adapter 转换），
 * 组件负责筛选、排序、时间轴概览、详情抽屉、失败调用重新发起回调与加载 / 空 / 错误状态。
 */
import { DataState, resolveDataStatus, useAdaptedData } from "@matt-ui/ui/data-state";
import { cn } from "@matt-ui/utils";
import { useMemo, useState } from "react";
import { NetworkDetailDrawer } from "./tool-calls-network.drawer.js";
import {
  computeBounds,
  filterAndSortCalls,
  formatNetworkDuration,
} from "./tool-calls-network.helpers.js";
import type { NetworkSortKey } from "./tool-calls-network.helpers.js";
import { DEFAULT_TOOL_CALLS_NETWORK_LABELS, type NetworkView } from "./tool-calls-network.model.js";
import { NetworkCallList, NetworkFooter, NetworkTitleBar } from "./tool-calls-network.chrome.js";
import {
  NetworkColumnHeader,
  NetworkOverviewStrip,
  NetworkToolbar,
} from "./tool-calls-network.parts.js";
import type {
  NetworkAgent,
  NetworkFilterKey,
  ToolCallsNetworkBaseProps,
  ToolCallsNetworkData,
  ToolCallsNetworkProps,
} from "./tool-calls-network.types.js";
import { toolCallsNetworkVariants } from "./tool-calls-network.variants.js";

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
