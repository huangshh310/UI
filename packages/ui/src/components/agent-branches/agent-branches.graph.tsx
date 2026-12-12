import { cn } from "@matt-ui/utils";
import { memo } from "react";
import type { BranchRun, Fork, Lane } from "./agent-branches.model.js";
import { BranchMark } from "./agent-branches.parts.js";
import { branchFocus, laneHeight } from "./agent-branches.variants.js";

const middle = (row: number) => row * laneHeight + 35;
const percent = (time: number, length: number) => `${(time / length) * 100}%`;

const ForkLines = ({
  fork,
  scale,
  active,
}: {
  fork: Fork;
  scale: number;
  active: string | undefined;
}) => {
  const top = middle(fork.parent.row);
  const x = fork.start * scale;
  const width = (fork.join - fork.start) * scale;
  const r = Math.min(10, width / 6);
  return (
    <g>
      <path
        className={fork.parent.color}
        d={`M${x} ${top}h${width}`}
        strokeDasharray="3 4"
        strokeOpacity=".55"
      />
      {fork.lanes.map((lane, i) => {
        const left = x + (fork.lanes.length - 1 - i) * Math.min(7, (r * 2) / fork.lanes.length);
        const right = 2 * x + width - left;
        const y = middle(lane.row);
        const highlight = active === lane.agent.id || active === fork.parent.agent.id;
        const last = Math.max(left + r, Math.min(right - r, lane.end * scale));
        return (
          <g
            key={lane.agent.id}
            className={lane.color}
            strokeWidth={highlight ? 2.2 : 1.35}
            opacity={highlight ? 1 : 0.62}
          >
            <path d={`M${left} ${top}V${y - 8}Q${left} ${y} ${left + r} ${y}H${last}`} />
            <path d={`M${last} ${y}H${right - r}`} strokeDasharray="3 4" />
            <path d={`M${right - r} ${y}Q${right} ${y} ${right} ${y - 8}V${top}`} />
          </g>
        );
      })}
    </g>
  );
};

interface StripProps {
  run: BranchRun;
  active: string | undefined;
}
const LaneTasks = ({
  lane,
  length,
  active,
}: {
  lane: Lane;
  length: number;
  active: string | undefined;
}) => (
  <div
    className={cn("absolute inset-x-0 h-[22px]", lane.color)}
    style={{ top: middle(lane.row) - 11 }}
  >
    {lane.tasks.map((task) => {
      const label = `${task.label}${task.tool ? ` · ${task.tool}` : ""} · ${task.start}–${task.end}s${task.failed ? " · 失败" : ""}`;
      return (
        <span
          key={task.id}
          title={label}
          className={cn(
            "absolute h-full overflow-hidden rounded-md bg-card",
            task.failed && "text-destructive",
          )}
          style={{
            left: percent(task.start, length),
            width: `calc(${percent(task.end - task.start, length)} - 2px)`,
            minWidth: 2,
          }}
        >
          <span
            className={cn(
              "flex size-full items-center overflow-hidden rounded-md border border-solid border-current/10 px-1.5",
              active === lane.agent.id ? "bg-current/25" : "bg-current/15",
              task.failed && "border-dashed border-current",
            )}
          >
            <span className="hidden truncate text-[11px] font-medium [color:color-mix(in_oklab,currentColor_35%,var(--ui-foreground,var(--foreground)))] @min-[560px]:block">
              {task.failed && "! "}
              {task.label}
            </span>
          </span>
        </span>
      );
    })}
  </div>
);
const Strip = memo(function Strip({ run, active }: StripProps) {
  const { length, rows, lanes, forks } = run;
  const height = rows * laneHeight;
  return (
    <>
      <svg
        className="absolute inset-0 size-full [&_path]:[vector-effect:non-scaling-stroke]"
        aria-hidden="true"
        fill="none"
        stroke="currentColor"
        viewBox={`0 0 1000 ${height}`}
        preserveAspectRatio="none"
      >
        {forks.map((fork) => (
          <ForkLines
            key={fork.lanes[0]!.agent.id}
            fork={fork}
            scale={1000 / length}
            active={active}
          />
        ))}
      </svg>
      {lanes.map((lane) => (
        <LaneTasks key={lane.agent.id} lane={lane} length={length} active={active} />
      ))}
      {forks.map((fork) => (
        <span
          key={fork.lanes[0]!.agent.id}
          className={cn(
            "absolute size-2 -translate-x-1/2 -translate-y-1/2 rounded-full border border-solid border-current bg-card",
            fork.parent.color,
          )}
          style={{ left: percent(fork.start, length), top: middle(fork.parent.row) }}
        />
      ))}
    </>
  );
});

interface SelectionProps {
  active: string | undefined;
  pinned: string | undefined;
  select: (id: string | undefined) => void;
  pin: (id: string | undefined) => void;
}
interface NameProps extends SelectionProps {
  lane: Lane;
  now: number;
  span: number;
  old: boolean;
  playing: boolean;
}
const BranchName = ({ lane, now, span, old, playing, active, pinned, select, pin }: NameProps) => {
  if (now < lane.start || lane.join <= now - span) return null;
  const { id, name } = lane.agent;
  const done = now >= lane.end;
  const left = lane.row ? Math.max(0, 1 + (lane.start - now) / span) : 0;
  const width = Math.min(1, 1 + (lane.join - now) / span) - left;
  const label = (
    <>
      <BranchMark lane={lane} busy={playing && !done} />
      <span className="hidden truncate @min-[560px]:block">{name}</span>
    </>
  );
  const style = {
    top: lane.row * laneHeight + 1,
    left: `calc(${left * 100}% + 3px)`,
    maxWidth: `calc(${width * 100}% - 6px)`,
  };
  const classes = cn(
    "absolute z-(--ui-z-sticky) flex h-5 items-center gap-1.5 overflow-hidden rounded-md bg-card px-1 text-xs font-medium text-foreground",
    !old && active === id && "bg-accent",
  );
  if (old)
    return (
      <span className={classes} style={style}>
        {label}
      </span>
    );
  return (
    <button
      type="button"
      aria-label={`${name}，${done ? "已完成" : "工作中"}`}
      aria-pressed={pinned === id}
      title={name}
      className={cn(branchFocus, classes)}
      style={style}
      onPointerEnter={() => select(id)}
      onPointerLeave={() => select(undefined)}
      onFocus={() => select(id)}
      onBlur={() => select(undefined)}
      onClick={() => pin(pinned === id ? undefined : id)}
    >
      {label}
    </button>
  );
};

const JoinCount = ({ fork, now, length }: { fork: Fork; now: number; length: number }) => {
  if (now < fork.join) return null;
  return (
    <span
      className="absolute -translate-x-1/2 -translate-y-1/2 rounded bg-muted px-1 text-[10px] font-medium text-foreground tabular-nums"
      style={{ top: middle(fork.parent.row) - 5, left: percent(fork.join, length) }}
    >
      {fork.lanes.length}/{fork.lanes.length}
    </span>
  );
};

interface GraphProps extends SelectionProps {
  run: BranchRun;
  time: number;
  playing: boolean;
}
const TimeScale = ({ span }: { span: number }) => {
  const step =
    [1, 2, 5, 10, 15, 30, 60, 120, 300, 600].find((value) => value >= span / 4) ??
    Math.ceil(span / 3);
  return (
    <div className="relative h-5 text-[11px] text-muted-foreground tabular-nums">
      {[1, 2, 3, 4].map(
        (i) =>
          i * step < span && (
            <span
              className="absolute translate-x-1/2"
              key={i}
              style={{ right: percent(step * i, span) }}
            >
              −{i * step}s
            </span>
          ),
      )}
      <span className="absolute -right-3 rounded bg-muted px-1 text-[10px] font-medium text-foreground">
        现在
      </span>
    </div>
  );
};
const Cycle = ({ run, time, playing, old, ...selection }: GraphProps & { old: boolean }) => {
  const { span, length, lanes, forks } = run;
  if (old && time >= span) return null;
  const now = old ? time + length : time;
  return (
    <div aria-hidden={old || undefined} inert={old}>
      <div
        className="absolute inset-y-0 left-full"
        style={{
          width: percent(length, span),
          transform: `translateX(-${percent(now, length)})`,
        }}
      >
        <Strip run={run} active={old ? undefined : selection.active} />
        {forks.map((fork) => (
          <JoinCount key={fork.lanes[0]!.agent.id} fork={fork} now={now} length={length} />
        ))}
      </div>
      {lanes.map(
        (lane) =>
          lane.row > 0 && (
            <BranchName
              key={lane.agent.id}
              {...selection}
              lane={lane}
              now={now}
              old={old}
              playing={playing}
              span={span}
            />
          ),
      )}
    </div>
  );
};
export const BranchGraph = ({ run, time, playing, ...selection }: GraphProps) => {
  const { rows, span, lanes } = run;
  return (
    <div className="relative mx-4 mb-4 mt-2">
      <TimeScale span={span} />
      <div className="relative isolate overflow-clip" style={{ height: rows * laneHeight }}>
        <BranchName
          {...selection}
          lane={lanes[0]!}
          now={time}
          old={false}
          playing={playing}
          span={span}
        />
        {Array.from({ length: rows - 1 }, (_, i) => (
          <div
            key={i}
            className="absolute inset-x-0 h-px bg-border"
            style={{ top: (i + 1) * laneHeight }}
          />
        ))}
        <Cycle run={run} time={time} playing={playing} {...selection} old />
        <Cycle run={run} time={time} playing={playing} {...selection} old={false} />
        <div className="pointer-events-none absolute inset-y-0 left-0 w-5 bg-linear-to-r from-card" />
        <div className="pointer-events-none absolute inset-y-0 right-0 w-px bg-primary/50" />
      </div>
    </div>
  );
};
