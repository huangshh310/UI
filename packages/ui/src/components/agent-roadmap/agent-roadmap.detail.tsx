import { cn } from "@matt-ui/utils";
import { useId, useLayoutEffect, useRef, useState, type Ref } from "react";
import type { RoadText } from "./agent-roadmap.labels.js";
import { roadRatio, type RoadRow } from "./agent-roadmap.model.js";
import { RoadMark } from "./agent-roadmap.track.js";
import type { AgentRoadmapBaseProps } from "./agent-roadmap.types.js";
import { roadPanel, roadStates } from "./agent-roadmap.variants.js";

function roadPace(row: RoadRow, history: readonly number[], today: number) {
  const elapsed = Math.max(1, today - row.start);
  const full = Math.max(1, row.end - row.start, elapsed);
  const currentX = (244 * elapsed) / full;
  const targetX = (244 * (row.target - row.start)) / full;
  const currentY = 58 - row.progress * 54;
  let path = "M0 58";
  for (const [i, value] of history.entries()) {
    const week = (i + 1) * 7;
    if (week >= elapsed) break;
    path += ` L${((244 * week) / full).toFixed(2)} ${(58 - roadRatio(value) * 54).toFixed(2)}`;
  }
  path += ` L${currentX} ${currentY}`;
  return { path, currentX, currentY, targetX, finishX: (244 * (row.projected - row.start)) / full };
}

const lateTone =
  "text-[color:oklch(from_var(--road-late)_0.82_c_h)] dark:text-[color:oklch(from_var(--road-late)_0.45_c_h)]";

function RoadPace({ row, today }: { row: RoadRow; today: number }) {
  const id = useId();
  const stripeId = useId();
  const { history } = row.lane;
  if (!history || history.length < 2) return null;
  const { path, currentX, currentY, targetX, finishX } = roadPace(row, history, today);
  return (
    <svg
      viewBox="0 0 244 62"
      className="mt-2 block h-[68px] w-full overflow-visible border-0 border-t border-solid border-current/10 pt-2"
      aria-hidden
    >
      <defs>
        <linearGradient id={id} x2="0" y2="1" className="text-palette-blue">
          <stop stopColor="currentColor" stopOpacity="0.48" />
          <stop offset="1" stopColor="currentColor" stopOpacity="0.04" />
        </linearGradient>
        <pattern id={stripeId} width="7" height="7" patternUnits="userSpaceOnUse">
          <path d="M0 0L7 7" stroke="currentColor" opacity="0.09" />
        </pattern>
      </defs>
      <path d="M0 4H244 M0 58H244" stroke="currentColor" opacity="0.13" />
      <path d={`M${targetX} 4V58`} stroke="currentColor" strokeDasharray="2 3" opacity="0.5" />
      <path d={`${path} V58H0Z`} fill={`url(#${id})`} />
      <path d={`${path} V58H0Z`} fill={`url(#${stripeId})`} />
      <path
        d={path}
        fill="none"
        stroke="currentColor"
        opacity="0.8"
        strokeWidth="1.5"
        strokeLinejoin="round"
      />
      <g className={row.late > 0 ? lateTone : undefined}>
        {finishX > currentX && (
          <path
            d={`M${currentX} ${currentY} L${finishX} 4`}
            stroke="currentColor"
            strokeDasharray="4 3"
          />
        )}
        <circle cx={currentX} cy={currentY} r="2.6" fill="currentColor" />
      </g>
    </svg>
  );
}

function RoadSummary({ row, text: { labels } }: { row: RoadRow; text: RoadText }) {
  const { lane, health, percent } = row;
  const { icon: Icon, tone } = roadStates[health];
  return (
    <>
      <div className="flex items-center gap-2">
        <RoadMark agent={lane.agent} />
        <bdi className="min-w-0 flex-1 truncate text-[13px] font-medium">{lane.agent.name}</bdi>
        <span className="flex shrink-0 items-center gap-1 rounded-full bg-current/5 px-1.5 py-0.5 text-[11px]">
          <Icon size={11} aria-hidden className={cn(tone, "brightness-150 dark:brightness-75")} />
          {labels.health[health]}
        </span>
      </div>
      <p className="m-0 mt-1.5 wrap-anywhere text-background/75">
        <strong className="font-medium text-background tabular-nums">{percent}</strong>{" "}
        {labels.completed}
        {lane.progressLabel && ` · ${lane.progressLabel}`}
      </p>
    </>
  );
}

function RoadDates({ row, text: { labels, date } }: { row: RoadRow; text: RoadText }) {
  const { lane, projected, target, health } = row;
  return (
    <dl className="m-0 mt-2 grid grid-cols-[auto_minmax(0,1fr)] gap-x-3 gap-y-1 border-0 border-t border-solid border-current/15 pt-2 text-end [&_dd]:m-0 [&_dd]:wrap-anywhere [&_dt]:text-start [&_dt]:text-background/75">
      {lane.status && (
        <>
          <dt>{labels.current}</dt>
          <dd>{lane.status}</dd>
        </>
      )}
      <dt>{labels.targetDate}</dt>
      <dd>
        <time dateTime={lane.target}>{date(target)}</time>
      </dd>
      {lane.projected && projected !== target && (
        <>
          <dt>{health === "done" ? labels.actualDone : labels.projectedDone}</dt>
          <dd>
            <time dateTime={lane.projected}>{date(projected)}</time>
            {row.late > 0 && (
              <span className={lateTone}> · {labels.lateBy(labels.delay(row.late))}</span>
            )}
          </dd>
        </>
      )}
    </dl>
  );
}

interface DetailProps extends Pick<AgentRoadmapBaseProps, "onAction"> {
  id: string;
  row: RoadRow;
  text: RoadText;
  today: number;
  anchor: number;
  areaHeight: number;
  ref: Ref<HTMLFieldSetElement>;
}

function useRoadCardPosition(y: number, areaHeight: number) {
  const content = useRef<HTMLDivElement>(null);
  const [height, setHeight] = useState(0);
  useLayoutEffect(() => {
    const el = content.current!;
    const update = () => setHeight(el.offsetHeight + 26);
    update();
    if (typeof ResizeObserver === "undefined") return;
    const observer = new ResizeObserver(update);
    observer.observe(el);
    return () => observer.disconnect();
  }, []);
  const above = y - 34 - height;
  const below = y + 32;
  const target = below + height > areaHeight - 6 && above >= 6 ? above : below;
  const top = Math.max(6, Math.min(target, areaHeight - height - 6));
  return { content, top };
}

export function RoadDetail({
  id,
  row,
  text,
  today,
  onAction,
  anchor,
  areaHeight,
  ref,
}: DetailProps) {
  const { lane } = row;
  const { content, top } = useRoadCardPosition(row.y, areaHeight);
  return (
    <fieldset
      id={id}
      ref={ref}
      data-slot="road-detail"
      className={roadPanel}
      style={{
        top,
        left: `clamp(8px, ${anchor + Math.max(0, row.span - 332) / 2}px, 100% - 280px)`,
      }}
    >
      <legend className="sr-only">{lane.name}</legend>
      <div ref={content}>
        <RoadSummary row={row} text={text} />
        <RoadPace row={row} today={today} />
        <RoadDates row={row} text={text} />
        {lane.needs && (
          <div className="mt-2 flex items-center gap-2 rounded-lg bg-palette-blue/20 p-2">
            <span className="min-w-0 flex-1 wrap-anywhere">{lane.needs.text}</span>
            {onAction && (
              <button
                type="button"
                className="min-h-6 max-w-1/2 cursor-pointer rounded-md border-0 bg-background/15 px-2 py-1 font-sans text-xs font-medium wrap-anywhere text-inherit outline-none hover:bg-background/25 focus-visible:ring-2 focus-visible:ring-current"
                onClick={() => onAction(lane)}
              >
                {lane.needs.action}
              </button>
            )}
          </div>
        )}
      </div>
    </fieldset>
  );
}
