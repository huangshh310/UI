"use client";

import { cn } from "@matt-ui/utils";
import { useId, useMemo, useState } from "react";
import { DataState, resolveDataStatus, useAdaptedData } from "../data-state/index.js";
import { DEFAULT_AGENT_BOARD_LABELS } from "./agent-board.labels.js";
import { summarizeBoard } from "./agent-board.model.js";
import { BoardCanvas, type BoardSummary } from "./agent-board.rows.js";
import type {
  AgentBoardBaseProps,
  AgentBoardData,
  AgentBoardLabels,
  AgentBoardProps,
  BoardSelection,
} from "./agent-board.types.js";
import { agentBoardVariants, BOARD_STYLES } from "./agent-board.variants.js";

function nativeSectionProps<TSource>(props: AgentBoardProps<TSource>) {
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
    selected: _selected,
    defaultSelected: _defaultSelected,
    onSelectedChange: _onSelectedChange,
    formatValue: _formatValue,
    labels: _labels,
    onReview: _onReview,
    className: _className,
    ...rest
  } = props;
  return rest;
}

const mergeLabels = (custom?: Partial<AgentBoardLabels>): AgentBoardLabels => ({
  ...DEFAULT_AGENT_BOARD_LABELS,
  ...custom,
  rows: { ...DEFAULT_AGENT_BOARD_LABELS.rows, ...custom?.rows },
});

const useBoardSelection = ({
  selected,
  defaultSelected = null,
  onSelectedChange,
}: Pick<AgentBoardBaseProps, "selected" | "defaultSelected" | "onSelectedChange">) => {
  const [inner, setInner] = useState<BoardSelection | null>(defaultSelected);
  const current = selected !== undefined ? selected : inner;
  const select = (next: BoardSelection | null) => {
    if (selected === undefined) setInner(next);
    onSelectedChange?.(next);
  };
  return { selected: current, select };
};

const announcementText = (summary: BoardSummary | undefined, labels: AgentBoardLabels) => {
  const latest = summary?.latest;
  if (!latest || !summary) return "";
  const agentName = summary.people.get(latest.agent)?.item.name ?? "";
  const projectName = summary.work.get(latest.project)?.item.name ?? "";
  return labels.announcement(agentName, projectName, latest.text);
};

const isBoardEmpty = (data: AgentBoardData | undefined) =>
  !data ||
  (data.agents.length === 0 && data.projects.length === 0 && (data.outputs?.length ?? 0) === 0);

const BoardHeader = ({
  title,
  headingId,
}: {
  title: AgentBoardBaseProps["title"];
  headingId: string;
}) => {
  if (!title) return null;
  return (
    <header data-slot="board-header" className="mb-3 flex items-center justify-between gap-2">
      <h2 id={headingId} className="m-0 text-sm font-semibold text-foreground">
        {title}
      </h2>
    </header>
  );
};

export function AgentBoard<TSource = AgentBoardData>(props: AgentBoardProps<TSource>) {
  const headingId = useId();
  const data = useAdaptedData(props);
  const status = resolveDataStatus(props.status, isBoardEmpty(data));
  const labels = useMemo(() => mergeLabels(props.labels), [props.labels]);
  const { selected, select } = useBoardSelection(props);
  const summary = useMemo(() => (data ? summarizeBoard(data) : undefined), [data]);

  return (
    <section
      data-slot="agent-board"
      data-status={status}
      aria-busy={status === "loading" || undefined}
      aria-labelledby={props.title ? headingId : undefined}
      aria-label={props.title ? undefined : `${labels.defaultTitle} ${headingId}`}
      className={cn(agentBoardVariants, props.className)}
      {...nativeSectionProps(props)}
    >
      <BoardHeader title={props.title} headingId={headingId} />
      <DataState
        status={status}
        error={props.error}
        onRetry={props.onRetry}
        loadingState={props.loadingState}
        emptyState={props.emptyState}
        errorState={props.errorState}
        labels={labels}
      >
        {summary && (
          <BoardCanvas
            summary={summary}
            selected={selected}
            select={select}
            formatValue={props.formatValue}
            labels={labels}
            onReview={props.onReview}
          />
        )}
      </DataState>
      <output aria-live="polite" className="sr-only">
        {status === "success" ? announcementText(summary, labels) : ""}
      </output>
      <style>{BOARD_STYLES}</style>
    </section>
  );
}
