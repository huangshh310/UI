import { cn } from "@matt-ui/utils";
import { useMemo, type ComponentProps, type CSSProperties } from "react";
import type { RoadText } from "./agent-roadmap.labels.js";
import {
  roadDay,
  roadLinks,
  type RoadCalendar,
  type RoadLayout,
  type RoadRow,
} from "./agent-roadmap.model.js";
import type { AgentRoadmapItem } from "./agent-roadmap.types.js";
import { roadButton, roadStates, roadStripes } from "./agent-roadmap.variants.js";

interface RoadAxisProps {
  calendar: RoadCalendar;
  layout: RoadLayout;
  text: RoadText;
}

export function RoadAxis({ calendar, layout, text }: RoadAxisProps) {
  const { x, unit, todayX, width } = layout;
  const tickOffset = calendar.daily ? unit / 2 : 0;
  const dateX = Math.min(width - 30, Math.max(30, todayX));
  const showToday = calendar.today >= calendar.first && calendar.today <= calendar.last;
  return (
    <div
      aria-hidden
      className="pointer-events-none absolute inset-0 text-[11px] text-muted-foreground tabular-nums select-none"
    >
      {calendar.months.map(({ day, year, month, days }) => (
        <span
          key={day}
          className="absolute inset-y-4 bottom-0 border-0 border-l border-dashed border-border pl-1.5 font-medium whitespace-nowrap"
          style={{ left: x(day) }}
        >
          {days * unit >= 32 && text.labels.month(year, month, month === 1)}
        </span>
      ))}
      {calendar.ticks.map(({ day, label }) => (
        <span
          key={day}
          className="absolute top-5 flex -translate-x-1/2 flex-col items-center gap-2.5"
          style={{ left: x(day) + tickOffset }}
        >
          <span className="h-1.5 w-px bg-foreground/10" />
          {(!showToday || Math.abs(x(day) + tickOffset - dateX) > 34) && label}
        </span>
      ))}
      {showToday && (
        <>
          <span
            className="absolute top-[54px] bottom-0 w-px bg-palette-blue/45"
            style={{ left: todayX }}
          />
          <span
            className="absolute top-[37px] -translate-x-1/2 rounded-sm bg-foreground px-1.5 py-px font-medium whitespace-nowrap text-background"
            style={{ left: dateX }}
          >
            {text.date(calendar.today)}
          </span>
        </>
      )}
    </div>
  );
}

export function RoadConnections({
  rows,
  selected,
}: {
  rows: RoadLayout["rows"];
  selected: string | undefined;
}) {
  const links = useMemo(() => roadLinks(rows), [rows]);
  return (
    <svg aria-hidden className="pointer-events-none absolute inset-0 size-full" fill="none">
      {links.map(({ parent, child, path, overlap }) => {
        const involved = selected === parent.lane.id || selected === child.lane.id;
        return (
          <path
            key={`${parent.index}-${child.index}`}
            data-slot="road-link"
            d={path}
            pathLength="1"
            stroke="currentColor"
            opacity={involved ? 0.95 : 0.34}
            className={overlap ? "text-(--road-late)" : "text-(--road-ink)"}
          />
        );
      })}
    </svg>
  );
}

export function RoadMark({
  agent,
  working,
}: {
  agent: AgentRoadmapItem["agent"];
  working?: boolean;
}) {
  let seed = 0;
  for (const char of agent.id) seed = (Math.imul(31, seed) + char.charCodeAt(0)) | 0;
  const pattern = [0b101010101, 0b111101111, 0b101111101, 0b111010111, 0b010010111, 0b111111111][
    Math.abs(seed) % 6
  ]!;
  return (
    <svg
      width="14"
      height="14"
      viewBox="0 0 14 14"
      aria-hidden
      fill="currentColor"
      data-slot={working ? "road-working" : "road-agent"}
      className="shrink-0 text-palette-blue"
      style={{ color: agent.color }}
    >
      {Array.from({ length: 9 }, (_, i) =>
        pattern & (1 << i) ? (
          <rect
            key={i}
            x={1 + (i % 3) * 4.5}
            y={1 + Math.floor(i / 3) * 4.5}
            width="3"
            height="3"
            rx="0.4"
          />
        ) : null,
      )}
    </svg>
  );
}

function RoadName({ row }: { row: RoadRow }) {
  const { lane, health } = row;
  const { icon: Icon, tone } = roadStates[health];
  return (
    <span
      data-slot="road-name"
      className="sticky left-4 flex h-6 w-fit max-w-full items-center gap-2 whitespace-nowrap"
    >
      {lane.icon && (
        <span className="shrink-0 text-muted-foreground [&_svg]:size-3">{lane.icon}</span>
      )}
      <bdi className="min-w-0 truncate font-medium">{lane.name}</bdi>
      <span
        className={cn("grid size-4 shrink-0 place-items-center rounded-full bg-current/10", tone)}
      >
        <Icon size={10} strokeWidth={2.5} />
      </span>
      <RoadMark agent={lane.agent} working={lane.working} />
    </span>
  );
}

function RoadProgress({ row }: { row: RoadRow }) {
  const { lane, progress, late, span, targetX, left } = row;
  return (
    <span
      data-slot="road-bar"
      className="relative block h-6 w-full rounded-sm text-(--road-ink) group-hover:brightness-95 dark:group-hover:brightness-125"
    >
      <span
        className="absolute inset-y-0 left-0 rounded-sm border border-solid border-border bg-muted/55"
        style={{ width: targetX - left }}
      />
      {late > 0 && (
        <span
          className="absolute inset-y-0 right-0 rounded-r-sm border border-l-0 border-dashed border-(--road-late) bg-(--road-late)/4"
          style={{ width: Math.min(span - (targetX - left), span * (1 - progress)) }}
        />
      )}
      {progress > 0 && (
        <span
          className="absolute inset-y-0 left-0 rounded-l-sm border border-solid border-current/30 bg-palette-blue/8 dark:bg-palette-blue/16"
          style={{ width: `${progress * 100}%` }}
        >
          <span className="absolute inset-0 overflow-hidden">
            <span
              className={cn(
                "absolute inset-0 text-(--road-ink) opacity-20 dark:opacity-30",
                roadStripes,
              )}
            />
            {lane.working && (
              <span
                data-slot="road-shine"
                className="absolute inset-0 bg-linear-to-r from-transparent via-card/70 to-transparent"
              />
            )}
          </span>
          {progress < 1 && (
            <span
              className={cn(
                "absolute inset-y-0 -right-px w-0.5 bg-current",
                lane.working && "text-(--road-late) shadow-[0_0_6px_currentColor]",
              )}
            />
          )}
        </span>
      )}
    </span>
  );
}

function RoadPins({ row }: { row: RoadRow }) {
  if (!row.lane.milestones?.length) return null;
  return (
    <span data-slot="road-pins" className="absolute inset-x-0 bottom-0 h-6">
      {row.lane.milestones.map(({ date, label }) => {
        const fraction =
          (roadDay(date) - row.start + row.endOffset / 2) / (row.end - row.start + row.endOffset);
        if (fraction < 0 || fraction > 1) return null;
        return (
          <span
            key={`${date}-${label}`}
            title={`${date} · ${label}`}
            className={cn(
              "absolute top-1/2 size-2 -translate-x-1/2 -translate-y-1/2 rotate-45 rounded-[20%] border border-solid border-(--road-ink) ring-1 ring-card",
              fraction <= row.progress ? "bg-(--road-ink)" : "bg-card",
            )}
            style={{ left: `${fraction * 100}%` }}
          />
        );
      })}
    </span>
  );
}

interface RoadTrackProps extends ComponentProps<"button"> {
  row: RoadRow;
  dimmed: boolean;
  width: number;
  text: RoadText;
}

/** 泳道按钮的无障碍名称：名称、健康度、完成度、负责人、目标日期、延期与里程碑 */
function roadSummary(row: RoadRow, { labels, date }: RoadText) {
  const { lane, health, percent, target, late } = row;
  const summary = [
    lane.name,
    labels.health[health],
    labels.completedPercent(percent),
    lane.agent.name,
    labels.targetOn(date(target)),
  ];
  if (late) summary.push(labels.lateBy(labels.delay(late)));
  for (const milestone of lane.milestones ?? [])
    summary.push(`${milestone.label} ${date(roadDay(milestone.date))}`);
  return summary.join("，");
}

export function RoadTrack({ row, dimmed, width, text, ...props }: RoadTrackProps) {
  return (
    <button
      type="button"
      {...props}
      aria-label={roadSummary(row, text)}
      data-slot="road-lane"
      className={cn(roadButton, dimmed && "opacity-45 hover:opacity-85")}
      style={
        {
          left: row.startX,
          top: row.y - 27,
          width: Math.min(width - row.startX, Math.max(24, row.endX - row.startX)),
          "--road-delay": `calc(${Math.min(row.index, 12)} * var(--ui-duration-instant))`,
        } as CSSProperties
      }
    >
      <span
        aria-hidden
        className="absolute top-px left-0 block"
        style={{ width: Math.min(width - row.startX, Math.max(192, row.endX - row.startX)) }}
      >
        <RoadName row={row} />
      </span>
      <span
        aria-hidden
        className="absolute top-[27px] h-6"
        style={{ left: row.left - row.startX, width: row.span }}
      >
        <RoadProgress row={row} />
        <RoadPins row={row} />
      </span>
    </button>
  );
}
