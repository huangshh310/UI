"use client";

import { resolveDataStatus, useAdaptedData } from "@matt-ui/ui/data-state";
import { cn } from "@matt-ui/utils";
import { useReducedMotion } from "motion/react";
import { useEffect, useId, useMemo, useRef, useState, type ReactNode, type RefObject } from "react";
import {
  computeLeadSummary,
  DEFAULT_EXPERIMENT_CARD_LABELS,
  getMetricValue,
  stripExperimentCardProps,
  useControllable,
  useRollingNumbers,
} from "./experiment-card.a-math.js";
import { ExperimentCardEmptyShell, ExperimentCardHead } from "./experiment-card.b-head.js";
import { ExperimentCardBody } from "./experiment-card.c-body.js";
import type {
  ExperimentCardBaseProps,
  ExperimentCardData,
  ExperimentCardLabels,
  ExperimentCardProps,
  ExperimentMetric,
} from "./experiment-card.types.js";
import { ecCollapse, ecInner, ecRoot } from "./experiment-card.variants.js";

function useHoverOpenGate(isOpen: boolean, setOpen: (next: boolean) => void) {
  const hoverOpenedAtRef = useRef(0);
  const openFromHover = () => {
    if (!isOpen) hoverOpenedAtRef.current = Date.now();
    setOpen(true);
  };
  const closeAll = () => {
    hoverOpenedAtRef.current = 0;
    setOpen(false);
  };
  const toggleFromClick = () => {
    if (isOpen && Date.now() - hoverOpenedAtRef.current < 250) {
      hoverOpenedAtRef.current = 0;
      return;
    }
    setOpen(!isOpen);
  };
  return { openFromHover, closeAll, toggleFromClick };
}

function useExperimentCardState(
  props: ExperimentCardBaseProps,
  data: ExperimentCardData | undefined,
) {
  const [isOpen, updateOpen] = useControllable(
    props.open,
    props.defaultOpen ?? false,
    props.onOpenChange,
  );
  const [rawMetric, selectMetric] = useControllable(
    props.metric,
    props.defaultMetric ?? data?.metrics[0]?.id ?? "",
    props.onMetricChange,
  );
  const [winnerId, updateWinner] = useControllable(
    props.winner,
    props.defaultWinner ?? null,
    props.onWinnerChange,
  );
  const [hoveredId, setHoveredId] = useState<string | null>(null);
  const activeMetric = data?.metrics.find((m) => m.id === rawMetric) ?? data?.metrics[0];
  const setOpen = (next: boolean) => {
    if (!next) setHoveredId(null);
    updateOpen(next);
  };
  const gate = useHoverOpenGate(isOpen, setOpen);
  const toggleWinner = (id: string) => updateWinner(winnerId === id ? null : id);
  return {
    isOpen,
    setOpen,
    ...gate,
    activeMetric,
    selectMetric,
    winnerId,
    toggleWinner,
    hoveredId,
    setHoveredId,
  };
}

function useCardEscapeClose(
  articleRef: RefObject<HTMLElement | null>,
  triggerRef: RefObject<HTMLButtonElement | null>,
  isOpen: boolean,
  onClose: () => void,
) {
  useEffect(() => {
    const node = articleRef.current;
    if (!node || !isOpen) return;
    const onKeyDown = (e: globalThis.KeyboardEvent) => {
      if (e.key !== "Escape") return;
      e.stopPropagation();
      onClose();
      triggerRef.current?.focus();
    };
    node.addEventListener("keydown", onKeyDown);
    return () => node.removeEventListener("keydown", onKeyDown);
  }, [articleRef, triggerRef, isOpen, onClose]);
}

function buildHoverHandlers(
  settled: ExperimentCardData | undefined,
  trigger: ExperimentCardBaseProps["trigger"],
  onEnter: () => void,
  onLeave: () => void,
) {
  if (!settled || (trigger ?? "hover") !== "hover") return {};
  return { onMouseEnter: onEnter, onMouseLeave: onLeave };
}

function useMetricPresentation(
  settled: ExperimentCardData,
  activeMetric: ExperimentMetric | undefined,
  reducedMotion: boolean,
) {
  const metricId = activeMetric?.id ?? "";
  const targets = useMemo(() => {
    const map: Record<string, number> = {};
    for (const v of settled.variants) map[v.id] = getMetricValue(v, metricId);
    return map;
  }, [settled.variants, metricId]);
  const displayedValues = useRollingNumbers(targets, reducedMotion);
  const lead = useMemo(
    () => computeLeadSummary(settled.variants, activeMetric),
    [settled.variants, activeMetric],
  );
  return { displayedValues, lead };
}

const CollapsePanel = ({
  bodyId,
  isOpen,
  children,
}: {
  bodyId: string;
  isOpen: boolean;
  children: ReactNode;
}) => (
  <div
    id={bodyId}
    data-slot="experiment-card-collapse"
    inert={!isOpen || undefined}
    className={cn(ecCollapse, isOpen ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0")}
  >
    <div className="min-h-0 overflow-hidden">{children}</div>
  </div>
);

interface SettledProps {
  settled: ExperimentCardData;
  props: ExperimentCardBaseProps;
  titleId: string;
  bodyId: string;
  labels: ExperimentCardLabels;
  reducedMotion: boolean;
  triggerRef: RefObject<HTMLButtonElement | null>;
  state: ReturnType<typeof useExperimentCardState>;
}

const ExperimentCardSettled = (c: SettledProps) => {
  const { settled, props, titleId, bodyId, labels, reducedMotion, triggerRef, state } = c;
  const { displayedValues, lead } = useMetricPresentation(
    settled,
    state.activeMetric,
    reducedMotion,
  );
  const title = props.title ?? settled.title;
  const titleText = typeof title === "string" ? title : settled.title;
  return (
    <>
      <ExperimentCardHead
        titleId={titleId}
        bodyId={bodyId}
        title={title}
        titleText={titleText}
        status={settled.status}
        note={settled.note}
        variants={settled.variants}
        metric={state.activeMetric}
        lead={lead}
        isOpen={state.isOpen}
        hoveredId={state.hoveredId}
        reducedMotion={reducedMotion}
        labels={labels}
        triggerRef={triggerRef}
        onToggleOpen={state.toggleFromClick}
        onHoverVariant={state.setHoveredId}
      />
      {state.activeMetric && (
        <CollapsePanel bodyId={bodyId} isOpen={state.isOpen}>
          <ExperimentCardBody
            variants={settled.variants}
            metrics={settled.metrics}
            activeMetric={state.activeMetric}
            displayedValues={displayedValues}
            winnerId={state.winnerId}
            hoveredId={state.hoveredId}
            hint={props.hint}
            action={props.action}
            labels={labels}
            onSelectMetric={state.selectMetric}
            onToggleWinner={state.toggleWinner}
            onHoverVariant={state.setHoveredId}
          />
        </CollapsePanel>
      )}
    </>
  );
};

const ExperimentCardInner = ({
  settled,
  status,
  props,
  titleId,
  bodyId,
  labels,
  reducedMotion,
  triggerRef,
  state,
}: Omit<SettledProps, "settled"> & {
  settled: ExperimentCardData | undefined;
  status: ReturnType<typeof resolveDataStatus>;
}) =>
  settled ? (
    <ExperimentCardSettled
      settled={settled}
      props={props}
      titleId={titleId}
      bodyId={bodyId}
      labels={labels}
      reducedMotion={reducedMotion}
      triggerRef={triggerRef}
      state={state}
    />
  ) : (
    <ExperimentCardEmptyShell props={props} status={status} titleId={titleId} labels={labels} />
  );

export function ExperimentCard<TSource = ExperimentCardData>(props: ExperimentCardProps<TSource>) {
  const data = useAdaptedData(props);
  const isMissing = !data || data.variants.length === 0 || data.metrics.length === 0;
  const status = resolveDataStatus(props.status, isMissing);
  const settled = status === "success" && !isMissing ? data : undefined;
  const reducedMotion = Boolean(useReducedMotion());
  const labels = useMemo(
    () => ({ ...DEFAULT_EXPERIMENT_CARD_LABELS, ...props.labels }),
    [props.labels],
  );
  const titleId = useId();
  const bodyId = useId();
  const articleRef = useRef<HTMLElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const state = useExperimentCardState(props, settled);
  const hover = buildHoverHandlers(settled, props.trigger, state.openFromHover, state.closeAll);
  useCardEscapeClose(articleRef, triggerRef, Boolean(settled && state.isOpen), state.closeAll);
  return (
    <article
      ref={articleRef}
      aria-labelledby={titleId}
      aria-busy={status === "loading" || undefined}
      data-slot="experiment-card"
      data-surface={props.surface ?? "clean"}
      data-status={status}
      data-open={String(Boolean(settled && state.isOpen))}
      className={cn(ecRoot, props.className)}
      {...hover}
      {...stripExperimentCardProps(props)}
    >
      <div className={ecInner}>
        <ExperimentCardInner
          settled={settled}
          status={status}
          props={props}
          titleId={titleId}
          bodyId={bodyId}
          labels={labels}
          reducedMotion={reducedMotion}
          triggerRef={triggerRef}
          state={state}
        />
      </div>
    </article>
  );
}
