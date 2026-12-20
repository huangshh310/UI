"use client";

import {
  DataState,
  resolveDataStatus,
  useAdaptedData,
  type DataStatus,
} from "@matt-ui/ui/data-state";
import { cn } from "@matt-ui/utils";
import { useId, useMemo, useRef, type RefObject } from "react";
import { LoopArtifacts } from "./agent-loop.artifacts.js";
import { LoopDetail } from "./agent-loop.detail.js";
import { LoopHeader } from "./agent-loop.header.js";
import { LoopArcs } from "./agent-loop.loops.js";
import {
  DEFAULT_AGENT_LOOP_LABELS,
  loopCount,
  loopId,
  loopIteration,
  loopSummary,
  loopTime,
  loopTokens,
  validLoops,
} from "./agent-loop.model.js";
import { useLoopSelection, useStacked, type Opened } from "./agent-loop.selection.js";
import { LoopSteps } from "./agent-loop.steps.js";
import type {
  AgentLoopBaseProps,
  AgentLoopData,
  AgentLoopLabels,
  AgentLoopProps,
  LoopBack,
  LoopStep,
} from "./agent-loop.types.js";
import { loopStates } from "./agent-loop.variants.js";

function nativeSectionProps<TSource>(props: AgentLoopProps<TSource>) {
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
    subtitle: _subtitle,
    logo: _logo,
    selected: _selected,
    defaultSelected: _defaultSelected,
    onSelectedChange: _onSelectedChange,
    onSelect: _onSelect,
    children: _children,
    formatTime: _formatTime,
    formatValue: _formatValue,
    labels: _labels,
    className: _className,
    ...rest
  } = props;
  return rest;
}

const EMPTY_STEPS: LoopStep[] = [];
const EMPTY_LOOPS: LoopBack[] = [];

function useLoopState(data: AgentLoopData | undefined) {
  const steps = data?.steps ?? EMPTY_STEPS;
  const loops = data?.loops ?? EMPTY_LOOPS;
  const valid = useMemo(() => validLoops(steps, loops), [steps, loops]);
  const runs = useMemo(() => {
    const map = new Map(steps.map((step) => [step.id, 1]));
    for (const loop of valid) map.set(loop.to, (map.get(loop.to) ?? 1) + loopCount(loop));
    return map;
  }, [steps, valid]);
  return { valid, runs, ...loopSummary(steps) };
}

function resolveSelectedId(opened: Opened | null): string | undefined {
  if (!opened) return undefined;
  if ("step" in opened.selection) return opened.selection.step.id;
  if ("loop" in opened.selection) return loopId(opened.selection.loop);
  return opened.selection.artifact.id;
}

function formatTotalTokens(tokens: number, formatValue?: (value: number) => string): string {
  if (tokens <= 0) return "";
  return formatValue ? formatValue(tokens) : loopTokens(tokens);
}

interface BoardProps {
  steps: LoopStep[];
  runs: Map<string, number>;
  loops: LoopBack[];
  stacked: boolean;
  activeLoop?: string;
  active?: string;
  labels: AgentLoopLabels;
  formatTime: (ms: number) => string;
  formatValue?: (value: number) => string;
  open: ReturnType<typeof useLoopSelection>["open"];
}

function LoopBoard(props: BoardProps) {
  const board = useRef<HTMLDivElement>(null);
  return (
    <div
      ref={board}
      data-slot="agent-loop-board"
      className={cn("flex", props.stacked ? "items-stretch gap-2" : "flex-col")}
    >
      <LoopSteps
        steps={props.steps}
        runs={props.runs}
        stacked={props.stacked}
        selectedId={props.active}
        labels={props.labels}
        formatTime={props.formatTime}
        formatValue={props.formatValue}
        onOpen={(step, element) => props.open({ step }, element)}
      />
      <LoopArcs
        steps={props.steps}
        loops={props.loops}
        board={board}
        stacked={props.stacked}
        activeLoop={props.activeLoop}
        selectedId={props.active}
        labels={props.labels}
        onOpen={(loop, element) => props.open({ loop }, element)}
      />
    </div>
  );
}

interface ContentProps {
  data: AgentLoopData;
  props: AgentLoopBaseProps;
  root: RefObject<HTMLElement | null>;
  labels: AgentLoopLabels;
  valid: LoopBack[];
  runs: Map<string, number>;
}

function LoopBodyContent({ data, props, root, labels, valid, runs }: ContentProps) {
  const formatTime = props.formatTime ?? loopTime;
  const stacked = useStacked(root);
  const { opened, open, close } = useLoopSelection({
    root,
    selected: props.selected,
    defaultSelected: props.defaultSelected,
    onSelectedChange: props.onSelectedChange,
    onSelect: props.onSelect,
  });
  const active = resolveSelectedId(opened);

  return (
    <>
      <LoopBoard
        steps={data.steps}
        runs={runs}
        loops={valid}
        stacked={stacked}
        activeLoop={data.activeLoop}
        active={active}
        labels={labels}
        formatTime={formatTime}
        formatValue={props.formatValue}
        open={open}
      />
      <LoopArtifacts
        artifacts={data.artifacts ?? []}
        steps={data.steps}
        selectedId={active}
        labels={labels}
        onOpen={(artifact, element) => open({ artifact }, element)}
      />
      {props.children}
      {opened ? (
        <LoopDetail
          selection={opened.selection}
          anchor={opened.anchor}
          steps={data.steps}
          loops={valid}
          runs={runs}
          labels={labels}
          formatTime={formatTime}
          formatValue={props.formatValue}
          onClose={close}
        />
      ) : null}
    </>
  );
}

interface RegionProps extends Omit<ContentProps, "data"> {
  data: AgentLoopData | undefined;
  status: DataStatus;
}

function LoopDataRegion({ props, data, status, root, labels, valid, runs }: RegionProps) {
  return (
    <DataState
      status={status}
      error={props.error}
      onRetry={props.onRetry}
      loadingState={props.loadingState}
      emptyState={props.emptyState}
      errorState={props.errorState}
      labels={labels}
      skeletonRows={3}
    >
      {data ? (
        <LoopBodyContent
          data={data}
          props={props}
          root={root}
          labels={labels}
          valid={valid}
          runs={runs}
        />
      ) : null}
    </DataState>
  );
}

export function AgentLoop<TSource = AgentLoopData>(props: AgentLoopProps<TSource>) {
  const data = useAdaptedData(props);
  const status = resolveDataStatus(props.status, !data?.steps.length);
  const labels = useMemo(() => ({ ...DEFAULT_AGENT_LOOP_LABELS, ...props.labels }), [props.labels]);
  const formatTime = props.formatTime ?? loopTime;
  const { valid, runs, totals, status: runStatus, running } = useLoopState(data);
  const root = useRef<HTMLElement>(null);
  const titleId = useId();

  return (
    <article
      ref={root}
      aria-labelledby={titleId}
      aria-busy={status === "loading" || undefined}
      data-slot="agent-loop"
      data-status={status}
      className={cn(loopStates.shell, props.className)}
      {...nativeSectionProps(props)}
    >
      <LoopHeader
        titleId={titleId}
        title={props.title ?? labels.defaultTitle}
        subtitle={props.subtitle}
        logo={props.logo}
        showStats={status === "success"}
        iteration={data?.iteration ?? loopIteration(valid)}
        time={formatTime(totals.time)}
        tokens={formatTotalTokens(totals.tokens, props.formatValue)}
        status={runStatus}
        running={running?.label}
        labels={labels}
      />
      <LoopDataRegion
        props={props}
        data={data}
        status={status}
        root={root}
        labels={labels}
        valid={valid}
        runs={runs}
      />
    </article>
  );
}
