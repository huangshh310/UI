"use client";

import { cn } from "@matt-ui/utils";
import { useMemo, useState, type ReactNode } from "react";
import {
  DataState,
  resolveDataStatus,
  useAdaptedData,
  type DataStatus,
} from "../data-state/index.js";
import { useBranchClock } from "./agent-branches.clock.js";
import { BranchGraph } from "./agent-branches.graph.js";
import { BranchesHeader, ContextGrid } from "./agent-branches.header.js";
import { DEFAULT_AGENT_BRANCHES_LABELS } from "./agent-branches.labels.js";
import { arrangeBranches, type BranchRun } from "./agent-branches.model.js";
import type {
  AgentBranchesBaseProps,
  AgentBranchesData,
  AgentBranchesLabels,
  AgentBranchesProps,
} from "./agent-branches.types.js";
import { agentBranchesVariants } from "./agent-branches.variants.js";

const announcement = ({ forks, length }: BranchRun, time: number, labels: AgentBranchesLabels) => {
  if (time >= length) return labels.runCompleted;
  let count = 0;
  for (const fork of forks) if (time >= fork.join) count++;
  return count ? labels.joinCompleted(count) : "";
};

function nativeDivProps<TSource>(props: AgentBranchesProps<TSource>) {
  const {
    data: _data,
    adapter: _adapter,
    status: _status,
    error: _error,
    onRetry: _onRetry,
    loadingState: _loadingState,
    emptyState: _emptyState,
    errorState: _errorState,
    title: _title,
    window: _window,
    time: _time,
    defaultTime: _defaultTime,
    onTimeChange: _onTimeChange,
    playing: _playing,
    defaultPlaying: _defaultPlaying,
    onPlayingChange: _onPlayingChange,
    selectedAgentId: _selectedAgentId,
    defaultSelectedAgentId: _defaultSelectedAgentId,
    onSelectedAgentChange: _onSelectedAgentChange,
    contextLimit: _contextLimit,
    speed: _speed,
    formatValue: _formatValue,
    labels: _labels,
    className: _className,
    ...rest
  } = props;
  return rest;
}

const usePinnedAgent = ({
  selectedAgentId,
  defaultSelectedAgentId = null,
  onSelectedAgentChange,
}: Pick<
  AgentBranchesBaseProps,
  "selectedAgentId" | "defaultSelectedAgentId" | "onSelectedAgentChange"
>) => {
  const [inner, setInner] = useState<string | null>(defaultSelectedAgentId);
  const pinned = selectedAgentId !== undefined ? selectedAgentId : inner;
  const pin = (next: string | null) => {
    if (selectedAgentId === undefined) setInner(next);
    onSelectedAgentChange?.(next);
  };
  return { pinned, pin };
};

interface PlayerProps {
  run: BranchRun;
  initial: number;
  title: ReactNode;
  props: AgentBranchesBaseProps;
  labels: AgentBranchesLabels;
}

const usePlayerState = (run: BranchRun, initial: number, props: AgentBranchesBaseProps) => {
  const speed = props.speed && props.speed > 0 ? props.speed : 4;
  const clock = useBranchClock({
    length: run.length,
    initial,
    speed,
    time: props.time,
    onTimeChange: props.onTimeChange,
    playing: props.playing,
    defaultPlaying: props.defaultPlaying ?? true,
    onPlayingChange: props.onPlayingChange,
  });
  const [highlight, select] = useState<string>();
  const { pinned, pin } = usePinnedAgent(props);
  return { ...clock, active: highlight ?? pinned ?? undefined, pinned, select, pin };
};

const BranchPlayer = ({ run, initial, title, props, labels }: PlayerProps) => {
  const { time, track, playing, toggle, active, pinned, select, pin } = usePlayerState(
    run,
    initial,
    props,
  );
  const limit = Math.max(1, props.contextLimit ?? 200000);
  return (
    <>
      <div ref={track} className="overflow-hidden rounded-b-2xl bg-card shadow-sm">
        <BranchesHeader
          title={title}
          run={run}
          time={time}
          playing={playing}
          toggle={toggle}
          labels={labels}
        />
        <BranchGraph
          run={run}
          time={time}
          playing={playing}
          active={active}
          pinned={pinned}
          select={select}
          pin={pin}
          labels={labels}
        />
      </div>
      <ContextGrid
        run={run}
        time={time}
        playing={playing}
        limit={limit}
        active={active}
        formatValue={props.formatValue}
        labels={labels}
      />
      <output aria-live="polite" className="sr-only">
        {announcement(run, time, labels)}
      </output>
    </>
  );
};

const BranchesFallback = ({
  title,
  status,
  props,
  labels,
}: {
  title: ReactNode;
  status: DataStatus;
  props: AgentBranchesBaseProps;
  labels: AgentBranchesLabels;
}) => (
  <>
    <BranchesHeader title={title} labels={labels} />
    <DataState
      status={status}
      error={props.error}
      onRetry={props.onRetry}
      loadingState={props.loadingState}
      emptyState={props.emptyState}
      errorState={props.errorState}
      labels={labels}
      className="bg-card"
    />
  </>
);

export function AgentBranches<TSource = AgentBranchesData>(props: AgentBranchesProps<TSource>) {
  const data = useAdaptedData(props);
  const labels = useMemo(
    () => ({ ...DEFAULT_AGENT_BRANCHES_LABELS, ...props.labels }),
    [props.labels],
  );
  const title = props.title ?? labels.defaultTitle;
  const run = useMemo(
    () => (data ? arrangeBranches({ ...data, window: props.window }) : undefined),
    [data, props.window],
  );
  const status = resolveDataStatus(props.status, !run || run.lanes.length === 0);
  const initial = run ? Math.min(run.length, Math.max(0, props.defaultTime ?? run.initial)) : 0;

  return (
    <div
      data-slot="agent-branches"
      data-status={status}
      aria-busy={status === "loading" || undefined}
      className={cn(agentBranchesVariants, props.className)}
      {...nativeDivProps(props)}
    >
      {status === "success" && run ? (
        <BranchPlayer
          key={`${initial}:${run.length}`}
          run={run}
          initial={initial}
          title={title}
          props={props}
          labels={labels}
        />
      ) : (
        <BranchesFallback title={title} status={status} props={props} labels={labels} />
      )}
    </div>
  );
}
