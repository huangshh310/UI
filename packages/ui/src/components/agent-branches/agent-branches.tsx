"use client";

import { cn } from "@matt-ui/utils";
import { GitFork, Pause, Play } from "lucide-react";
import { useMemo, useState } from "react";
import { useBranchClock } from "./agent-branches.clock.js";
import { BranchGraph } from "./agent-branches.graph.js";
import { arrangeBranches, compactTokens, type BranchRun } from "./agent-branches.model.js";
import { BranchContext } from "./agent-branches.parts.js";
import type { AgentBranchesProps } from "./agent-branches.types.js";
import { agentBranchesVariants, branchFocus } from "./agent-branches.variants.js";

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
