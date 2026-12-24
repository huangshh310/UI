"use client";

import { DataState, resolveDataStatus, useAdaptedData } from "@matt-ui/ui/data-state";
import { type ComponentProps, type ReactNode, useId, useMemo } from "react";
import { applyOverviewLiveStep, DEFAULT_AGENT_OVERVIEW_LABELS } from "./agent-overview.a-model.js";
import { useOverviewLiveTick, useOverviewReducedMotion } from "./agent-overview.b-hooks.js";
import { AgentOverviewCardsGrid } from "./agent-overview.c-cards.js";
import type { AgentOverviewData, AgentOverviewProps } from "./agent-overview.types.js";
import { overviewRootClass } from "./agent-overview.variants.js";

const pickSectionAttrs = (
  props: AgentOverviewProps<unknown>,
): Omit<ComponentProps<"section">, "title"> => {
  const {
    data: _d,
    adapter: _a,
    status: _st,
    error: _e,
    onRetry: _r,
    loadingState: _ls,
    emptyState: _es,
    errorState: _ers,
    surface: _sf,
    title: _t,
    subtitle: _sub,
    showCardActions: _sca,
    onOpenCard: _ooc,
    selectedToolCell: _stc,
    onSelectedToolCellChange: _ostc,
    activeTimeSliceId: _ats,
    onActiveTimeSliceChange: _oats,
    onTimeSliceSelect: _otss,
    selectedBudgetRunId: _sbr,
    onSelectedBudgetRunChange: _osbr,
    windowValue: _wv,
    onWindowChange: _owc,
    liveSimulation: _lsim,
    liveIntervalMs: _li,
    label: _la,
    textLabels: _tl,
    className: _cn,
    ...rest
  } = props;
  return rest;
};

function OverviewHeader({ title, subtitle }: { title?: ReactNode; subtitle?: ReactNode }) {
  if (!title && !subtitle) return null;
  return (
    <header data-slot="agent-overview-header" className="flex flex-col gap-1">
      {title ? (
        <h2 className="m-0 text-base leading-6 font-medium tracking-tight text-foreground">
          {title}
        </h2>
      ) : null}
      {subtitle ? (
        <p className="m-0 text-[13px] leading-5 text-muted-foreground">{subtitle}</p>
      ) : null}
    </header>
  );
}

function useOverviewModel<TSource>(props: AgentOverviewProps<TSource>) {
  const adapted = useAdaptedData<AgentOverviewData, TSource>(props);
  const reducedMotion = useOverviewReducedMotion();
  const tick = useOverviewLiveTick(
    Boolean(props.liveSimulation),
    reducedMotion,
    props.liveIntervalMs,
  );
  const labels = useMemo(
    () => ({ ...DEFAULT_AGENT_OVERVIEW_LABELS, ...props.textLabels }),
    [props.textLabels],
  );
  const resolvedData = useMemo(
    () => (adapted ? applyOverviewLiveStep(adapted, tick) : undefined),
    [adapted, tick],
  );
  return { labels, resolvedData, status: resolveDataStatus(props.status, !resolvedData) };
}

export function AgentOverview<TSource = AgentOverviewData>(props: AgentOverviewProps<TSource>) {
  const regionId = useId();
  const surface = props.surface ?? "clean";
  const { labels, resolvedData, status } = useOverviewModel(props);

  return (
    <section
      aria-label={props.label ?? `${labels.regionLabel} ${regionId}`}
      data-slot="agent-overview"
      data-surface={surface}
      data-status={status}
      aria-busy={status === "loading" || undefined}
      className={overviewRootClass(props.className)}
      {...pickSectionAttrs(props as AgentOverviewProps<unknown>)}
    >
      <OverviewHeader
        title={props.title ?? resolvedData?.title}
        subtitle={props.subtitle ?? resolvedData?.subtitle}
      />
      <DataState
        status={status}
        error={props.error}
        onRetry={props.onRetry}
        loadingState={props.loadingState}
        emptyState={props.emptyState}
        errorState={props.errorState}
        labels={labels}
        skeletonRows={6}
      >
        {resolvedData ? (
          <AgentOverviewCardsGrid
            data={resolvedData}
            surface={surface}
            labels={labels}
            showCardActions={props.showCardActions ?? true}
            callbacks={props as AgentOverviewProps<unknown>}
          />
        ) : null}
      </DataState>
    </section>
  );
}
