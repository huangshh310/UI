import { cn } from "@matt-ui/utils";
import { Filter } from "lucide-react";
import { useState } from "react";
import {
  computeLiveContext,
  type PlaybackSample,
  type ResolvedBranch,
  type RunModel,
} from "./rewind-branches.model.js";
import { PixelMark } from "./rewind-branches.parts.js";
import type { RewindBranchesLabels, RewindFormatUnit } from "./rewind-branches.types.js";
import { rwbChipBtn, rwbTray, TONE_SOFT, TONE_SOLID } from "./rewind-branches.variants.js";

function ContextBar({
  lane,
  limit,
  live,
}: {
  lane: ResolvedBranch;
  limit: number;
  live: ReturnType<typeof computeLiveContext>;
}) {
  if (!live.started) {
    return <span className="h-[5px] flex-1 overflow-hidden rounded-full bg-foreground/7" />;
  }
  const denom = Math.max(limit, lane.totalTokens, 1);
  return (
    <span className="flex h-[5px] flex-1 overflow-hidden rounded-full bg-foreground/7">
      {live.restored > 0 && (
        <span
          className={cn("h-full", TONE_SOFT[lane.tone])}
          style={{ width: `${(live.restored / denom) * 100}%` }}
        />
      )}
      {live.own > 0 && (
        <span
          className={cn("h-full", TONE_SOLID[lane.tone])}
          style={{ width: `${(live.own / denom) * 100}%` }}
        />
      )}
      {live.dropped > 0 && (
        <span
          className="h-full bg-input/50"
          style={{ width: `${(live.dropped / denom) * 100}%` }}
        />
      )}
    </span>
  );
}

function formatBreakdown(
  live: ReturnType<typeof computeLiveContext>,
  labels: RewindBranchesLabels,
  formatValue: (value: number, unit: RewindFormatUnit) => string,
  costUsd?: number,
) {
  if (!live.started) return labels.notStarted;
  const parts = [
    labels.restoredTokens(formatValue(live.restored, "tokens")),
    labels.ownTokens(formatValue(live.own, "tokens")),
  ];
  if (live.dropped > 0) parts.push(labels.droppedTokens(formatValue(live.dropped, "tokens")));
  if (costUsd !== undefined) parts.push(formatValue(costUsd, "cost"));
  return parts.join(" · ");
}

function ContextValue({
  started,
  over,
  total,
  formatValue,
}: {
  started: boolean;
  over: boolean;
  total: number;
  formatValue: (value: number, unit: RewindFormatUnit) => string;
}) {
  return (
    <span
      aria-hidden={!started || undefined}
      className={cn(
        "min-w-8 text-end text-xs font-medium tabular-nums",
        !started ? "text-muted-foreground" : over ? "text-destructive" : "text-card-foreground",
      )}
    >
      {started ? formatValue(total, "tokens") : "–"}
    </span>
  );
}

interface ContextRowProps {
  lane: ResolvedBranch;
  agentId: string;
  limit: number;
  snap: PlaybackSample;
  faded: boolean;
  labels: RewindBranchesLabels;
  formatValue: (value: number, unit: RewindFormatUnit) => string;
  onInspectRow: (text: string | null) => void;
  onToggleLock: (id: string) => void;
}

function ContextRow(props: ContextRowProps) {
  const { lane, snap } = props;
  const live = computeLiveContext(lane, snap);
  const breakdown = formatBreakdown(live, props.labels, props.formatValue, lane.branch.costUsd);
  const detail = live.started ? `${lane.branch.name}：${breakdown}` : null;
  return (
    <li
      className={cn(
        "transition-opacity duration-(--ui-duration-fast) motion-reduce:transition-none",
        props.faded && "opacity-40",
      )}
    >
      <button
        type="button"
        onClick={() => props.onToggleLock(lane.branch.id)}
        onMouseEnter={() => props.onInspectRow(detail)}
        onMouseLeave={() => props.onInspectRow(null)}
        onFocus={() => props.onInspectRow(detail)}
        onBlur={() => props.onInspectRow(null)}
        className="m-0 flex h-[22px] w-full cursor-pointer appearance-none items-center gap-2.5 rounded-sm border-0 bg-transparent px-0.5 text-start font-sans focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-ring"
      >
        <PixelMark
          seedId={`${props.agentId}-${lane.branch.id}`}
          tone={lane.tone}
          gone={!live.started}
        />
        <span className="w-[4.75rem] shrink-0 truncate text-xs text-muted-foreground @min-[35rem]/rewind:w-[6.25rem]">
          {lane.branch.name}
        </span>
        <ContextBar lane={lane} limit={props.limit} live={live} />
        <ContextValue
          started={live.started}
          over={live.total > props.limit}
          total={live.total}
          formatValue={props.formatValue}
        />
        <span className="sr-only">，{breakdown}</span>
      </button>
    </li>
  );
}

function TrayMeta(props: {
  model: RunModel;
  limit: number;
  snap: PlaybackSample;
  hoverText: string | null;
  showCost: boolean;
  labels: RewindBranchesLabels;
  formatValue: (value: number, unit: RewindFormatUnit) => string;
}) {
  const { model, snap, hoverText, labels, formatValue } = props;
  if (snap.mode === "rewind" && snap.droppedTokens > 0) {
    return (
      <span className="font-medium text-warning">
        {labels.rewindDropped(formatValue(snap.droppedTokens, "tokens"))}
      </span>
    );
  }
  if (hoverText) {
    return (
      <span className="hidden truncate text-[11px] text-card-foreground @min-[35rem]/rewind:inline">
        {hoverText}
      </span>
    );
  }
  const hasWaste = snap.mode === "done" && model.totalDroppedTokens > 0;
  return (
    <span className="flex flex-wrap items-center justify-end gap-2 text-muted-foreground">
      {hasWaste && (
        <span className="hidden text-[11px] @min-[35rem]/rewind:inline">
          {labels.totalDropped(formatValue(model.totalDroppedTokens, "tokens"))}
        </span>
      )}
      {props.showCost && model.totalCostUsd !== null && snap.mode === "done" && (
        <span className="hidden text-[11px] tabular-nums @min-[35rem]/rewind:inline">
          {formatValue(model.totalCostUsd, "cost")}
        </span>
      )}
      <span>{labels.limitLabel(formatValue(props.limit, "tokens"))}</span>
    </span>
  );
}

function TrayHeader(props: {
  canFilter: boolean;
  onlyWinning: boolean;
  onToggleWinning: () => void;
  model: RunModel;
  limit: number;
  snap: PlaybackSample;
  hoverText: string | null;
  showCost: boolean;
  labels: RewindBranchesLabels;
  formatValue: (value: number, unit: RewindFormatUnit) => string;
}) {
  return (
    <div className="mb-1.5 flex flex-wrap items-center justify-between gap-2 text-xs leading-4">
      <div className="flex items-center gap-2">
        <span className="font-medium text-card-foreground group-data-[surface=classic]/rewind:font-semibold">
          {props.labels.contextWindowTitle}
        </span>
        {props.canFilter && (
          <button
            type="button"
            aria-pressed={props.onlyWinning}
            onClick={props.onToggleWinning}
            className={cn(
              rwbChipBtn,
              "h-5 px-1.5 text-[10px]",
              props.onlyWinning && "bg-trail/14 text-trail-strong ring-1 ring-trail/35",
            )}
          >
            <Filter size={10} aria-hidden="true" />
            {props.labels.onlyWinning}
          </button>
        )}
      </div>
      <TrayMeta {...props} />
    </div>
  );
}

export function ContextTray(props: {
  model: RunModel;
  visibleLanes: readonly ResolvedBranch[];
  agentId: string;
  limit: number;
  lineage: ReadonlySet<string>;
  snap: PlaybackSample;
  onlyWinning: boolean;
  showCost: boolean;
  labels: RewindBranchesLabels;
  formatValue: (value: number, unit: RewindFormatUnit) => string;
  onToggleWinning: () => void;
  onToggleLock: (id: string) => void;
}) {
  const [hoverText, setHoverText] = useState<string | null>(null);
  return (
    <div data-slot="rewind-branches-tray" className={rwbTray}>
      <TrayHeader
        canFilter={props.model.lanes.length > props.model.winningIds.size}
        onlyWinning={props.onlyWinning}
        onToggleWinning={props.onToggleWinning}
        model={props.model}
        limit={props.limit}
        snap={props.snap}
        hoverText={hoverText}
        showCost={props.showCost}
        labels={props.labels}
        formatValue={props.formatValue}
      />
      <ul className="m-0 flex list-none flex-col gap-1 p-0">
        {props.visibleLanes.map((lane) => (
          <ContextRow
            key={lane.branch.id}
            lane={lane}
            agentId={props.agentId}
            limit={props.limit}
            snap={props.snap}
            faded={props.lineage.size > 0 && !props.lineage.has(lane.branch.id)}
            labels={props.labels}
            formatValue={props.formatValue}
            onInspectRow={setHoverText}
            onToggleLock={props.onToggleLock}
          />
        ))}
      </ul>
    </div>
  );
}
