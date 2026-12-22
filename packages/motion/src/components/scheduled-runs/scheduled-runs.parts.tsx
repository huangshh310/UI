"use client";

import { cn } from "@matt-ui/utils";
import { Sparkles } from "lucide-react";
import { useId } from "react";
import { buildSlotKey, isPastSlot } from "./scheduled-runs.model.js";
import type {
  ScheduledDay,
  ScheduledPart,
  ScheduledRunsLabels,
  ScheduledRunsMode,
  ScheduledSlot,
} from "./scheduled-runs.types.js";
import { srTaskCard } from "./scheduled-runs.variants.js";

export function ModeSwitch(props: {
  mode: ScheduledRunsMode;
  labels: ScheduledRunsLabels;
  onChange: (next: ScheduledRunsMode) => void;
}) {
  const groupName = useId();
  const options: { value: ScheduledRunsMode; label: string }[] = [
    { value: "auto", label: props.labels.auto },
    { value: "manual", label: props.labels.manual },
  ];
  return (
    <fieldset
      data-slot="scheduled-runs-mode"
      className="m-0 inline-flex items-center rounded-lg bg-muted p-0.5 border-0"
    >
      <legend className="sr-only">{props.labels.modeGroup}</legend>
      {options.map((opt) => {
        const active = props.mode === opt.value;
        return (
          <label
            key={opt.value}
            className={cn(
              "relative inline-flex cursor-pointer items-center gap-1 rounded-md px-2.5 py-1 text-xs font-medium transition-colors",
              active
                ? "bg-card text-card-foreground shadow-2xs"
                : "text-muted-foreground hover:text-card-foreground",
            )}
          >
            <input
              type="radio"
              name={groupName}
              value={opt.value}
              checked={active}
              onChange={() => props.onChange(opt.value)}
              className="absolute inset-0 m-0 cursor-pointer opacity-0"
            />
            {opt.value === "auto" && <Sparkles size={11} aria-hidden="true" />}
            <span>{opt.label}</span>
          </label>
        );
      })}
    </fieldset>
  );
}

export function AgentFilterGroup(props: {
  agents: readonly string[];
  activeAgent: string | null;
  label: string;
  onToggle: (name: string) => void;
}) {
  if (props.agents.length === 0) return null;
  return (
    <fieldset
      aria-label={props.label}
      data-slot="scheduled-runs-agents"
      className="m-0 flex min-w-0 flex-wrap items-center gap-1 border-0 p-0"
    >
      {props.agents.map((name) => {
        const active = props.activeAgent === name;
        return (
          <button
            key={name}
            type="button"
            aria-pressed={active}
            onClick={() => props.onToggle(name)}
            className={cn(
              "m-0 inline-flex cursor-pointer appearance-none items-center gap-1 rounded-full border-0 px-2 py-0.5 text-[11px] font-medium transition-colors",
              "focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-1 focus-visible:outline-ring",
              active
                ? "bg-trail-strong/15 text-trail-strong ring-1 ring-trail-strong/40"
                : "bg-muted text-muted-foreground hover:text-card-foreground",
            )}
          >
            <span aria-hidden="true" className="inline-block h-1.5 w-1.5 rounded-full bg-current" />
            <span>{name}</span>
          </button>
        );
      })}
    </fieldset>
  );
}

interface SessionGridProps {
  labels: ScheduledRunsLabels;
  /** 手动模式下正在移动的片段（仅提供 onMove 时） */
  movingPart: ScheduledPart | null;
  onMoveSlot: (slot: ScheduledSlot) => void;
  days: readonly ScheduledDay[];
  sessions: readonly string[];
  now: ScheduledSlot;
  limit: number;
  parts: readonly ScheduledPart[];
  usageMap: Map<string, number>;
  activeAgent: string | null;
  selectedPartKey: string | null;
  pendingTaskSelected: boolean;
  onSelectPart: (part: ScheduledPart) => void;
  onPickSlot: (slot: ScheduledSlot) => void;
}

interface SessionCellProps {
  labels: ScheduledRunsLabels;
  movingPart: ScheduledPart | null;
  onMoveSlot: (slot: ScheduledSlot) => void;
  dayIdx: number;
  sessionIdx: number;
  past: boolean;
  isNow: boolean;
  limit: number;
  used: number;
  cellParts: readonly ScheduledPart[];
  activeAgent: string | null;
  selectedPartKey: string | null;
  pendingTaskSelected: boolean;
  onSelectPart: (part: ScheduledPart) => void;
  onPickSlot: (slot: ScheduledSlot) => void;
}

function SessionPartButton({
  part,
  dim,
  selected,
  agentFallback,
  onSelect,
}: {
  part: ScheduledPart;
  agentFallback: string;
  dim: boolean;
  selected: boolean;
  onSelect: () => void;
}) {
  return (
    <button
      type="button"
      aria-pressed={selected}
      onClick={onSelect}
      className={cn(srTaskCard, dim && "opacity-35", selected && "ring-2 ring-trail-strong")}
    >
      <span className="flex items-center justify-between gap-1">
        <span className="truncate font-semibold text-card-foreground">{part.title}</span>
        {part.partCount > 1 && (
          <span className="shrink-0 rounded bg-trail-strong/12 px-1 text-[10px] font-semibold text-trail-strong tabular-nums">
            {part.partIndex + 1}/{part.partCount}
          </span>
        )}
      </span>
      <span className="flex items-center justify-between gap-1 text-[10.5px] text-muted-foreground">
        <span className="truncate">{part.agent ?? agentFallback}</span>
        <span className="shrink-0 tabular-nums">{part.usage}%</span>
      </span>
    </button>
  );
}

const slotActionCls =
  "m-0 cursor-pointer appearance-none rounded-md border border-dashed border-trail-strong/50 bg-trail-strong/10 px-2 py-1 text-[11px] font-medium text-trail-strong hover:bg-trail-strong/15 focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-1 focus-visible:outline-ring";

/** 时段内的放置 / 移动入口 */
function SlotActions(p: SessionCellProps) {
  if (p.past) return null;
  const slot = { day: p.dayIdx, session: p.sessionIdx };
  if (p.pendingTaskSelected && p.used < p.limit) {
    return (
      <button type="button" onClick={() => p.onPickSlot(slot)} className={slotActionCls}>
        {p.labels.placeHere(p.limit - p.used)}
      </button>
    );
  }
  const moving = p.movingPart;
  if (!moving || (moving.day === p.dayIdx && moving.session === p.sessionIdx)) return null;
  if (p.used + moving.usage > p.limit) return null;
  return (
    <button type="button" onClick={() => p.onMoveSlot(slot)} className={slotActionCls}>
      {p.labels.moveHere}
    </button>
  );
}

function SessionCell(p: SessionCellProps) {
  const fillPct = Math.min(100, Math.round((p.used / Math.max(1, p.limit)) * 100));
  return (
    <div
      className={cn(
        "relative flex min-h-[6.25rem] flex-col justify-between gap-1.5 rounded-xl p-1.5 ring-1",
        p.past ? "bg-muted/25 ring-border/45" : "bg-muted/45 ring-border/70",
      )}
    >
      {p.isNow && (
        <span
          aria-hidden="true"
          className="pointer-events-none absolute -top-1 inset-x-1 flex items-center"
        >
          <span className="h-1.5 w-1.5 rounded-full bg-destructive" />
          <span className="h-[1.5px] flex-1 bg-destructive" />
        </span>
      )}
      <div className="flex flex-col gap-1">
        {p.cellParts.map((part) => (
          <SessionPartButton
            key={part.key}
            dim={p.activeAgent !== null && part.agent !== p.activeAgent}
            onSelect={() => p.onSelectPart(part)}
            part={part}
            agentFallback={p.labels.agentFallback}
            selected={p.selectedPartKey === part.key}
          />
        ))}
        <SlotActions {...p} />
      </div>
      <div aria-hidden="true" className="h-1 w-full overflow-hidden rounded-full bg-border/70">
        <span
          style={{ width: `${fillPct}%` }}
          className={cn(
            "block h-full rounded-full",
            fillPct >= 95 ? "bg-warning" : "bg-trail-strong/75",
          )}
        />
      </div>
    </div>
  );
}

function CalendarDayHeader({ days, cols }: { days: readonly ScheduledDay[]; cols: string }) {
  return (
    <div style={{ gridTemplateColumns: cols }} className="mb-1.5 grid gap-2">
      <span aria-hidden="true" />
      {days.map((d) => (
        <div
          key={`${d.name}-${d.date ?? ""}`}
          className="rounded-lg bg-muted/50 px-2 py-1 text-[11px] font-semibold text-muted-foreground"
        >
          <span>{d.name}</span>
          {d.date && <span className="ml-1 text-card-foreground tabular-nums">{d.date}</span>}
        </div>
      ))}
    </div>
  );
}

export function SessionCalendarGrid(props: SessionGridProps) {
  const { days, sessions, now, limit, parts, usageMap } = props;
  const cols = `46px repeat(${days.length}, minmax(0, 1fr))`;

  return (
    <div
      data-slot="scheduled-runs-grid"
      // oxlint-disable-next-line jsx-a11y/no-noninteractive-tabindex -- 窄屏支持键盘横向滚动浏览多日排期网格
      tabIndex={0}
      className="overflow-x-auto focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring"
    >
      <div className="min-w-[28rem]">
        <CalendarDayHeader cols={cols} days={days} />
        <div className="flex flex-col gap-2">
          {sessions.map((timeLabel, sIdx) => (
            <div key={timeLabel} style={{ gridTemplateColumns: cols }} className="grid gap-2">
              <span className="pt-1 text-[11px] text-muted-foreground tabular-nums">
                {timeLabel}
              </span>
              {days.map((d, dIdx) => (
                <SessionCell
                  key={`${d.name}-${timeLabel}`}
                  labels={props.labels}
                  movingPart={props.movingPart}
                  onMoveSlot={props.onMoveSlot}
                  activeAgent={props.activeAgent}
                  cellParts={parts.filter((p) => p.day === dIdx && p.session === sIdx)}
                  dayIdx={dIdx}
                  isNow={dIdx === now.day && sIdx === now.session}
                  limit={limit}
                  onPickSlot={props.onPickSlot}
                  onSelectPart={props.onSelectPart}
                  past={isPastSlot(dIdx, sIdx, now)}
                  pendingTaskSelected={props.pendingTaskSelected}
                  selectedPartKey={props.selectedPartKey}
                  sessionIdx={sIdx}
                  used={usageMap.get(buildSlotKey(dIdx, sIdx)) ?? 0}
                />
              ))}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
