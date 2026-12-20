/**
 * ToolCallsNetwork 的外框部件：标题栏、实时徽标、调用列表与底部汇总。
 */
import { cn } from "@matt-ui/utils";
import type { ReactNode } from "react";
import type { NetworkView } from "./tool-calls-network.model.js";
import { NetworkCallRow } from "./tool-calls-network.parts.js";
import type { NetworkAgent, NetworkCall } from "./tool-calls-network.types.js";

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

export function NetworkFooter({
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

export function NetworkCallList({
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

export function NetworkTitleBar({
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
