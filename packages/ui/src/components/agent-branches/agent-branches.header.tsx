"use client";

import { cn } from "@matt-ui/utils";
import { GitFork, Pause, Play } from "lucide-react";
import type { ReactNode } from "react";
import { compactTokens, type BranchRun } from "./agent-branches.model.js";
import { BranchContext } from "./agent-branches.parts.js";
import type { AgentBranchesLabels } from "./agent-branches.types.js";
import { branchFocus } from "./agent-branches.variants.js";

const clockText = (t: number) =>
  `${Math.floor(t / 60)}:${String(Math.floor(t % 60)).padStart(2, "0")}`;

const activeSubAgents = (run: BranchRun, time: number) => {
  let working = 0;
  for (const lane of run.lanes) {
    if (lane.row && time >= lane.start && time < lane.end) working++;
  }
  return working;
};

const statusLabel = (run: BranchRun, time: number, labels: AgentBranchesLabels) => {
  const working = activeSubAgents(run, time);
  if (working) return labels.subAgentsWorking(working);
  return time === run.length ? labels.completed : labels.mainAgentWorking;
};

const HeaderPlaybackControls = ({
  run,
  time,
  playing,
  toggle,
  labels,
}: {
  run: BranchRun;
  time: number;
  playing: boolean;
  toggle: () => void;
  labels: AgentBranchesLabels;
}) => {
  const Control = playing ? Pause : Play;
  return (
    <>
      <span className="hidden items-center gap-1.5 truncate text-muted-foreground @min-[560px]:flex">
        <span
          aria-hidden="true"
          className={cn(
            "size-2 rounded-full border border-solid border-palette-blue/30 border-t-palette-blue",
            playing && "motion-safe:animate-spin",
          )}
          style={{ animationDuration: "calc(3 * var(--ui-duration-slow))" }}
        />
        {statusLabel(run, time, labels)}
      </span>
      <time className="ml-auto shrink-0 rounded-md bg-muted/60 px-1.5 py-0.5 text-[11px] text-muted-foreground tabular-nums">
        {clockText(time)} / {clockText(run.length)}
      </time>
      <button
        type="button"
        aria-label={playing ? labels.pause : labels.play}
        className={cn(
          branchFocus,
          "grid size-7 shrink-0 place-items-center rounded-lg bg-muted/60 text-foreground hover:bg-accent active:scale-95",
        )}
        onClick={toggle}
      >
        <Control aria-hidden="true" className="size-3 fill-current" />
      </button>
    </>
  );
};

export interface BranchesHeaderProps {
  title: ReactNode;
  run?: BranchRun;
  time?: number;
  playing?: boolean;
  toggle?: () => void;
  labels: AgentBranchesLabels;
}

export const BranchesHeader = ({
  title,
  run,
  time = 0,
  playing = false,
  toggle,
  labels,
}: BranchesHeaderProps) => (
  <div
    data-slot="branches-header"
    className="flex h-12 items-center gap-2 border-0 border-b border-solid border-border bg-card pr-3 pl-4"
  >
    <GitFork aria-hidden="true" className="size-3.5 shrink-0 rotate-45 text-muted-foreground" />
    <span
      className="truncate text-[13px] font-semibold"
      title={typeof title === "string" ? title : undefined}
    >
      {title}
    </span>
    {run && toggle && (
      <HeaderPlaybackControls
        run={run}
        time={time}
        playing={playing}
        toggle={toggle}
        labels={labels}
      />
    )}
  </div>
);

export interface ContextGridProps {
  run: BranchRun;
  time: number;
  playing: boolean;
  limit: number;
  active: string | undefined;
  formatValue?: (tokens: number) => string;
  labels: AgentBranchesLabels;
}

export const ContextGrid = ({
  run: { lanes },
  time,
  playing,
  limit,
  active,
  formatValue,
  labels,
}: ContextGridProps) => (
  <div data-slot="branches-context" className="px-3 py-3">
    <div className="mb-1.5 flex justify-between px-1 text-[11px] text-muted-foreground">
      <span className="font-medium">{labels.contextHeading}</span>
      <span>{labels.windowLimit(formatValue ? formatValue(limit) : compactTokens(limit))}</span>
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
          formatValue={formatValue}
          labels={labels}
        />
      ))}
    </div>
  </div>
);
