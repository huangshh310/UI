"use client";

import { cn } from "@matt-ui/utils";
import { Video } from "lucide-react";
import { motion } from "motion/react";
import type { CSSProperties } from "react";
import {
  formatTimeRange,
  getInitials,
  getSafeHref,
  TONE_VARS,
  type ParsedEvent,
} from "./schedule-calendar.date.js";
import type { ScheduleCalendarPerson, ScheduleCalendarSurface } from "./schedule-calendar.types.js";

export function AvatarStack({
  people,
  toneColor,
}: {
  people: readonly ScheduleCalendarPerson[];
  toneColor: string;
}) {
  if (people.length === 0) return null;
  const visible = people.slice(0, 4);
  const extra = people.length - visible.length;

  return (
    <div className="mt-1.5 flex items-center -space-x-1.5">
      {visible.map((person) =>
        person.avatar ? (
          <img
            alt={person.name}
            className="size-5 rounded-full object-cover ring-1 ring-card"
            key={person.name}
            src={person.avatar}
          />
        ) : (
          <span
            className="inline-flex size-5 items-center justify-center rounded-full text-[9px] font-semibold ring-1 ring-card"
            key={person.name}
            style={{
              backgroundColor: `color-mix(in oklab, ${toneColor} 22%, var(--ui-card))`,
              color: `color-mix(in oklab, ${toneColor} 58%, var(--ui-card-foreground))`,
            }}
            title={person.name}
          >
            <span aria-hidden="true">{getInitials(person.name)}</span>
            <span className="sr-only">{person.name}</span>
          </span>
        ),
      )}
      {extra > 0 ? (
        <span
          className="inline-flex size-5 items-center justify-center rounded-full text-[9px] font-semibold ring-1 ring-card"
          style={{
            backgroundColor: `color-mix(in oklab, ${toneColor} 20%, var(--ui-card))`,
            color: `color-mix(in oklab, ${toneColor} 58%, var(--ui-card-foreground))`,
          }}
        >
          +{extra}
        </span>
      ) : null}
    </div>
  );
}

function EventTitleControl({
  event,
  interactive,
  selected,
  className,
  onSelect,
}: {
  event: ParsedEvent;
  interactive: boolean;
  selected: boolean;
  className?: string;
  onSelect?: () => void;
}) {
  if (!interactive) {
    return (
      <span className={cn("block font-semibold", className)}>
        <bdi>{event.title}</bdi>
      </span>
    );
  }
  return (
    <button
      aria-pressed={selected}
      className={cn(
        "m-0 block max-w-full cursor-pointer appearance-none border-0 bg-transparent p-0 text-left font-semibold focus-visible:rounded-xs focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-ring",
        className,
      )}
      onClick={onSelect}
      type="button"
    >
      <bdi>{event.title}</bdi>
    </button>
  );
}

function EventJoinLink({
  event,
  toneColor,
  wide,
}: {
  event: ParsedEvent;
  toneColor: string;
  wide: boolean;
}) {
  const safeHref = getSafeHref(event.link?.href);
  if (!safeHref) return null;
  const label = wide ? (event.link?.label ?? "加入会议") : "加入";

  return (
    <a
      className="mt-auto inline-flex items-center gap-1 pt-1 text-[11px] font-medium no-underline hover:underline focus-visible:rounded-xs focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-ring"
      href={safeHref}
      rel="noopener noreferrer"
      style={{ color: `color-mix(in oklab, ${toneColor} 58%, var(--ui-card-foreground))` }}
      target="_blank"
    >
      <span aria-hidden="true" className="inline-flex shrink-0 items-center">
        {event.link?.icon ?? <Video className="size-3" />}
      </span>
      <span className="truncate">{label}</span>
    </a>
  );
}

export interface ScheduleEventCardProps {
  event: ParsedEvent;
  index: number;
  topPx: number;
  heightPx: number;
  col: number;
  colCount: number;
  wide: boolean;
  surface: ScheduleCalendarSurface;
  interactive: boolean;
  selected: boolean;
  reduced: boolean;
  onSelect?: () => void;
}

function buildCardStyle(
  p: ScheduleEventCardProps,
  toneColor: string,
  isShort: boolean,
): CSSProperties {
  const pctW = 100 / p.colCount;
  const left = `calc(${p.col * pctW}% + 4px)`;
  const width = `calc(${pctW}% - 8px)`;
  const bg = `color-mix(in oklab, ${toneColor} 12%, var(--ui-card))`;
  const borderColor = isShort
    ? `color-mix(in oklab, ${toneColor} 58%, var(--ui-border))`
    : p.surface === "classic"
      ? `color-mix(in oklab, ${toneColor} 36%, var(--ui-border))`
      : "transparent";

  return {
    top: `${p.topPx}px`,
    height: `${p.heightPx}px`,
    left,
    width,
    backgroundColor: bg,
    borderColor,
    boxShadow: p.selected
      ? `inset 0 0 0 1.5px color-mix(in oklab, ${toneColor} 58%, var(--ui-border))`
      : undefined,
  };
}

function ShortCardContent({ p, accentText }: { p: ScheduleEventCardProps; accentText: string }) {
  return (
    <div className="flex min-w-0 items-center gap-2 pl-1 text-[11.5px] leading-tight">
      <EventTitleControl
        className="truncate text-[11.5px]"
        event={p.event}
        interactive={p.interactive}
        onSelect={p.onSelect}
        selected={p.selected}
      />
      {p.wide ? (
        <span className="shrink-0 text-[11px] tabular-nums" style={{ color: accentText }}>
          {formatTimeRange(p.event.startMin, p.event.endMin)}
        </span>
      ) : null}
    </div>
  );
}

function RoomyCardContent({ p, toneColor }: { p: ScheduleEventCardProps; toneColor: string }) {
  return (
    <div className="flex min-h-0 flex-1 flex-col pl-1">
      <EventTitleControl
        className="line-clamp-2 text-[11.5px] leading-snug text-card-foreground"
        event={p.event}
        interactive={p.interactive}
        onSelect={p.onSelect}
        selected={p.selected}
      />
      <span className="mt-0.5 truncate text-[10.5px] leading-tight whitespace-nowrap tabular-nums text-muted-foreground">
        {formatTimeRange(p.event.startMin, p.event.endMin)}
      </span>
      {p.event.people && p.heightPx >= 76 ? (
        <AvatarStack people={p.event.people} toneColor={toneColor} />
      ) : null}
      {p.event.link && p.heightPx >= 64 ? (
        <EventJoinLink event={p.event} toneColor={toneColor} wide={p.wide} />
      ) : null}
    </div>
  );
}

export function ScheduleEventCard(p: ScheduleEventCardProps) {
  const toneColor = TONE_VARS[p.event.toneKey];
  const isShort = p.event.durationMin <= 30;
  const accentText = `color-mix(in oklab, ${toneColor} 58%, var(--ui-card-foreground))`;
  const trans = p.reduced
    ? { duration: 0 }
    : { duration: 0.16, delay: Math.min(p.index * 0.02, 0.14) };

  return (
    <motion.div
      animate={{ opacity: 1, y: 0 }}
      className={cn(
        "group/ev absolute z-[2] flex overflow-hidden rounded-lg transition-shadow hover:z-20 focus-within:z-20",
        isShort
          ? "items-center border border-dashed px-2.5 py-0.5"
          : "flex-col border px-2.5 py-1.5",
        p.surface === "classic" && !isShort && "shadow-[var(--ui-shadow-xs)]",
      )}
      data-short={isShort ? "true" : undefined}
      initial={p.reduced ? false : { opacity: 0, y: 3 }}
      style={buildCardStyle(p, toneColor, isShort)}
      transition={trans}
    >
      <span
        aria-hidden="true"
        className={cn(
          "pointer-events-none absolute left-1 w-[2.5px] rounded-full",
          isShort ? "inset-y-1" : "inset-y-1.5",
        )}
        style={{ backgroundColor: toneColor }}
      />
      {isShort ? (
        <ShortCardContent accentText={accentText} p={p} />
      ) : (
        <RoomyCardContent p={p} toneColor={toneColor} />
      )}
    </motion.div>
  );
}
