"use client";

import { DataState, resolveDataStatus, useAdaptedData } from "@matt-ui/ui/data-state";
import { cn } from "@matt-ui/utils";
import { useReducedMotion } from "motion/react";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  attachLaneKeyboard,
  deriveRouterModel,
  resolveAgentColor,
  resolveAgentRouterData,
} from "./agent-router.a-model.js";
import { AgentRouterWires } from "./agent-router.b-wires.js";
import {
  IncomingRequestCard,
  RouterHubCard,
  SpecialistLaneColumn,
} from "./agent-router.c-cards.js";
import { AgentRouterDialog, HumanBranch, RouterSummaryBar } from "./agent-router.d-dialog.js";
import type {
  AgentRouterData,
  AgentRouterLabels,
  AgentRouterProps,
  RouterRequest,
  RouterRerouteOverride,
  RouterStageProps,
  RouterViewContext,
} from "./agent-router.types.js";
import {
  AGENT_ROUTER_CSS,
  AR_CLS,
  arRootClass,
  arStateWrapClass,
  DEFAULT_AGENT_ROUTER_LABELS,
  omitAgentRouterProps,
  pickDataStateProps,
} from "./agent-router.variants.js";

function renderStageParts(p: RouterStageProps) {
  const { data, specialists, humanAgent, topo, ctx, selectedId } = p;
  return {
    incoming: (
      <IncomingRequestCard request={topo.incoming} ctx={ctx} onSelect={p.onSelectRequest} />
    ),
    hub: <RouterHubCard router={data.router} topo={topo} ctx={ctx} />,
    human: (
      <HumanBranch
        humanAgent={humanAgent}
        humanQueue={topo.humanQueue}
        focused={selectedId === topo.humanId}
        dimmed={Boolean(selectedId && selectedId !== topo.humanId)}
        ctx={ctx}
        onToggleFocus={p.onToggleFocus}
        onSelectRequest={p.onSelectRequest}
      />
    ),
    lanes: specialists.map((agent, i) => (
      <SpecialistLaneColumn
        key={agent.id}
        agent={agent}
        color={resolveAgentColor(agent, i)}
        queue={topo.byAgent[agent.id] ?? []}
        focused={selectedId === agent.id}
        dimmed={Boolean(selectedId && selectedId !== agent.id)}
        receiving={topo.latest?.status === "routed" && topo.latest.agentId === agent.id}
        ctx={ctx}
        onToggleFocus={p.onToggleFocus}
        onSelectRequest={p.onSelectRequest}
      />
    )),
  };
}

function RouterStage(p: RouterStageProps) {
  const parts = renderStageParts(p);
  if (p.ctx.layout === "columns") {
    return (
      <div data-slot="ar-columns" className={AR_CLS.columnsGrid}>
        <div className="flex flex-col gap-3">{parts.incoming}</div>
        <div className="flex flex-col gap-3">
          {parts.hub}
          {parts.human}
        </div>
        <div className="flex flex-col gap-3">{parts.lanes}</div>
      </div>
    );
  }
  return (
    <div data-slot="ar-lanes-stage" className={AR_CLS.lanesStage}>
      <AgentRouterWires
        specialists={p.specialists}
        topo={p.topo}
        focusedAgentId={p.selectedId}
        reducedMotion={p.ctx.reducedMotion}
      />
      {parts.incoming}
      <div className="relative mt-[52px] flex w-full items-center justify-center">
        {parts.hub}
        <div className={AR_CLS.humanAnchor}>{parts.human}</div>
      </div>
      <div className={cn("mt-[66px] grid w-full gap-4", p.topo.gridCls)}>{parts.lanes}</div>
    </div>
  );
}

function useRouterSelection<TSource>(
  props: AgentRouterProps<TSource>,
  targets: readonly { id: string; name: string }[],
  labels: AgentRouterLabels,
  announce: (text: string) => void,
) {
  const { selectedAgentId, defaultSelectedAgentId, onSelectedAgentChange } = props;
  const [internal, setInternal] = useState<string | null>(defaultSelectedAgentId ?? null);
  const controlled = selectedAgentId !== undefined;
  const selectedId = controlled ? selectedAgentId : internal;
  const setSelection = useCallback(
    (next: string | null) => {
      if (!controlled) setInternal(next);
      onSelectedAgentChange?.(next);
    },
    [controlled, onSelectedAgentChange],
  );
  const toggleFocus = useCallback(
    (id: string) => {
      const next = selectedId === id ? null : id;
      setSelection(next);
      const name = targets.find((a) => a.id === next)?.name ?? labels.humanLabel;
      announce(next ? labels.focusedAnnouncement(name) : labels.clearedFocusAnnouncement);
    },
    [selectedId, setSelection, targets, labels, announce],
  );
  const clearFocus = useCallback(() => {
    setSelection(null);
    announce(labels.clearedFocusAnnouncement);
  }, [setSelection, labels, announce]);
  return { selectedId, toggleFocus, clearFocus };
}

function useRouterViewContext<TSource>(props: AgentRouterProps<TSource>): RouterViewContext {
  const reducedMotion = Boolean(useReducedMotion());
  const labels = useMemo<AgentRouterLabels>(
    () => ({ ...DEFAULT_AGENT_ROUTER_LABELS, ...props.labels }),
    [props.labels],
  );
  const surface = props.surface ?? "clean";
  const layout = props.layout ?? "lanes";
  return useMemo(
    () => ({ surface, layout, labels, reducedMotion }),
    [surface, layout, labels, reducedMotion],
  );
}

function useRouterController<TSource>(props: AgentRouterProps<TSource>, ctx: RouterViewContext) {
  const { onReroute, onRequestSelect } = props;
  const { labels } = ctx;
  const adapted = useAdaptedData<AgentRouterData, TSource>(props);
  const resolved = resolveAgentRouterData(props, adapted);
  const [overrides, setOverrides] = useState<Record<string, RouterRerouteOverride>>({});
  const [dialogId, setDialogId] = useState<string | null>(null);
  const [announcement, setAnnouncement] = useState("");
  const m = useMemo(
    () => deriveRouterModel(resolved, overrides, labels),
    [resolved, overrides, labels],
  );
  const sel = useRouterSelection(props, m.targets, labels, setAnnouncement);

  const reroute = useCallback(
    (requestId: string, targetId: string) => {
      const origin = resolved?.requests.find((r) => r.id === requestId);
      const cur = m.requests.find((r) => r.id === requestId);
      const target = m.targets.find((a) => a.id === targetId);
      const patch = { targetId, fromAgentId: origin?.agentId, isHuman: Boolean(target?.human) };
      setOverrides((prev) => ({ ...prev, [requestId]: patch }));
      onReroute?.(requestId, targetId, cur?.agentId);
      if (cur && target) setAnnouncement(labels.reroutedAnnouncement(cur.title, target.name));
      setDialogId(null);
    },
    [resolved, m.requests, m.targets, onReroute, labels],
  );
  const selectRequest = useCallback(
    (req: RouterRequest) => {
      setDialogId(req.id);
      onRequestSelect?.(req);
    },
    [onRequestSelect],
  );
  const dialogRequest = dialogId ? m.requests.find((r) => r.id === dialogId) : undefined;
  const closeDialog = useCallback(() => setDialogId(null), []);
  const status = resolveDataStatus(props.status, !resolved);
  return {
    ...m,
    ...sel,
    ctx,
    resolved,
    status,
    dialogRequest,
    announcement,
    selectRequest,
    reroute,
    closeDialog,
  };
}

interface RouterBodyProps {
  ctrl: ReturnType<typeof useRouterController>;
}

function RouterBody({ ctrl }: RouterBodyProps) {
  const hostRef = useRef<HTMLDivElement>(null);
  const canClear = Boolean(ctrl.selectedId && !ctrl.dialogRequest);
  useEffect(() => {
    if (!hostRef.current) return;
    return attachLaneKeyboard(hostRef.current, canClear, ctrl.clearFocus);
  }, [canClear, ctrl.clearFocus]);
  if (!ctrl.resolved || !ctrl.topo) return null;
  const focusedName = ctrl.targets.find((a) => a.id === ctrl.selectedId)?.name;
  return (
    <div ref={hostRef}>
      <RouterSummaryBar
        title={ctrl.resolved.title ?? ctrl.ctx.labels.title}
        subtitle={ctrl.resolved.subtitle}
        metrics={ctrl.metrics}
        focusedName={focusedName}
        labels={ctrl.ctx.labels}
        onClearFocus={ctrl.clearFocus}
      />
      <RouterStage
        {...ctrl}
        data={ctrl.resolved}
        topo={ctrl.topo}
        onToggleFocus={ctrl.toggleFocus}
        onSelectRequest={ctrl.selectRequest}
      />
    </div>
  );
}

export function AgentRouter<TSource = AgentRouterData>(props: AgentRouterProps<TSource>) {
  const ctx = useRouterViewContext(props);
  const ctrl = useRouterController(props, ctx);
  const { surface, layout, labels } = ctx;
  const raw = props as AgentRouterProps<unknown>;
  const dlg = ctrl.dialogRequest;
  return (
    <section
      aria-label={labels.regionLabel}
      data-slot="agent-router"
      data-surface={surface}
      data-layout={layout}
      data-status={ctrl.status}
      aria-busy={ctrl.status === "loading" || undefined}
      className={arRootClass(surface, props.className)}
      {...omitAgentRouterProps(raw)}
    >
      <style>{AGENT_ROUTER_CSS}</style>
      <DataState
        status={ctrl.status}
        labels={labels}
        skeletonRows={4}
        className={arStateWrapClass(surface)}
        {...pickDataStateProps(raw)}
      >
        <RouterBody ctrl={ctrl} />
      </DataState>
      {dlg ? (
        <AgentRouterDialog
          request={dlg}
          targets={ctrl.targets}
          labels={labels}
          onReroute={ctrl.reroute}
          onClose={ctrl.closeDialog}
        />
      ) : null}
      <p aria-live="polite" aria-atomic="true" className="sr-only">
        {ctrl.announcement}
      </p>
    </section>
  );
}
