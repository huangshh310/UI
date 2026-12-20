"use client";

import { DataState, resolveDataStatus, useAdaptedData } from "@matt-ui/ui/data-state";
import { cn } from "@matt-ui/utils";
import { useId, useMemo, useRef, useState, type RefObject } from "react";
import { OverlapPixelMark } from "./agent-overlap-map.art.js";
import { OverlapCurves } from "./agent-overlap-map.curves.js";
import { OverlapDetail } from "./agent-overlap-map.detail.js";
import {
  buildOverlapModel,
  DEFAULT_AGENT_OVERLAP_MAP_LABELS,
  type OverlapAgentNode,
  type OverlapModel,
} from "./agent-overlap-map.model.js";
import {
  AgentChip,
  ConflictBadge,
  OverlapFooter,
  OverlapHeader,
} from "./agent-overlap-map.nodes.js";
import { computeFocus, useNarrowContainer, useOverlapState } from "./agent-overlap-map.state.js";
import type {
  AgentOverlapMapBaseProps,
  AgentOverlapMapData,
  AgentOverlapMapLabels,
  AgentOverlapMapProps,
  OverlapConflict,
  OverlapHarness,
  OverlapPerson,
} from "./agent-overlap-map.types.js";
import { overlapStyles } from "./agent-overlap-map.variants.js";

const EMPTY_PEOPLE: readonly OverlapPerson[] = [];
const EMPTY_CONFLICTS: readonly OverlapConflict[] = [];

function nativeSectionProps<TSource>(props: AgentOverlapMapProps<TSource>) {
  const {
    data: _data,
    adapter: _adapter,
    status: _status,
    error: _error,
    onRetry: _onRetry,
    loadingState: _loadingState,
    emptyState: _emptyState,
    errorState: _errorState,
    selectedConflictId: _sc,
    defaultSelectedConflictId: _dsc,
    selectedPersonId: _sp,
    defaultSelectedPersonId: _dsp,
    highlightedConflictId: _hc,
    defaultHighlightedConflictId: _dhc,
    onSelectConflict: _osc,
    onSelectPerson: _osp,
    onHighlightConflict: _ohc,
    height: _height,
    title: _title,
    formatValue: _fv,
    labels: _labels,
    className: _className,
    ...rest
  } = props;
  return rest;
}

interface BoardProps {
  model: OverlapModel;
  harnesses?: Readonly<Record<string, OverlapHarness>>;
  narrow: boolean;
  height?: number;
  labels: AgentOverlapMapLabels;
  state: ReturnType<typeof useOverlapState>;
  rootRef: RefObject<HTMLElement | null>;
}

function AgentColumn({
  list,
  narrow,
  activeAgents,
  board,
}: {
  list: readonly OverlapAgentNode[];
  narrow: boolean;
  activeAgents: Set<string> | null;
  board: BoardProps;
}) {
  return (
    <div className="flex min-w-0 flex-col justify-center gap-2.5">
      {list.map((agent) => (
        <AgentChip
          key={agent.key}
          agent={agent}
          harnesses={board.harnesses}
          narrow={narrow}
          selected={board.state.selectedAgentKey === agent.key}
          dimmed={activeAgents !== null && !activeAgents.has(agent.key)}
          labels={board.labels}
          onClick={(el) => board.state.toggleAgent(agent, el, board.rootRef.current)}
          onHover={board.state.setHoverAgent}
        />
      ))}
    </div>
  );
}

function ConflictColumn({
  activeConflicts,
  board,
}: {
  activeConflicts: Set<string> | null;
  board: BoardProps;
}) {
  const { model, narrow, state, rootRef, labels } = board;
  return (
    <div
      className={cn("flex flex-col justify-center gap-2.5", narrow ? "items-end" : "items-center")}
    >
      {model.conflicts.map((conflict) => (
        <ConflictBadge
          key={conflict.id}
          conflict={conflict}
          selected={state.selectedConflictId === conflict.id}
          highlighted={state.highlightedConflictId === conflict.id}
          dimmed={activeConflicts !== null && !activeConflicts.has(conflict.id)}
          labels={labels}
          onClick={(el) => state.toggleConflict(conflict.id, el, rootRef.current)}
          onHighlight={state.setHighlight}
        />
      ))}
    </div>
  );
}

function OverlapBoard(board: BoardProps) {
  const { model, narrow, height, state } = board;
  const [stageEl, setStageEl] = useState<HTMLDivElement | null>(null);
  const focusConflict = state.selectedConflictId ?? state.highlightedConflictId;
  const focusAgent = focusConflict ? null : (state.selectedAgentKey ?? state.hoverAgent);
  const { activeConflicts, activeAgents } = computeFocus(model, focusConflict, focusAgent);
  return (
    <div
      ref={setStageEl}
      data-slot="agent-overlap-map-board"
      style={height ? { minHeight: height } : undefined}
      className={cn(
        "relative grid items-center py-2",
        narrow
          ? "grid-cols-[minmax(0,1fr)_auto] gap-x-8"
          : "grid-cols-[minmax(0,180px)_1fr_minmax(0,180px)] gap-x-6",
      )}
    >
      <OverlapCurves
        stageEl={stageEl}
        model={model}
        narrow={narrow}
        activeConflictIds={activeConflicts}
      />
      <AgentColumn
        list={narrow ? model.allAgents : model.left}
        narrow={narrow}
        activeAgents={activeAgents}
        board={board}
      />
      <ConflictColumn activeConflicts={activeConflicts} board={board} />
      {!narrow ? (
        <AgentColumn list={model.right} narrow={false} activeAgents={activeAgents} board={board} />
      ) : null}
    </div>
  );
}

interface OverlapBodyProps {
  model: OverlapModel;
  harnesses?: Readonly<Record<string, OverlapHarness>>;
  baseProps: AgentOverlapMapBaseProps;
  labels: AgentOverlapMapLabels;
  rootRef: RefObject<HTMLElement | null>;
}

function OverlapBody({ model, harnesses, baseProps, labels, rootRef }: OverlapBodyProps) {
  const narrow = useNarrowContainer(rootRef);
  const state = useOverlapState(baseProps, model, narrow);
  const openConflict = model.conflicts.find((c) => c.id === state.selectedConflictId) ?? null;
  const openAgent = state.selectedAgentKey
    ? (model.agents.get(state.selectedAgentKey) ?? null)
    : null;

  if (model.conflicts.length === 0) {
    return (
      <div className="flex items-center gap-2 py-8 text-xs text-muted-foreground">
        <OverlapPixelMark seed="sync" muted />
        <span>{labels.noConflicts}</span>
      </div>
    );
  }
  const board: BoardProps = {
    model,
    harnesses,
    narrow,
    height: baseProps.height,
    labels,
    state,
    rootRef,
  };
  return (
    <>
      <OverlapBoard {...board} />
      <OverlapFooter model={model} labels={labels} />
      <OverlapDetail
        conflict={openConflict}
        agent={openAgent}
        model={model}
        harnesses={harnesses}
        labels={labels}
        anchor={state.anchor}
        triggerRef={state.triggerRef}
        onClose={state.closeAll}
      />
    </>
  );
}

function OverlapDataRegion({
  status,
  data,
  model,
  props,
  labels,
  rootRef,
}: {
  status: ReturnType<typeof resolveDataStatus>;
  data: AgentOverlapMapData | undefined;
  model: OverlapModel;
  props: AgentOverlapMapBaseProps;
  labels: AgentOverlapMapLabels;
  rootRef: RefObject<HTMLElement | null>;
}) {
  return (
    <DataState
      status={status}
      error={props.error}
      onRetry={props.onRetry}
      loadingState={props.loadingState}
      emptyState={props.emptyState}
      errorState={props.errorState}
      labels={labels}
      skeletonRows={4}
    >
      {data ? (
        <OverlapBody
          model={model}
          harnesses={data.harnesses}
          baseProps={props}
          labels={labels}
          rootRef={rootRef}
        />
      ) : null}
    </DataState>
  );
}

export function AgentOverlapMap<TSource = AgentOverlapMapData>(
  props: AgentOverlapMapProps<TSource>,
) {
  const data = useAdaptedData(props);
  const isEmpty = !data || (data.people.length === 0 && data.conflicts.length === 0);
  const status = resolveDataStatus(props.status, isEmpty);
  const labels = useMemo(
    () => ({ ...DEFAULT_AGENT_OVERLAP_MAP_LABELS, ...props.labels }),
    [props.labels],
  );
  const people = data?.people ?? EMPTY_PEOPLE;
  const conflicts = data?.conflicts ?? EMPTY_CONFLICTS;
  const model = useMemo(() => buildOverlapModel(people, conflicts), [people, conflicts]);
  const rootRef = useRef<HTMLElement>(null);
  const titleId = useId();

  return (
    <article
      ref={rootRef}
      data-slot="agent-overlap-map"
      data-status={status}
      aria-labelledby={titleId}
      aria-busy={status === "loading" || undefined}
      className={cn(overlapStyles.shell, props.className)}
      {...nativeSectionProps(props)}
    >
      <OverlapHeader
        titleId={titleId}
        title={props.title ?? labels.defaultTitle}
        count={model.conflicts.length}
        showMeta={status === "success"}
        labels={labels}
        formatValue={props.formatValue}
      />
      <OverlapDataRegion
        status={status}
        data={data}
        model={model}
        props={props}
        labels={labels}
        rootRef={rootRef}
      />
    </article>
  );
}
