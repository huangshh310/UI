"use client";

import { DataState, resolveDataStatus, useAdaptedData } from "@matt-ui/ui/data-state";
import { AnimatePresence, LayoutGroup, motion, useReducedMotion } from "motion/react";
import { type RefObject, useCallback, useEffect, useId, useMemo, useRef, useState } from "react";
import {
  attachIslandDismissEvents,
  DEFAULT_AGENT_ISLAND_LABELS,
  deriveIslandDisplay,
  omitAgentIslandProps,
  resolveAgentIslandData,
  resolveIslandStatus,
  type DerivedIslandDisplay,
} from "./agent-island.a-model.js";
import { IslandPixelMark, IslandStatusGlyph } from "./agent-island.b-glyphs.js";
import { AgentIslandPanel } from "./agent-island.c-panel.js";
import type {
  AgentIslandData,
  AgentIslandLabels,
  AgentIslandProps,
  AgentIslandSurface,
  IslandPanelContext,
  IslandStatus,
} from "./agent-island.types.js";
import {
  AGENT_ISLAND_CSS,
  ISL_MORPH_SPRING,
  ISL_STEP_EASE,
  islPillClass,
  islRootClass,
  islStateWrapClass,
} from "./agent-island.variants.js";

interface PillHeadlineProps {
  runStatus: IslandStatus;
  headline: string;
  reducedMotion: boolean;
}

function PillHeadline({ runStatus, headline, reducedMotion }: PillHeadlineProps) {
  return (
    <span className="relative flex min-w-0 flex-1 items-center overflow-hidden">
      <AnimatePresence mode="popLayout" initial={false}>
        <motion.span
          key={`${runStatus}-${headline}`}
          data-slot={runStatus === "working" ? "isl-shimmer" : "isl-pill-label"}
          initial={reducedMotion ? false : { opacity: 0, y: 7, filter: "blur(3px)" }}
          animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
          exit={reducedMotion ? { opacity: 0 } : { opacity: 0, y: -7, filter: "blur(3px)" }}
          transition={{ duration: reducedMotion ? 0 : 0.22, ease: ISL_STEP_EASE }}
          className="block truncate text-xs leading-4 font-medium text-foreground"
        >
          {headline}
        </motion.span>
      </AnimatePresence>
    </span>
  );
}

interface CollapsedPillProps {
  pillRef: RefObject<HTMLButtonElement | null>;
  data: AgentIslandData;
  runStatus: IslandStatus;
  display: DerivedIslandDisplay;
  surface: AgentIslandSurface;
  ctx: IslandPanelContext;
  onExpand: () => void;
}

function CollapsedPill({ pillRef, ...p }: CollapsedPillProps) {
  const { data, runStatus, display, surface, ctx, onExpand } = p;
  return (
    <motion.button
      ref={pillRef}
      type="button"
      aria-expanded={false}
      aria-label={display.collapsedAria}
      data-slot="isl-pill"
      layoutId={ctx.reducedMotion ? undefined : `${ctx.idPrefix}-shell`}
      transition={ctx.reducedMotion ? { duration: 0 } : ISL_MORPH_SPRING}
      onClick={onExpand}
      className={islPillClass(surface)}
    >
      <IslandPixelMark
        agent={data.agent}
        working={runStatus === "working"}
        idle={runStatus === "idle"}
      />
      <PillHeadline
        runStatus={runStatus}
        headline={display.headline}
        reducedMotion={ctx.reducedMotion}
      />
      {display.elapsedText ? (
        <span
          data-slot="isl-elapsed"
          className="shrink-0 text-xs leading-4 text-muted-foreground tabular-nums"
        >
          {display.elapsedText}
        </span>
      ) : null}
      <IslandStatusGlyph
        status={runStatus}
        progress={display.progress}
        reducedMotion={ctx.reducedMotion}
      />
    </motion.button>
  );
}

function useIslandDismissAndFocus(
  rootRef: RefObject<HTMLDivElement | null>,
  pillRef: RefObject<HTMLButtonElement | null>,
  isOpen: boolean,
  setOpen: (next: boolean) => void,
) {
  const restoreFocusRef = useRef(false);
  const wasOpenRef = useRef(isOpen);

  const handleCollapse = useCallback(() => {
    restoreFocusRef.current = true;
    setOpen(false);
  }, [setOpen]);

  const handleOutside = useCallback(() => {
    restoreFocusRef.current = false;
    setOpen(false);
  }, [setOpen]);

  useEffect(() => {
    if (!isOpen) return;
    return attachIslandDismissEvents(() => rootRef.current, handleCollapse, handleOutside);
  }, [isOpen, rootRef, handleCollapse, handleOutside]);

  useEffect(() => {
    if (wasOpenRef.current && !isOpen && restoreFocusRef.current) pillRef.current?.focus();
    restoreFocusRef.current = false;
    wasOpenRef.current = isOpen;
  }, [isOpen, pillRef]);

  return handleCollapse;
}

function useAgentIslandModel<TSource>(props: AgentIslandProps<TSource>) {
  const idPrefix = useId();
  const reducedMotion = Boolean(useReducedMotion());
  const adapted = useAdaptedData<AgentIslandData, TSource>(props);
  const { steps, agent, runStatus: rawStatus, progress, elapsed, summary } = props;
  const resolved = resolveAgentIslandData(
    { steps, agent, runStatus: rawStatus, progress, elapsed, summary },
    adapted,
  );
  const status = resolveDataStatus(props.status, resolved === undefined);
  const runStatus: IslandStatus = resolved ? resolveIslandStatus(resolved) : "idle";
  const labels = useMemo<AgentIslandLabels>(
    () => ({ ...DEFAULT_AGENT_ISLAND_LABELS, ...props.labels }),
    [props.labels],
  );
  const [internalOpen, setInternalOpen] = useState(Boolean(props.defaultOpen));
  const isControlled = props.open !== undefined;
  const isOpen = props.open ?? internalOpen;
  const { onOpenChange } = props;
  const setOpen = useCallback(
    (next: boolean) => {
      if (!isControlled) setInternalOpen(next);
      onOpenChange?.(next);
    },
    [isControlled, onOpenChange],
  );
  const ctx = useMemo<IslandPanelContext>(
    () => ({ idPrefix, labels, reducedMotion }),
    [idPrefix, labels, reducedMotion],
  );
  return { resolved, status, runStatus, labels, ctx, isOpen, setOpen };
}

interface AgentIslandViewProps {
  rootRef: RefObject<HTMLDivElement | null>;
  resolved: AgentIslandData;
  runStatus: IslandStatus;
  label?: string;
  isOpen: boolean;
  setOpen: (next: boolean) => void;
  surface: AgentIslandSurface;
  ctx: IslandPanelContext;
  onPauseChange?: (paused: boolean) => void;
  onStop?: () => void;
}

function AgentIslandView({ rootRef, ...p }: AgentIslandViewProps) {
  const { resolved, runStatus, label, isOpen, setOpen, surface, ctx } = p;
  const pillRef = useRef<HTMLButtonElement | null>(null);
  const headerRef = useRef<HTMLButtonElement | null>(null);
  const handleExpand = useCallback(() => setOpen(true), [setOpen]);
  const handleCollapse = useIslandDismissAndFocus(rootRef, pillRef, isOpen, setOpen);
  const display = deriveIslandDisplay(resolved, runStatus, ctx.labels, label);

  return (
    <LayoutGroup id={ctx.idPrefix}>
      {isOpen ? (
        <AgentIslandPanel
          headerRef={headerRef}
          data={resolved}
          runStatus={runStatus}
          progress={display.progress}
          elapsedText={display.elapsedText}
          panelLabel={display.agentName}
          surface={surface}
          ctx={ctx}
          onCollapse={handleCollapse}
          onPauseChange={p.onPauseChange}
          onStop={p.onStop}
        />
      ) : (
        <CollapsedPill
          pillRef={pillRef}
          data={resolved}
          runStatus={runStatus}
          display={display}
          surface={surface}
          ctx={ctx}
          onExpand={handleExpand}
        />
      )}
      <span className="sr-only" aria-live="polite" aria-atomic="true">
        {display.liveText}
      </span>
    </LayoutGroup>
  );
}

export function AgentIsland<TSource = AgentIslandData>(props: AgentIslandProps<TSource>) {
  const surface = props.surface ?? "clean";
  const model = useAgentIslandModel(props);
  const rootRef = useRef<HTMLDivElement | null>(null);
  const viewProps = model.resolved
    ? {
        resolved: model.resolved,
        runStatus: model.runStatus,
        label: props.label,
        isOpen: model.isOpen,
        setOpen: model.setOpen,
        surface,
        ctx: model.ctx,
        onPauseChange: props.onPauseChange,
        onStop: props.onStop,
      }
    : null;

  return (
    <div
      ref={rootRef}
      data-slot="agent-island"
      data-surface={surface}
      data-status={model.status}
      data-run-status={model.runStatus}
      data-open={model.isOpen ? "true" : "false"}
      aria-busy={model.status === "loading" || undefined}
      className={islRootClass(props.className)}
      {...omitAgentIslandProps(props as AgentIslandProps<unknown>)}
    >
      <style>{AGENT_ISLAND_CSS}</style>
      <DataState
        status={model.status}
        error={props.error}
        onRetry={props.onRetry}
        loadingState={props.loadingState}
        emptyState={props.emptyState}
        errorState={props.errorState}
        labels={model.labels}
        skeletonRows={3}
        className={islStateWrapClass(surface)}
      >
        {viewProps ? <AgentIslandView rootRef={rootRef} {...viewProps} /> : null}
      </DataState>
    </div>
  );
}
