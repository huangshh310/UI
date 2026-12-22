import { cn } from "@matt-ui/utils";
import type { BranchRun, Lane } from "./agent-branches.model.js";
import { BranchMark } from "./agent-branches.parts.js";
import { BranchStrip, laneMiddle, timePercent } from "./agent-branches.strip.js";
import type { AgentBranchesLabels } from "./agent-branches.types.js";
import { branchFocus, laneHeight } from "./agent-branches.variants.js";

interface SelectionProps {
  active: string | undefined;
  pinned: string | null;
  select: (id: string | undefined) => void;
  pin: (id: string | null) => void;
  labels: AgentBranchesLabels;
}

interface NameProps extends SelectionProps {
  lane: Lane;
  now: number;
  span: number;
  old: boolean;
  playing: boolean;
}

const namePosition = (lane: Lane, now: number, span: number) => {
  const left = lane.row ? Math.max(0, 1 + (lane.start - now) / span) : 0;
  const width = Math.min(1, 1 + (lane.join - now) / span) - left;
  return {
    top: lane.row * laneHeight + 1,
    left: `calc(${left * 100}% + 3px)`,
    maxWidth: `calc(${width * 100}% - 6px)`,
  };
};

const BranchName = ({
  lane,
  now,
  span,
  old,
  playing,
  active,
  pinned,
  select,
  pin,
  labels,
}: NameProps) => {
  if (now < lane.start || lane.join <= now - span) return null;
  const { id, name } = lane.agent;
  const done = now >= lane.end;
  const style = namePosition(lane, now, span);
  const classes = cn(
    "absolute z-(--ui-z-sticky) flex h-5 items-center gap-1.5 overflow-hidden rounded-md bg-card px-1 text-xs font-medium text-foreground",
    !old && active === id && "bg-accent",
  );
  const content = (
    <>
      <BranchMark lane={lane} busy={playing && !done} />
      <span className="hidden truncate @min-[560px]:block">{name}</span>
    </>
  );
  if (old)
    return (
      <span className={classes} style={style}>
        {content}
      </span>
    );
  return (
    <button
      type="button"
      aria-label={labels.agentButtonLabel(name, done)}
      aria-pressed={pinned === id}
      title={name}
      className={cn(branchFocus, classes)}
      style={style}
      onPointerEnter={() => select(id)}
      onPointerLeave={() => select(undefined)}
      onFocus={() => select(id)}
      onBlur={() => select(undefined)}
      onClick={() => pin(pinned === id ? null : id)}
    >
      {content}
    </button>
  );
};

interface GraphProps extends SelectionProps {
  run: BranchRun;
  time: number;
  playing: boolean;
}

const TimeScale = ({ span, nowLabel }: { span: number; nowLabel: string }) => {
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
              style={{ right: timePercent(step * i, span) }}
            >
              −{i * step}s
            </span>
          ),
      )}
      <span className="absolute -right-3 rounded bg-muted px-1 text-[10px] font-medium text-foreground">
        {nowLabel}
      </span>
    </div>
  );
};

const JoinCounts = ({
  forks,
  now,
  length,
}: {
  forks: BranchRun["forks"];
  now: number;
  length: number;
}) => (
  <>
    {forks.map(
      (fork) =>
        now >= fork.join && (
          <span
            key={fork.lanes[0]!.agent.id}
            className="absolute -translate-x-1/2 -translate-y-1/2 rounded bg-muted px-1 text-[10px] font-medium text-foreground tabular-nums"
            style={{ top: laneMiddle(fork.parent.row) - 5, left: timePercent(fork.join, length) }}
          >
            {fork.lanes.length}/{fork.lanes.length}
          </span>
        ),
    )}
  </>
);

const Cycle = ({ run, time, playing, old, ...selection }: GraphProps & { old: boolean }) => {
  const { span, length, lanes, forks } = run;
  if (old && time >= span) return null;
  const now = old ? time + length : time;
  return (
    <div aria-hidden={old || undefined} inert={old}>
      <div
        className="absolute inset-y-0 left-full"
        style={{
          width: timePercent(length, span),
          transform: `translateX(-${timePercent(now, length)})`,
        }}
      >
        <BranchStrip
          run={run}
          active={old ? undefined : selection.active}
          failedLabel={selection.labels.failed}
        />
        <JoinCounts forks={forks} now={now} length={length} />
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
    <div data-slot="branches-graph" className="relative mx-4 mb-4 mt-2">
      <TimeScale span={span} nowLabel={selection.labels.now} />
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
        <div className="pointer-events-none absolute inset-y-0 right-0 w-px bg-palette-blue/55" />
      </div>
    </div>
  );
};
