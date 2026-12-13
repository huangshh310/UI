// 本文件由 scripts/generate-registry.mjs 从组件源码生成，请勿手工修改。
"use client";

import { cn } from "@/lib/utils";
import { ArrowRight, Timer } from "lucide-react";
import { type CSSProperties, type ComponentProps, type ReactNode, useMemo, useState } from "react";

export const agentTimeSplitVariants =
  "@container box-border w-full min-w-0 rounded-xl bg-foreground/[.025] p-0.5 font-sans text-[13px] leading-5 text-foreground ring-1 ring-border ring-inset [&_*]:box-border";
export const splitTile =
  "inline-flex h-7 shrink-0 items-center justify-center bg-card text-card-foreground shadow-xs ring-1 ring-border";
export const splitDim =
  "transition-opacity duration-(--ui-duration-fast) motion-reduce:transition-none";
const splitColors = [
  "oklch(from var(--ui-info,var(--primary)) max(l,0.65) 0.19 250)",
  "oklch(from var(--ui-info,var(--primary)) max(l,0.61) 0.22 303)",
  "oklch(from var(--ui-info,var(--primary)) max(l,0.66) 0.22 352)",
  "oklch(from var(--ui-warning,var(--primary)) max(l,0.78) 0.16 87)",
];
export const splitColor = (index: number) =>
  splitColors[index] ?? "var(--ui-muted-foreground,var(--muted-foreground))";
export const splitMotion = `@media (prefers-reduced-motion:no-preference){
 @keyframes matt-split-rise{from{transform:scaleY(.08);opacity:0}}
 @keyframes matt-split-shimmer{0%,100%{opacity:1}50%{opacity:.36}}
 [data-slot=time-split-tick]::before{animation:matt-split-rise calc(var(--ui-duration-slow) + var(--ui-duration-instant)*.75) var(--ui-ease-out) calc(var(--split-index) * var(--ui-duration-slow) / 40) backwards}
 [data-slot=time-split-tick][data-live]::before{animation-name:matt-split-rise,matt-split-shimmer;animation-duration:calc(var(--ui-duration-slow)*1.16),calc(var(--ui-duration-slow)*3.6);animation-iteration-count:1,infinite;animation-timing-function:var(--ui-ease-out),ease-in-out;animation-delay:calc(var(--split-index) * var(--ui-duration-slow) / 40),calc(var(--ui-duration-slow)*2);animation-fill-mode:backwards,none}
}`;
export interface TimeSlice {
  id: string;
  label: string;
  ms: number;
  color?: string;
}

export interface AgentTimeSplitProps extends Omit<ComponentProps<"div">, "children"> {
  slices: readonly TimeSlice[];
  live?: boolean;
  ticks?: number;
  icon?: ReactNode;
  actionLabel?: string;
  onAction?: () => void;
  formatDuration?: (ms: number) => string;
}
function splitDuration(ms: number) {
  const seconds = Math.floor(ms / 1000);
  if (seconds < 60) return `${seconds}s`;
  const minutes = Math.floor(seconds / 60);
  if (minutes < 60) return `${minutes}m ${String(seconds % 60).padStart(2, "0")}s`;
  return `${Math.floor(minutes / 60)}h ${String(minutes % 60).padStart(2, "0")}m`;
}

// 先保留最小可见刻度，再按实际占比与已分配数量的差值逐个补齐。
function distributeTime(shares: number[], size: number, minimum: number) {
  const counts = shares.map((share) => (share > 0 ? minimum : 0));
  let remaining = size - counts.reduce((a, b) => a + b, 0);
  while (remaining > 0) {
    let best = 0;
    for (let i = 1; i < shares.length; i++) {
      if (shares[i]! * size - counts[i]! > shares[best]! * size - counts[best]!) best = i;
    }
    counts[best] = counts[best]! + 1;
    remaining--;
  }
  return counts;
}

function splitTime(slices: readonly TimeSlice[], ticks: number, format: (ms: number) => string) {
  const times = slices.map((s) => (Number.isFinite(s.ms) ? Math.max(0, s.ms) : 0));
  const total = times.reduce((a, b) => a + b, 0);
  const positive = times.reduce((count, t) => count + Number(t > 0), 0);
  const size = Math.min(
    160,
    Math.max(12, positive, Number.isFinite(ticks) ? Math.round(ticks) : 60),
  );
  const shares = times.map((ms) => (total ? ms / total : 0));
  const counts = distributeTime(shares, total ? size : 0, positive <= size ? 1 : 0);
  const percent = distributeTime(shares, total ? 100 : 0, 0);
  const parts = slices.map(({ id, label, color }, index) => ({
    id,
    label,
    color: color ?? splitColor(index),
    time: format(times[index]!),
    count: counts[index]!,
    percent: percent[index]!,
  }));
  return { parts, total: format(total), size };
}
type SplitPart = ReturnType<typeof splitTime>["parts"][number];
function SplitHeader({
  icon,
  title,
  onAction,
  actionLabel,
}: Pick<AgentTimeSplitProps, "icon" | "title" | "onAction" | "actionLabel">) {
  return (
    <div className="flex min-h-12 items-center gap-2.5 px-3 py-2.5">
      {icon != null && (
        <span aria-hidden className={cn(splitTile, "w-7 rounded-lg text-primary [&_svg]:size-4")}>
          {icon}
        </span>
      )}
      <h2 className="m-0 min-w-0 flex-1 text-sm leading-5 font-medium wrap-anywhere">{title}</h2>
      {onAction && (
        <button
          type="button"
          onClick={onAction}
          className={cn(
            splitTile,
            "cursor-pointer appearance-none gap-1.5 rounded-md border-0 px-2.5 py-0 font-sans text-[13px] leading-5 font-medium outline-none hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring active:scale-[.98]",
          )}
        >
          {actionLabel}
          <ArrowRight size={13} aria-hidden className="text-muted-foreground" />
        </button>
      )}
    </div>
  );
}
type SplitView = { parts: SplitPart[]; active?: string };
function SplitLegend({ parts, active }: SplitView) {
  return (
    <div
      aria-hidden
      data-slot="time-split-legend"
      className="hidden min-w-0 flex-wrap justify-end gap-x-3.5 gap-y-1 text-xs leading-4 text-muted-foreground @min-[416px]:flex"
    >
      {parts.map((p) => (
        <span
          key={p.id}
          className={cn(
            "inline-flex min-w-0 items-center gap-1.5 wrap-anywhere",
            active === p.id && "text-card-foreground",
          )}
        >
          <span
            className={cn(
              splitDim,
              "size-2 shrink-0 rounded-xs",
              active !== undefined && p.id !== active && "opacity-40",
            )}
            style={{ backgroundColor: p.color }}
          />
          {p.label}
        </span>
      ))}
    </div>
  );
}
function SplitTicks({ parts, active, live, size }: SplitView & { live: boolean; size: number }) {
  const ticks = [];
  for (const part of parts) {
    const dim = active !== undefined && active !== part.id;
    for (let i = 0; i < part.count; i++) {
      const index = ticks.length;
      ticks.push(
        <span
          key={index}
          data-slot="time-split-tick"
          data-part={part.id}
          data-live={(live && part === parts[0] && i === part.count - 1) || undefined}
          className={cn(
            splitDim,
            "min-w-0 flex-1 before:block before:size-full before:rounded-xs before:bg-current before:content-['']",
            dim && "opacity-[.22]",
          )}
          style={{ color: part.color, "--split-index": index } as CSSProperties}
        />,
      );
    }
  }
  return (
    <div aria-hidden className="flex h-5" style={{ gap: `min(2px,${38 / size}%)` }}>
      {ticks}
    </div>
  );
}
function SplitDetails(
  props: SplitView & { name: string; hover: (id?: string) => void; focus: (id?: string) => void },
) {
  const { parts, active, name, hover, focus } = props;
  return (
    <ul
      className="m-0 grid list-none grid-cols-[repeat(auto-fit,minmax(min(100%,80px),1fr))] gap-3 p-0"
      aria-label={name}
    >
      {parts.map((p) => {
        const dim = active !== undefined && active !== p.id;
        return (
          <li key={p.id} className="min-w-0">
            <button
              type="button"
              onClick={(event) => event.currentTarget.focus({ preventScroll: true })}
              onFocus={() => {
                hover();
                focus(p.id);
              }}
              onBlur={() => focus()}
              onMouseEnter={() => hover(p.id)}
              onMouseLeave={() => hover()}
              className="relative m-0 block w-full cursor-pointer appearance-none rounded-sm border-0 bg-transparent p-0 pl-2.5 text-left font-sans text-[13px] leading-5 wrap-anywhere text-card-foreground tabular-nums outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
            >
              <span
                aria-hidden
                className={cn(
                  splitDim,
                  "absolute inset-y-0.5 left-0 w-[1.5px] rounded-full",
                  dim && "opacity-40",
                )}
                style={{ backgroundColor: p.color }}
              />
              <span className={cn("block font-medium", dim && "text-muted-foreground")}>
                {p.time}
              </span>{" "}
              <span className="block text-[11px] leading-[14px] text-muted-foreground">
                {p.percent}%<span className="@min-[416px]:sr-only"> · {p.label}</span>
              </span>
            </button>
          </li>
        );
      })}
    </ul>
  );
}
function SplitPanel({
  parts,
  total,
  size,
  live,
  title,
}: ReturnType<typeof splitTime> & { live: boolean; title: string }) {
  const [hover, setHover] = useState<string>();
  const [focus, setFocus] = useState<string>();
  const id = hover ?? focus;
  const active = parts.some((p) => p.id === id) ? id : undefined;
  return (
    <div className="flex flex-col gap-3 rounded-lg bg-card px-[18px] py-6 text-card-foreground tabular-nums shadow-sm ring-1 ring-border @max-[340px]:px-3">
      <div className="flex items-center justify-between gap-3">
        <bdi className="max-w-full shrink-0 text-lg leading-6 font-medium wrap-anywhere">
          {total}
        </bdi>
        <SplitLegend parts={parts} active={active} />
      </div>
      {parts.length ? (
        <>
          <SplitTicks parts={parts} active={active} live={live} size={size} />
          <SplitDetails
            parts={parts}
            active={active}
            name={`${title}：${total}`}
            focus={setFocus}
            hover={setHover}
          />
        </>
      ) : (
        <p className="m-0 py-5 text-center text-xs text-muted-foreground">暂无耗时数据</p>
      )}
    </div>
  );
}
export function AgentTimeSplit({
  slices,
  ticks = 60,
  title = "Agent Time Split",
  live = false,
  icon = <Timer />,
  actionLabel = "打开",
  onAction,
  formatDuration = splitDuration,
  className,
  ...props
}: AgentTimeSplitProps) {
  const model = useMemo(
    () => splitTime(slices, ticks, formatDuration),
    [slices, ticks, formatDuration],
  );
  return (
    <div {...props} data-slot="agent-time-split" className={cn(agentTimeSplitVariants, className)}>
      <style>{splitMotion}</style>
      <SplitHeader title={title} icon={icon} actionLabel={actionLabel} onAction={onAction} />
      <SplitPanel {...model} title={title} live={live} />
    </div>
  );
}
