"use client";

import { cn } from "@matt-ui/utils";
import { LayoutDashboard, Minimize2, Square, Trash2 } from "lucide-react";
import type { ContextMapCompaction, ContextMapProps, ContextMapView } from "./context-map.types.js";
import { CONTEXT_MAP_FOCUS_RING } from "./context-map.variants.js";
import { contextUsageTone, formatContextTokens, sumContextTokens } from "./context-map.utils.js";
import { useTweenedNumber } from "./use-context-map.js";

type HeaderProps = Pick<
  ContextMapProps,
  "title" | "model" | "modelIcon" | "agentSelector" | "limit" | "view"
> & {
  used: number;
  onViewChange: (view: ContextMapView) => void;
};

const usageColors = {
  ok: "bg-foreground/5 text-muted-foreground",
  warning: "bg-conflict/10 text-warning",
  critical: "bg-destructive/10 text-destructive",
};

function ContextUsage({ used, limit }: Pick<HeaderProps, "used" | "limit">) {
  const value = useTweenedNumber(used);
  const percent = limit > 0 ? Math.round((value / limit) * 100) : 0;
  return (
    <div
      // oxlint-disable-next-line jsx-a11y/prefer-tag-over-role -- 数字同时显示绝对用量与百分比
      role="progressbar"
      aria-label="上下文占用"
      aria-valuenow={Math.min(used, limit)}
      aria-valuemax={limit}
      aria-valuetext={`${formatContextTokens(used)} / ${formatContextTokens(limit)}`}
      className="flex shrink-0 items-center gap-2.5 text-xs text-muted-foreground tabular-nums @max-[500px]:flex-auto @max-[500px]:justify-between"
    >
      <span>
        {formatContextTokens(value)} / {formatContextTokens(limit)}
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

function ViewToggle({ view, onViewChange }: Pick<HeaderProps, "view" | "onViewChange">) {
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
          {id === "before" ? "合并前" : "合并后"}
        </button>
      ))}
    </div>
  );
}

export function ContextMapHeader(props: HeaderProps) {
  const { title, agentSelector, model, modelIcon, limit } = props;
  return (
    <header className="mb-2 flex flex-wrap items-center justify-between gap-x-2 gap-y-1 text-[13px] leading-5 @max-[500px]:mb-3">
      <div className="flex min-w-0 max-w-full items-center gap-2">
        <LayoutDashboard aria-hidden="true" size={16} className="shrink-0 text-trail-strong" />
        <h2 className="m-0 truncate text-[13px] font-semibold">{title}</h2>
        {agentSelector ?? (
          <span className="inline-flex min-w-0 items-center gap-1.5 text-muted-foreground">
            {modelIcon}
            {model && <span className="truncate">{model}</span>}
            <span className="rounded-sm bg-foreground/5 px-1.5 text-[11px] leading-[18px] tabular-nums">
              {formatContextTokens(limit)}
            </span>
          </span>
        )}
      </div>
      <div className="flex min-h-6 flex-wrap items-center gap-x-2 gap-y-1 @max-[500px]:w-full">
        <ViewToggle view={props.view} onViewChange={props.onViewChange} />
        <ContextUsage used={props.used} limit={limit} />
      </div>
    </header>
  );
}

export function blockOutcome(data: ContextMapCompaction, id: string) {
  if (data.summarized?.includes(id)) return "已汇总";
  if (data.after.some((block) => block.id === id)) return "已保留";
  return "已移除";
}

function CompactionStats({ data }: { data: ContextMapCompaction }) {
  const groups = { 已保留: 0, 已汇总: 0, 已移除: 0 };
  for (const block of data.before) groups[blockOutcome(data, block.id)]++;
  return (
    <>
      <span className="inline-flex items-center gap-1">
        <Square size={10} aria-hidden="true" />
        保留 {groups.已保留} 项
      </span>
      {groups.已汇总 > 0 && (
        <span className="inline-flex items-center gap-1">
          <Minimize2 size={11} aria-hidden="true" />
          汇总 {groups.已汇总} 项
        </span>
      )}
      {groups.已移除 > 0 && (
        <span className="inline-flex items-center gap-1">
          <Trash2 size={11} aria-hidden="true" />
          移除 {groups.已移除} 项
        </span>
      )}
    </>
  );
}

export function ContextMapFooter({
  compaction,
  saved,
}: {
  compaction: ContextMapCompaction | null;
  saved: number;
}) {
  return (
    <div className="mt-2 flex flex-wrap items-center gap-x-3.5 gap-y-1 text-xs leading-[18px] text-muted-foreground tabular-nums">
      {compaction ? (
        <>
          <span className="font-medium text-foreground">
            {formatContextTokens(sumContextTokens(compaction.before))} →{" "}
            {formatContextTokens(sumContextTokens(compaction.after))}
          </span>
          <CompactionStats data={compaction} />
          {saved > 0 && <span>已节省 {formatContextTokens(saved)}</span>}
        </>
      ) : (
        "尚未压缩，压缩后可在此对比前后用量。"
      )}
    </div>
  );
}
