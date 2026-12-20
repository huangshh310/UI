"use client";

import { cn } from "@matt-ui/utils";
import { LayoutDashboard, Minimize2, Square, Trash2 } from "lucide-react";
import type { ReactNode } from "react";
import type { ContextMapCompaction, ContextMapView } from "./context-map.types.js";
import { contextUsageTone, sumContextTokens, type ContextMapDisplay } from "./context-map.utils.js";
import { CONTEXT_MAP_FOCUS_RING } from "./context-map.variants.js";

export interface ContextMapHeaderProps {
  title: ReactNode;
  model?: string;
  modelIcon?: ReactNode;
  agentSelector?: ReactNode;
  limit?: number;
  used?: number;
  view?: ContextMapView;
  display: ContextMapDisplay;
  onViewChange: (view: ContextMapView) => void;
}

const usageColors = {
  ok: "bg-foreground/5 text-muted-foreground",
  warning: "bg-conflict/10 text-warning",
  critical: "bg-destructive/10 text-destructive",
};

function ContextUsage({
  used,
  limit,
  display,
}: {
  used: number;
  limit: number;
  display: ContextMapDisplay;
}) {
  const percent = limit > 0 ? Math.round((used / limit) * 100) : 0;
  const usedText = display.formatValue(used);
  const limitText = display.formatValue(limit);
  return (
    <div
      // oxlint-disable-next-line jsx-a11y/prefer-tag-over-role -- 数字同时显示绝对用量与百分比
      role="progressbar"
      aria-label={display.labels.usageAria}
      aria-valuenow={Math.min(used, limit)}
      aria-valuemax={limit}
      aria-valuetext={`${usedText} / ${limitText}`}
      className="flex shrink-0 items-center gap-2.5 text-xs text-muted-foreground tabular-nums @max-[500px]:flex-auto @max-[500px]:justify-between"
    >
      <span>
        {usedText} / {limitText}
      </span>
      <span
        className={cn(
          "rounded-sm px-1.5 text-[11.5px] leading-5 font-medium",
          usageColors[contextUsageTone(percent)],
        )}
      >
        {percent}%
      </span>
    </div>
  );
}

function ViewToggle({
  view,
  display,
  onViewChange,
}: {
  view?: ContextMapView;
  display: ContextMapDisplay;
  onViewChange: (view: ContextMapView) => void;
}) {
  if (!view) return null;
  return (
    <div className="flex rounded-md bg-foreground/5 p-0.5">
      {(["before", "after"] as const).map((id) => (
        <button
          type="button"
          key={id}
          aria-pressed={view === id}
          onClick={() => onViewChange(id)}
          className={cn(
            "cursor-pointer appearance-none rounded-sm border-0 bg-transparent px-2 py-0 font-sans text-[11.5px] leading-5 whitespace-nowrap text-muted-foreground hover:text-foreground aria-pressed:bg-card aria-pressed:text-foreground aria-pressed:shadow-sm",
            CONTEXT_MAP_FOCUS_RING,
          )}
        >
          {id === "before" ? display.labels.viewBefore : display.labels.viewAfter}
        </button>
      ))}
    </div>
  );
}

export function ContextMapHeader(props: ContextMapHeaderProps) {
  const { title, agentSelector, model, modelIcon, limit, used, display } = props;
  return (
    <header
      data-slot="context-map-header"
      className="mb-2 flex flex-wrap items-center justify-between gap-x-2 gap-y-1 text-[13px] leading-5 @max-[500px]:mb-3"
    >
      <div className="flex min-w-0 max-w-full items-center gap-2">
        <LayoutDashboard aria-hidden="true" size={16} className="shrink-0 text-trail-strong" />
        <h2 className="m-0 truncate text-[13px] font-semibold">{title}</h2>
        {agentSelector ?? (
          <span className="inline-flex min-w-0 items-center gap-1.5 text-muted-foreground">
            {modelIcon}
            {model && <span className="truncate">{model}</span>}
            {limit !== undefined && (
              <span className="rounded-sm bg-foreground/5 px-1.5 text-[11px] leading-[18px] tabular-nums">
                {display.formatValue(limit)}
              </span>
            )}
          </span>
        )}
      </div>
      {used !== undefined && limit !== undefined && (
        <div className="flex min-h-6 flex-wrap items-center gap-x-2 gap-y-1 @max-[500px]:w-full">
          <ViewToggle view={props.view} display={display} onViewChange={props.onViewChange} />
          <ContextUsage used={used} limit={limit} display={display} />
        </div>
      )}
    </header>
  );
}

export type BlockOutcomeKey = "kept" | "summarized" | "removed";

export function blockOutcomeKey(data: ContextMapCompaction, id: string): BlockOutcomeKey {
  if (data.summarized?.includes(id)) return "summarized";
  if (data.after.some((block) => block.id === id)) return "kept";
  return "removed";
}

export function blockOutcomeLabel(
  data: ContextMapCompaction,
  id: string,
  display: ContextMapDisplay,
): string {
  const key = blockOutcomeKey(data, id);
  if (key === "summarized") return display.labels.outcomeSummarized;
  if (key === "kept") return display.labels.outcomeKept;
  return display.labels.outcomeRemoved;
}

function CompactionStats({
  data,
  display,
}: {
  data: ContextMapCompaction;
  display: ContextMapDisplay;
}) {
  const groups = { kept: 0, summarized: 0, removed: 0 };
  for (const block of data.before) groups[blockOutcomeKey(data, block.id)]++;
  return (
    <>
      <span className="inline-flex items-center gap-1">
        <Square size={10} aria-hidden="true" />
        {display.labels.statKept(groups.kept)}
      </span>
      {groups.summarized > 0 && (
        <span className="inline-flex items-center gap-1">
          <Minimize2 size={11} aria-hidden="true" />
          {display.labels.statSummarized(groups.summarized)}
        </span>
      )}
      {groups.removed > 0 && (
        <span className="inline-flex items-center gap-1">
          <Trash2 size={11} aria-hidden="true" />
          {display.labels.statRemoved(groups.removed)}
        </span>
      )}
    </>
  );
}

export function ContextMapFooter({
  compaction,
  saved,
  display,
}: {
  compaction: ContextMapCompaction | null;
  saved: number;
  display: ContextMapDisplay;
}) {
  return (
    <div
      data-slot="context-map-footer"
      className="mt-2 flex flex-wrap items-center gap-x-3.5 gap-y-1 text-xs leading-[18px] text-muted-foreground tabular-nums"
    >
      {compaction ? (
        <>
          <span className="font-medium text-foreground">
            {display.formatValue(sumContextTokens(compaction.before))} →{" "}
            {display.formatValue(sumContextTokens(compaction.after))}
          </span>
          <CompactionStats data={compaction} display={display} />
          {saved > 0 && <span>{display.labels.saved(display.formatValue(saved))}</span>}
        </>
      ) : (
        display.labels.notCompacted
      )}
    </div>
  );
}
