"use client";

/**
 * AgentTimeSplit 内部子部件：标题栏、图例、刻度条与分段明细按钮。
 */
import { cn } from "@matt-ui/utils";
import { ArrowRight } from "lucide-react";
import type { CSSProperties, ReactNode } from "react";
import type { SplitPart } from "./agent-time-split.model.js";
import type { TimeSlice } from "./agent-time-split.types.js";
import { splitDim, splitTile } from "./agent-time-split.variants.js";

export type SplitView = { parts: SplitPart[]; active?: string };

export function SplitHeader({
  titleId,
  icon,
  title,
  onAction,
  actionLabel,
}: {
  titleId: string;
  icon: ReactNode;
  title: ReactNode;
  onAction?: () => void;
  actionLabel: string;
}) {
  return (
    <div data-slot="time-split-header" className="flex min-h-12 items-center gap-2.5 px-3 py-2.5">
      {icon != null && (
        <span
          aria-hidden
          className={cn(splitTile, "w-7 rounded-lg text-palette-blue [&_svg]:size-4")}
        >
          {icon}
        </span>
      )}
      <h2 id={titleId} className="m-0 min-w-0 flex-1 text-sm leading-5 font-medium wrap-anywhere">
        {title}
      </h2>
      {onAction && (
        <button
          type="button"
          data-slot="time-split-action"
          onClick={onAction}
          className={cn(
            splitTile,
            "cursor-pointer appearance-none gap-1.5 rounded-md border-0 px-2.5 py-0 font-sans text-[13px] leading-5 font-medium outline-none hover:bg-muted focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring active:scale-[.98]",
          )}
        >
          {actionLabel}
          <ArrowRight size={13} aria-hidden className="text-muted-foreground" />
        </button>
      )}
    </div>
  );
}

export function SplitLegend({ parts, active }: SplitView) {
  return (
    <div
      aria-hidden
      data-slot="time-split-legend"
      className="hidden min-w-0 flex-wrap justify-end gap-x-3.5 gap-y-1 text-xs leading-4 text-muted-foreground @min-[416px]:flex"
    >
      {parts.map((part) => (
        <span
          key={part.id}
          className={cn(
            "inline-flex min-w-0 items-center gap-1.5 wrap-anywhere",
            active === part.id && "text-card-foreground",
          )}
        >
          <span
            className={cn(
              splitDim,
              "size-2 shrink-0 rounded-xs",
              active !== undefined && part.id !== active && "opacity-40",
            )}
            style={{ backgroundColor: part.color }}
          />
          {part.label}
        </span>
      ))}
    </div>
  );
}

export function SplitTicks({
  parts,
  active,
  live,
  size,
}: SplitView & { live: boolean; size: number }) {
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
    <div
      aria-hidden
      data-slot="time-split-ticks"
      className="flex h-5"
      style={{ gap: `min(2px,${38 / size}%)` }}
    >
      {ticks}
    </div>
  );
}

export function SplitDetailItem({
  part,
  active,
  onHover,
  onFocus,
  onSelect,
}: {
  part: SplitPart;
  active?: string;
  onHover: (id?: string) => void;
  onFocus: (id?: string) => void;
  onSelect?: (slice: TimeSlice) => void;
}) {
  const dim = active !== undefined && active !== part.id;
  return (
    <li className="min-w-0">
      <button
        type="button"
        aria-pressed={active === part.id}
        onClick={(event) => {
          event.currentTarget.focus({ preventScroll: true });
          onSelect?.(part.slice);
        }}
        onFocus={() => {
          onHover();
          onFocus(part.id);
        }}
        onBlur={() => onFocus()}
        onMouseEnter={() => onHover(part.id)}
        onMouseLeave={() => onHover()}
        className="relative m-0 block w-full cursor-pointer appearance-none rounded-sm border-0 bg-transparent p-0 pl-2.5 text-left font-sans text-[13px] leading-5 wrap-anywhere text-card-foreground tabular-nums outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring"
      >
        <span
          aria-hidden
          className={cn(
            splitDim,
            "absolute inset-y-0.5 left-0 w-[1.5px] rounded-full",
            dim && "opacity-40",
          )}
          style={{ backgroundColor: part.color }}
        />
        <span className={cn("block font-medium", dim && "text-muted-foreground")}>{part.time}</span>{" "}
        <span className="block text-[11px] leading-[14px] text-muted-foreground">
          {part.percent}%<span className="@min-[416px]:sr-only"> · {part.label}</span>
        </span>
      </button>
    </li>
  );
}
