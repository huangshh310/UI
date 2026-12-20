"use client";

import { cn } from "@matt-ui/utils";
import { GitMerge } from "lucide-react";
import { useMemo, useState, type ReactNode } from "react";
import {
  DataState,
  resolveDataStatus,
  useAdaptedData,
  type DataStatus,
} from "../data-state/index.js";
import { DEFAULT_AGENT_CHECKPOINTS_LABELS } from "./agent-checkpoints.labels.js";
import { HistoryList } from "./agent-checkpoints.list.js";
import { checkpointHistory, type CheckpointHistory } from "./agent-checkpoints.model.js";
import type {
  AgentCheckpointsBaseProps,
  AgentCheckpointsLabels,
  AgentCheckpointsProps,
  Checkpoint,
} from "./agent-checkpoints.types.js";
import { agentCheckpointsVariants, checkpointMotion } from "./agent-checkpoints.variants.js";

const elapsed = (ms: number) =>
  `${Math.floor(ms / 60000)}:${String(Math.floor(ms / 1000) % 60).padStart(2, "0")}`;

const defaultAmountFormat = new Intl.NumberFormat(undefined, {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});
const defaultFormatValue = (amount: number) => defaultAmountFormat.format(amount);

const NO_POINTS: readonly Checkpoint[] = [];

function nativeDivProps<TSource>(props: AgentCheckpointsProps<TSource>) {
  const {
    data: _data,
    adapter: _adapter,
    status: _status,
    error: _error,
    onRetry: _onRetry,
    loadingState: _loadingState,
    emptyState: _emptyState,
    errorState: _errorState,
    head: _head,
    defaultHead: _defaultHead,
    onHeadChange: _onHeadChange,
    title: _title,
    task: _task,
    onRewind: _onRewind,
    formatDate: _formatDate,
    formatValue: _formatValue,
    labels: _labels,
    className: _className,
    ...rest
  } = props;
  return rest;
}

const mergeLabels = (custom?: Partial<AgentCheckpointsLabels>): AgentCheckpointsLabels => ({
  ...DEFAULT_AGENT_CHECKPOINTS_LABELS,
  ...custom,
  statuses: { ...DEFAULT_AGENT_CHECKPOINTS_LABELS.statuses, ...custom?.statuses },
});

const useHeadState = ({
  head,
  defaultHead,
  onHeadChange,
}: Pick<AgentCheckpointsBaseProps, "head" | "defaultHead" | "onHeadChange">) => {
  const [innerHead, setInnerHead] = useState<string | undefined>(defaultHead);
  const currentHead = head !== undefined ? head : innerHead;
  const selectHead = (next: string) => {
    if (head === undefined) setInnerHead(next);
    onHeadChange?.(next);
  };
  return { currentHead, selectHead };
};

interface HeaderProps {
  title: ReactNode;
  task: ReactNode;
  status: DataStatus;
  count: number;
  attempts: number;
  cost: number | undefined;
  formatValue: (amount: number) => string;
  labels: AgentCheckpointsLabels;
}

const CheckpointsHeader = ({
  title,
  task,
  status,
  count,
  attempts,
  cost,
  formatValue,
  labels,
}: HeaderProps) => (
  <div
    data-slot="checkpoints-header"
    className="flex min-h-[38px] items-center gap-1 px-2 pt-1 @min-[300px]:gap-2 @min-[300px]:px-4"
  >
    <GitMerge
      aria-hidden="true"
      className="hidden size-3.5 shrink-0 rotate-180 text-muted-foreground @min-[300px]:block"
    />
    <span
      className="min-w-0 truncate font-semibold"
      title={typeof title === "string" ? title : undefined}
    >
      {title}
    </span>
    {task && (
      <span
        className="hidden min-w-0 truncate text-muted-foreground @min-[380px]:inline"
        title={typeof task === "string" ? task : undefined}
      >
        {task}
      </span>
    )}
    {status === "success" && (
      <output
        aria-live="polite"
        className="ml-auto text-right text-[11px] leading-4 text-muted-foreground tabular-nums @min-[340px]:shrink-0 @min-[420px]:text-xs"
      >
        {labels.checkpointCount(count)}
        {attempts > 1 && ` · ${labels.attemptCount(attempts)}`}
        {cost !== undefined && ` · ${formatValue(cost)}`}
      </output>
    )}
  </div>
);

interface CheckpointsBodyProps {
  props: AgentCheckpointsBaseProps;
  status: DataStatus;
  history: CheckpointHistory;
  listLabel: string;
  selectHead: (head: string) => void;
  labels: AgentCheckpointsLabels;
}

const CheckpointsBody = ({
  props,
  status,
  history,
  listLabel,
  selectHead,
  labels,
}: CheckpointsBodyProps) => {
  const hasRewind = Boolean(props.onRewind);
  const hasHeadSelect = Boolean(props.onHeadChange) || props.defaultHead !== undefined;
  const handleSelect = (point: Checkpoint) => {
    if (hasHeadSelect) selectHead(point.id);
    props.onRewind?.(point);
  };
  return (
    <DataState
      status={status}
      error={props.error}
      onRetry={props.onRetry}
      loadingState={props.loadingState}
      emptyState={props.emptyState}
      errorState={props.errorState}
      labels={labels}
    >
      <HistoryList
        history={history}
        listLabel={listLabel}
        hasRewind={hasRewind}
        hasHeadSelect={hasHeadSelect}
        onSelect={handleSelect}
        formatDate={props.formatDate ?? elapsed}
        labels={labels}
      />
    </DataState>
  );
};

export function AgentCheckpoints<TSource = readonly Checkpoint[]>(
  props: AgentCheckpointsProps<TSource>,
) {
  const checkpoints = useAdaptedData(props) ?? NO_POINTS;
  const labels = useMemo(() => mergeLabels(props.labels), [props.labels]);
  const { currentHead, selectHead } = useHeadState(props);
  const history = useMemo(
    () => checkpointHistory(checkpoints, currentHead),
    [checkpoints, currentHead],
  );
  const status = resolveDataStatus(props.status, checkpoints.length === 0);
  const title = props.title ?? labels.defaultTitle;
  const listLabel = typeof title === "string" ? title : labels.defaultTitle;

  return (
    <div
      data-slot="agent-checkpoints"
      data-status={status}
      aria-busy={status === "loading" || undefined}
      className={cn(agentCheckpointsVariants, props.className)}
      {...nativeDivProps(props)}
    >
      <CheckpointsHeader
        title={title}
        task={props.task}
        status={status}
        count={checkpoints.length}
        attempts={history.attempts}
        cost={history.cost}
        formatValue={props.formatValue ?? defaultFormatValue}
        labels={labels}
      />
      <CheckpointsBody
        props={props}
        status={status}
        history={history}
        listLabel={listLabel}
        selectHead={selectHead}
        labels={labels}
      />
      <style>{checkpointMotion}</style>
    </div>
  );
}
