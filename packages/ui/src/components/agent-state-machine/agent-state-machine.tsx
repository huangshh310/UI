"use client";

import { cn } from "@matt-ui/utils";
import { useMemo } from "react";
import {
  DataState,
  resolveDataStatus,
  useAdaptedData,
  type DataStatus,
} from "../data-state/index.js";
import { MachineCard, MachineHeading } from "./agent-state-machine.cards.js";
import { MachineDetail, type MachineControl } from "./agent-state-machine.detail.js";
import { machineCount, type MachineLayout, type MachineNode } from "./agent-state-machine.model.js";
import { MachineLines, machinePaths } from "./agent-state-machine.paths.js";
import {
  useMachineRuntime,
  useMachineSize,
  type MachineItem,
} from "./agent-state-machine.state.js";
import type {
  AgentStateMachineBaseProps,
  AgentStateMachineData,
  AgentStateMachineLabels,
  AgentStateMachineProps,
} from "./agent-state-machine.types.js";
import {
  agentStateMachineVariants,
  machineMotion,
  machineSurface,
  machineTrigger,
} from "./agent-state-machine.variants.js";

function nativeDivProps<TSource>(props: AgentStateMachineProps<TSource>) {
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
    agent: _agent,
    current: _current,
    selected: _selected,
    defaultSelected: _defaultSelected,
    onSelectedChange: _onSelectedChange,
    onApprove: _onApprove,
    onReject: _onReject,
    onSelect: _onSelect,
    formatTime: _formatTime,
    formatValue: _formatValue,
    labels: _labels,
    className: _className,
    ...rest
  } = props;
  return rest;
}

function nodeLabel(
  node: MachineNode,
  now: boolean,
  labels: AgentStateMachineLabels,
  formatValue: (value: number, compact?: boolean) => string,
) {
  const stats = [node.time, node.visits ? machineCount(node.visits, formatValue, true) : ""]
    .filter(Boolean)
    .join(" · ");
  return [node.state.label, stats || (!now ? labels.unreached : ""), now ? labels.currentState : ""]
    .filter(Boolean)
    .join(" ");
}

function related(node: MachineNode, active: MachineItem | undefined) {
  if (!active || active === node) return true;
  if ("from" in active) return node === active.from || node === active.to;
  return node.exits.some((e) => e.to === active) || active.exits.some((e) => e.to === node);
}

type DiagramControl = MachineControl & {
  active?: MachineItem;
  events: (item: MachineItem) => { onMouseEnter: () => void; onMouseLeave: () => void };
};

function MachineDiagram({ model, control }: { model: MachineLayout; control: DiagramControl }) {
  const { active, current } = control;
  const paths = useMemo(() => machinePaths(model), [model]);
  const first = model.nodes[0];
  if (!first) return null;
  return (
    <div
      data-slot="agent-state-machine-diagram"
      className="relative w-full overflow-clip"
      dir="ltr"
      style={{ height: model.height * model.scale }}
    >
      <div
        className="absolute top-0 left-0 origin-top-left"
        style={{ width: model.width, height: model.height, transform: `scale(${model.scale})` }}
      >
        <MachineNodes model={model} control={control} />
        <MachineLines paths={paths} first={first} active={active} current={current} />
        <MachineCounts paths={paths} control={control} />
      </div>
    </div>
  );
}

function MachineNodes({ model, control }: { model: MachineLayout; control: DiagramControl }) {
  const { active, current, events, labels, formatValue } = control;
  return model.nodes.map((node) => {
    const now = node.state.id === current;
    return (
      <MachineDetail
        key={node.key}
        item={node}
        control={control}
        trigger={
          <button
            type="button"
            data-slot="machine-node"
            aria-current={now ? "step" : undefined}
            {...events(node)}
            className={cn(
              machineTrigger,
              "h-[58px] w-[150px] rounded-lg bg-card text-card-foreground dark:bg-muted",
              !related(node, active) && "bg-muted/50 text-muted-foreground",
              now && "shadow-md",
              now && machineSurface(node.state.kind),
            )}
            style={{ left: node.x - 75, top: node.y - 29 }}
          >
            <span className="sr-only">{nodeLabel(node, now, labels, formatValue)}</span>
            <MachineCard node={node} now={now} labels={labels} formatValue={formatValue} />
          </button>
        }
      />
    );
  });
}

function MachineCounts({
  paths,
  control,
}: {
  paths: ReturnType<typeof machinePaths>;
  control: DiagramControl;
}) {
  const { active, events, labels, formatValue } = control;
  return paths.map(({ edge, x, y }) => {
    const count = machineCount(edge.count, formatValue, true);
    const dim = active && active !== edge && active !== edge.from && active !== edge.to;
    return (
      <MachineDetail
        key={edge.key}
        item={edge}
        control={control}
        trigger={
          <button
            type="button"
            data-slot="machine-count"
            {...events(edge)}
            className={cn(
              machineTrigger,
              "h-[18px] min-w-6 -translate-x-1/2 -translate-y-1/2 rounded-md bg-card px-1 text-[11px] leading-[18px] text-card-foreground dark:bg-muted",
              (!edge.count || dim) && "text-muted-foreground",
            )}
            style={{ left: x, top: y }}
          >
            <span className="sr-only">
              {labels.transitionAria(
                edge.transition.label,
                edge.from.state.label,
                edge.to.state.label,
                count,
              )}
            </span>
            <span aria-hidden="true">{count}</span>
          </button>
        }
      />
    );
  });
}

function MachineDataRegion({
  props,
  status,
  settled,
  control,
}: {
  props: AgentStateMachineBaseProps;
  status: DataStatus;
  settled: MachineLayout | null;
  control: DiagramControl;
}) {
  return (
    <DataState
      status={status}
      error={props.error}
      onRetry={props.onRetry}
      loadingState={props.loadingState}
      emptyState={props.emptyState}
      errorState={props.errorState}
      labels={control.labels}
      skeletonRows={4}
      className="px-5 py-6"
    >
      {settled && <MachineDiagram model={settled} control={control} />}
    </DataState>
  );
}

export function AgentStateMachine<TSource = AgentStateMachineData>(
  props: AgentStateMachineProps<TSource>,
) {
  const data = useAdaptedData(props);
  const status = resolveDataStatus(props.status, !data || data.states.length === 0);
  const { container, width } = useMachineSize();
  const rt = useMachineRuntime(props, data, width);
  const settled = status === "success" ? rt.model : null;
  const active = settled && rt.current !== undefined ? settled.map.get(rt.current) : undefined;
  const total = settled ? settled.nodes.reduce((sum, node) => sum + node.total, 0) : null;

  return (
    <div
      data-slot="agent-state-machine"
      data-status={status}
      aria-busy={status === "loading" || undefined}
      className={cn(agentStateMachineVariants, props.className)}
      {...nativeDivProps(props)}
    >
      <style>{machineMotion}</style>
      <div ref={container}>
        <MachineHeading
          agent={props.agent}
          title={props.title}
          active={active}
          total={total}
          labels={rt.labels}
          formatValue={rt.formatValue}
        />
        <MachineDataRegion
          props={props}
          status={status}
          settled={settled}
          control={{
            ...rt.selection,
            current: rt.current,
            onApprove: props.onApprove,
            onReject: props.onReject,
            labels: rt.labels,
            formatValue: rt.formatValue,
          }}
        />
      </div>
    </div>
  );
}
