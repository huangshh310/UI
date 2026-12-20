"use client";

import {
  DataState,
  resolveDataStatus,
  useAdaptedData,
  type DataStatus,
} from "@matt-ui/ui/data-state";
import { cn } from "@matt-ui/utils";
import { useEffect, useId, useMemo, useState } from "react";
import type { FleetView } from "./agent-fleet.card.js";
import {
  DEFAULT_AGENT_FLEET_LABELS,
  fleetOverview,
  formatFleetValue,
} from "./agent-fleet.model.js";
import { FleetBody, FleetHeader } from "./agent-fleet.panel.js";
import type { AgentFleetData, AgentFleetProps, FleetAgent } from "./agent-fleet.types.js";

const EMPTY_AGENTS: readonly FleetAgent[] = [];

function nativeArticleProps<TSource>(props: AgentFleetProps<TSource>) {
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
    open: _open,
    defaultOpen: _defaultOpen,
    onOpenChange: _onOpenChange,
    onResolve: _onResolve,
    onSelect: _onSelect,
    now: _now,
    formatValue: _formatValue,
    labels: _labels,
    className: _className,
    ...rest
  } = props;
  return rest;
}

function useFleetClock(now: number | undefined, ticking: boolean) {
  const [time, setTime] = useState(0);
  useEffect(() => {
    if (now !== undefined || !ticking) return;
    const update = () => setTime(Date.now());
    update();
    const timer = setInterval(update, 1000);
    return () => clearInterval(timer);
  }, [now, ticking]);
  return now ?? time;
}

function useFleetOpen(
  agents: readonly FleetAgent[],
  open: string | null | undefined,
  defaultOpen: string | null | undefined,
  onOpenChange: ((id: string | null) => void) | undefined,
) {
  const [innerOpen, setInnerOpen] = useState<string | null | undefined>(defaultOpen);
  const selected =
    open !== undefined ? open : innerOpen === undefined ? (agents[0]?.id ?? null) : innerOpen;
  function toggle(id: string) {
    const next = selected === id ? null : id;
    if (open === undefined) setInnerOpen(next);
    onOpenChange?.(next);
  }
  return { selected, toggle };
}

function useFleetState<TSource>(props: AgentFleetProps<TSource>) {
  const adapted = useAdaptedData(props);
  const agents = adapted ?? EMPTY_AGENTS;
  const status: DataStatus = resolveDataStatus(
    props.status,
    adapted === undefined || adapted.length === 0,
  );
  const labels = useMemo(
    () => ({ ...DEFAULT_AGENT_FLEET_LABELS, ...props.labels }),
    [props.labels],
  );
  const { branches, totals } = useMemo(() => fleetOverview(agents), [agents]);
  const { selected, toggle } = useFleetOpen(
    agents,
    props.open,
    props.defaultOpen,
    props.onOpenChange,
  );
  const clock = useFleetClock(
    props.now,
    status === "success" && totals.running + totals.waiting > 0,
  );
  const formatValue = props.formatValue ?? formatFleetValue;
  const view: FleetView = {
    clock,
    formatValue,
    labels,
    onResolve: props.onResolve,
    onSelect: props.onSelect,
  };
  return { status, labels, branches, totals, selected, toggle, view };
}

export function AgentFleet<TSource = AgentFleetData>(props: AgentFleetProps<TSource>) {
  const { status, labels, branches, totals, selected, toggle, view } = useFleetState(props);
  const titleId = useId();
  const fullWidth = 584 + (totals.depth - 1) * 32;

  return (
    <article
      {...nativeArticleProps(props)}
      aria-labelledby={titleId}
      aria-busy={status === "loading" || undefined}
      data-slot="agent-fleet"
      data-status={status}
      className={cn(
        "[--fleet-blue:oklch(from_var(--ui-info,var(--primary))_l_c_248)] mx-auto box-border w-full min-w-0 font-sans text-xs leading-4 text-foreground [&_*]:box-border",
        props.className,
      )}
    >
      <div className="mx-auto" style={{ maxWidth: fullWidth }}>
        <FleetHeader
          titleId={titleId}
          count={branches.length}
          totals={totals}
          formatValue={view.formatValue}
          labels={labels}
          title={props.title ?? labels.title}
          showSummary={status === "success"}
        />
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
          <FleetBody
            branches={branches}
            totals={totals}
            selected={selected}
            toggle={toggle}
            view={view}
          />
        </DataState>
      </div>
    </article>
  );
}
