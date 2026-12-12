// 本文件由 scripts/generate-registry.mjs 从组件源码生成，请勿手工修改。
"use client";

import { cn } from "@/lib/utils";
import { GitFork, Pause, Play } from "lucide-react";
import { memo, type ComponentProps, useEffect, useMemo, useRef, useState } from "react";

export const agentBranchesVariants =
  "@container box-border w-full min-w-0 overflow-hidden rounded-2xl border border-solid border-border bg-muted/50 font-sans text-xs text-foreground shadow-sm [&_*]:box-border";
export const branchFocus =
  "cursor-pointer border-0 p-0 font-[inherit] outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring";
export const branchTones: Record<BranchTone, string> = {
  blue: "text-[color:oklch(from_var(--ui-primary,var(--primary))_l_c_242)]",
  violet: "text-primary",
  teal: "text-[color:oklch(from_var(--ui-primary,var(--primary))_l_c_180)]",
  orange: "text-[color:oklch(from_var(--ui-primary,var(--primary))_l_c_61)]",
  pink: "text-[color:oklch(from_var(--ui-primary,var(--primary))_l_c_357)]",
  green: "text-[color:oklch(from_var(--ui-primary,var(--primary))_l_c_150)]",
};
export const branchPalette = Object.keys(branchTones) as BranchTone[];
export const laneHeight = 52;
export type BranchTone = "blue" | "violet" | "teal" | "orange" | "pink" | "green";

export interface BranchAgent {
  id: string;
  name: string;
  parent?: string;
  start?: number;
  end?: number;
  tone?: BranchTone;
  base?: number;
  summary?: number;
}

export interface BranchTask {
  id: string;
  agent: string;
  label: string;
  start: number;
  end: number;
  failed?: boolean;
  tool?: string;
  tokens?: number;
}

export interface AgentBranchesProps extends Omit<ComponentProps<"div">, "children"> {
  agents: readonly BranchAgent[];
  tasks: readonly BranchTask[];
  duration?: number;
  window?: number;
  startAt?: number;
  contextLimit?: number;
  speed?: number;
  autoPlay?: boolean;
  onTime?: (seconds: number) => void;
}
const useBranchClock = (
  length: number,
  initial: number,
  speed: number,
  autoPlay: boolean,
  onTime: ((seconds: number) => void) | undefined,
) => {
  const [time, setTime] = useState(initial);
  const [playing, setPlaying] = useState(false);
  const [visible, setVisible] = useState(true);
  const track = useRef<HTMLDivElement>(null);
  const report = useRef(onTime);
  useEffect(() => {
    report.current = onTime;
  }, [onTime]);
  useEffect(() => {
    report.current?.(time);
  }, [time]);
  useEffect(() => {
    const media = window.matchMedia?.("(prefers-reduced-motion: reduce)");
    const sync = () => setPlaying(autoPlay && !media?.matches);
    sync();
    media?.addEventListener("change", sync);
    return () => media?.removeEventListener("change", sync);
  }, [autoPlay]);
  useEffect(() => {
    if (!track.current || typeof IntersectionObserver === "undefined") return;
    const observer = new IntersectionObserver(([entry]) =>
      setVisible(Boolean(entry?.isIntersecting)),
    );
    observer.observe(track.current);
    return () => observer.disconnect();
  }, []);
  useEffect(() => {
    if (!playing || !visible) return;
    let last = performance.now();
    let frame: number;
    const tick = (stamp: number) => {
      const delta = (Math.max(0, Math.min(100, stamp - last)) * speed) / 1000;
      last = stamp;
      setTime((value) => (value >= length ? 0 : Math.min(length, value + delta)));
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [playing, visible, length, speed]);
  return { time, playing, track, toggle: () => setPlaying((value) => !value) };
};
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
const BranchGraph = ({ run, time, playing, ...selection }: GraphProps) => {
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
interface Lane {
  agent: BranchAgent;
  tasks: BranchTask[];
  children: Lane[];
  index: number;
  row: number;
  color: string;
  start: number;
  end: number;
  join: number;
}

interface Fork {
  parent: Lane;
  start: number;
  join: number;
  lanes: Lane[];
}

const createLanes = (agents: readonly BranchAgent[]) => {
  const byId = new Map<string, Lane>();
  for (const [index, agent] of agents.entries()) {
    byId.set(agent.id, {
      agent,
      index,
      row: 0,
      color: branchTones[agent.tone ?? branchPalette[index % branchPalette.length]!],
      tasks: [],
      children: [],
      start: agent.start ?? Infinity,
      end: agent.end ?? 0,
      join: 0,
    });
  }
  return byId;
};
const buildTree = (agents: readonly BranchAgent[], tasks: readonly BranchTask[]) => {
  const byId = createLanes(agents);
  for (const task of tasks) {
    const lane = byId.get(task.agent);
    if (!lane || task.end <= task.start) continue;
    lane.tasks.push(task);
    lane.start = Math.min(lane.start, task.start);
    lane.end = Math.max(lane.end, task.end);
  }
  let root: Lane | undefined;
  for (const lane of byId.values()) {
    if (lane.agent.parent == null) root ??= lane;
    else byId.get(lane.agent.parent)?.children.push(lane);
  }
  return root;
};

// 同时派出的分支在最后一个返回时汇合，提前完成的轨道保留到汇合点。
const collect = (lane: Lane, lanes: Lane[], forks: Fork[]) => {
  lanes.push(lane);
  const groups = new Map<number, Fork>();
  for (const child of lane.children) {
    collect(child, lanes, forks);
    lane.start = Math.min(lane.start, child.start);
    lane.end = Math.max(lane.end, child.end);
    let fork = groups.get(child.start);
    if (!fork) {
      fork = { parent: lane, start: child.start, join: child.end, lanes: [] };
      groups.set(child.start, fork);
      forks.push(fork);
    }
    fork.join = Math.max(fork.join, child.end);
    fork.lanes.push(child);
  }
  if (!Number.isFinite(lane.start)) lane.start = 0;
  lane.end = Math.max(lane.end, lane.start);
};

const assignRows = (forks: Fork[]) => {
  const freeAt: number[] = [Infinity];
  for (const fork of forks) {
    for (const child of fork.lanes) {
      let row = fork.parent.row + 1;
      while (row < freeAt.length && freeAt[row]! > fork.start) row++;
      freeAt[row] = fork.join;
      child.row = row;
      child.join = fork.join;
    }
  }
  return freeAt.length;
};

const arrangeBranches = ({
  agents,
  tasks,
  duration,
  window: width,
}: Pick<AgentBranchesProps, "agents" | "tasks" | "duration" | "window">) => {
  const root = buildTree(agents, tasks);
  const lanes: Lane[] = [];
  const forks: Fork[] = [];
  if (root) {
    root.start = 0;
    collect(root, lanes, forks);
  }
  const length = Math.max(duration ?? 0, root?.end ?? 0) || 1;
  if (root) root.end = root.join = length;
  forks.sort((a, b) => a.start - b.start || lanes.indexOf(a.parent) - lanes.indexOf(b.parent));
  const rows = assignRows(forks);
  const first = forks[0];
  const span = width && width > 0 ? Math.min(length, width) : length * 0.75;
  return {
    lanes,
    forks,
    rows,
    length,
    span,
    initial: first ? (first.start + first.join) / 2 : length / 2,
  };
};
type BranchRun = ReturnType<typeof arrangeBranches>;

const usageAt = (lane: Lane, now: number) => {
  let total = lane.agent.base ?? 0;
  for (const task of lane.tasks) {
    if (now > task.start)
      total += (task.tokens ?? 0) * Math.min(1, (now - task.start) / (task.end - task.start));
  }
  for (const child of lane.children) if (now >= child.end) total += child.agent.summary ?? 0;
  return Math.round(total);
};

const compactTokens = (n: number) => {
  if (n < 1000) return String(n);
  if (n < 999500) return `${Math.round(n / 1000)}k`;
  return `${Math.round(n / 100000) / 10}M`;
};
const patterns = [47, 495, 438, 381, 367, 493];
const dots = Array.from({ length: 9 }, (_, i) => 1 << i);
const BranchMark = memo(function BranchMark({ lane, busy }: { lane: Lane; busy: boolean }) {
  const mask = patterns[lane.index % patterns.length]!;
  return (
    <span aria-hidden="true" className={cn("grid size-3 shrink-0 grid-cols-3 gap-px", lane.color)}>
      {dots.map((bit, i) => (
        <span
          key={bit}
          className={cn(
            "rounded-xs bg-current",
            !(mask & bit) && "opacity-15",
            busy && "motion-safe:animate-pulse",
          )}
          style={
            busy
              ? {
                  animationDelay: `calc(${i} * var(--ui-duration-instant))`,
                  animationDuration: "calc(4 * var(--ui-duration-slow))",
                }
              : undefined
          }
        />
      ))}
    </span>
  );
});

interface ContextProps {
  lane: Lane;
  now: number;
  limit: number;
  active: boolean;
  playing: boolean;
}
const Meter = ({
  lane,
  limit,
  used,
  started,
}: {
  lane: Lane;
  limit: number;
  used: number;
  started: boolean;
}) => {
  const over = used > limit;
  const value = started
    ? `${used.toLocaleString("en-US")} / ${limit.toLocaleString("en-US")} token${over ? "，超出上限" : ""}`
    : "未开始";
  return (
    <span title={value} className="h-[5px] overflow-hidden rounded-full bg-foreground/10">
      <meter
        className="sr-only"
        aria-label={lane.agent.name}
        value={Math.min(limit, used)}
        max={limit}
        aria-valuetext={value}
      />
      <span
        className={cn(
          "block h-full rounded-full bg-current",
          over ? "text-destructive" : lane.color,
        )}
        style={{ width: `${Math.min(100, (used / limit) * 100)}%` }}
      />
    </span>
  );
};
const BranchContext = ({ lane, now, limit, active, playing }: ContextProps) => {
  const started = now >= lane.start;
  const used = started ? usageAt(lane, now) : 0;
  const over = used > limit;
  return (
    <div
      className={cn(
        "grid min-w-0 grid-cols-[minmax(0,35%)_1fr_2.5rem] items-center gap-2 rounded-md px-1 py-0.5 text-[11px]",
        active ? "bg-accent text-foreground" : "text-muted-foreground",
      )}
    >
      <span className="flex min-w-0 items-center gap-2">
        <BranchMark lane={lane} busy={playing && started && now < lane.end} />
        <span className="truncate" title={lane.agent.name}>
          {lane.agent.name}
        </span>
      </span>
      <Meter lane={lane} started={started} used={used} limit={limit} />
      <span
        aria-hidden="true"
        className={cn(
          "text-right tabular-nums",
          over ? "font-semibold text-destructive" : started && "text-foreground",
        )}
      >
        {started ? compactTokens(used) : "–"}
        {over && "!"}
      </span>
    </div>
  );
};
const clockText = (t: number) =>
  `${Math.floor(t / 60)}:${String(Math.floor(t % 60)).padStart(2, "0")}`;

const announcement = ({ forks, length }: BranchRun, time: number) => {
  if (time >= length) return "本次运行已完成";
  let count = 0;
  for (const fork of forks) if (time >= fork.join) count++;
  return count ? `已完成第 ${count} 次汇合` : "";
};

interface PlayerProps extends Pick<
  AgentBranchesProps,
  "title" | "speed" | "contextLimit" | "autoPlay" | "onTime"
> {
  run: BranchRun;
  initial: number;
}
interface PlaybackProps {
  run: BranchRun;
  time: number;
  playing: boolean;
}
const PlaybackHeader = ({
  title,
  run: { lanes, length },
  time,
  playing,
  toggle,
}: PlaybackProps & { title: string | undefined; toggle: () => void }) => {
  let working = 0;
  for (const lane of lanes) if (lane.row && time >= lane.start && time < lane.end) working++;
  const Control = playing ? Pause : Play;
  return (
    <div className="flex h-12 items-center gap-2 border-0 border-b border-solid border-border pr-3 pl-4">
      <GitFork aria-hidden="true" className="size-3.5 shrink-0 rotate-45 text-muted-foreground" />
      <span className="truncate text-[13px] font-semibold" title={title}>
        {title}
      </span>
      <span className="hidden items-center gap-1.5 truncate text-muted-foreground @min-[560px]:flex">
        <span
          aria-hidden="true"
          className={cn(
            "size-2 rounded-full border border-solid border-primary/30 border-t-primary",
            playing && "motion-safe:animate-spin",
          )}
          style={{ animationDuration: "calc(3 * var(--ui-duration-slow))" }}
        />
        {working ? `${working} 个子智能体工作中` : time === length ? "已完成" : "主智能体工作中"}
      </span>
      <time className="ml-auto shrink-0 rounded-md bg-muted/60 px-1.5 py-0.5 text-[11px] text-muted-foreground tabular-nums">
        {clockText(time)} / {clockText(length)}
      </time>
      <button
        type="button"
        aria-label={playing ? "暂停" : "播放"}
        className={cn(
          branchFocus,
          "grid size-7 shrink-0 place-items-center rounded-lg bg-muted/60 text-foreground hover:bg-accent active:scale-95",
        )}
        onClick={toggle}
      >
        <Control aria-hidden="true" className="size-3 fill-current" />
      </button>
    </div>
  );
};
const ContextGrid = ({
  run: { lanes },
  time,
  playing,
  limit,
  active,
}: PlaybackProps & { limit: number; active: string | undefined }) => (
  <div className="px-3 py-3">
    <div className="mb-1.5 flex justify-between px-1 text-[11px] text-muted-foreground">
      <span className="font-medium">上下文</span>
      <span>每个窗口 {compactTokens(limit)}</span>
    </div>
    <div className="grid grid-cols-1 gap-x-4 gap-y-0.5 @min-[560px]:grid-cols-2">
      {lanes.map((lane) => (
        <BranchContext
          key={lane.agent.id}
          lane={lane}
          active={lane.agent.id === active}
          now={time}
          limit={limit}
          playing={playing}
        />
      ))}
    </div>
  </div>
);
const BranchPlayer = ({
  run,
  initial,
  title,
  speed = 4,
  contextLimit = 200000,
  autoPlay = true,
  onTime,
}: PlayerProps) => {
  const { length } = run;
  const { time, track, playing, toggle } = useBranchClock(
    length,
    initial,
    speed > 0 ? speed : 4,
    autoPlay,
    onTime,
  );
  const [highlight, select] = useState<string>();
  const [pinned, pin] = useState<string>();
  const active = highlight ?? pinned;
  const limit = Math.max(1, contextLimit);
  const playback = { run, time, playing };
  return (
    <>
      <div ref={track} className="overflow-hidden rounded-b-2xl bg-card shadow-sm">
        <PlaybackHeader {...playback} title={title} toggle={toggle} />
        <BranchGraph
          run={run}
          time={time}
          playing={playing}
          active={active}
          pinned={pinned}
          select={select}
          pin={pin}
        />
      </div>
      <ContextGrid {...playback} limit={limit} active={active} />
      <output aria-live="polite" className="sr-only">
        {announcement(run, time)}
      </output>
    </>
  );
};

export const AgentBranches = ({
  agents,
  tasks,
  duration,
  window: width,
  startAt,
  title = "智能体分支",
  className,
  contextLimit,
  speed,
  autoPlay,
  onTime,
  ...props
}: AgentBranchesProps) => {
  const run = useMemo(
    () => arrangeBranches({ agents, tasks, duration, window: width }),
    [agents, tasks, duration, width],
  );
  const initial = Math.min(run.length, Math.max(0, startAt ?? run.initial));
  return (
    <div data-slot="agent-branches" className={cn(agentBranchesVariants, className)} {...props}>
      {run.lanes.length ? (
        <BranchPlayer
          key={`${initial}:${run.length}`}
          run={run}
          initial={initial}
          title={title}
          contextLimit={contextLimit}
          speed={speed}
          autoPlay={autoPlay}
          onTime={onTime}
        />
      ) : (
        <p className="m-0 p-5 text-muted-foreground">暂无运行记录</p>
      )}
    </div>
  );
};
