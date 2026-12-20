"use client";

import { DataState, resolveDataStatus, useAdaptedData } from "@matt-ui/ui/data-state";
import { cn } from "@matt-ui/utils";
import { Sparkles } from "lucide-react";
import { LayoutGroup, useReducedMotion } from "motion/react";
import { useId, useMemo, useState, type ReactNode } from "react";
import {
  autonomySummary,
  DEFAULT_AUTONOMY_DIAL_LABELS,
  partitionActions,
  togglePinnedId,
} from "./autonomy-dial.model.js";
import { DialActionGroup, DialLevelControl } from "./autonomy-dial.parts.js";
import type {
  AutonomyDialBaseProps,
  AutonomyDialData,
  AutonomyDialItem,
  AutonomyDialLabels,
  AutonomyDialProps,
  AutonomyLevel,
} from "./autonomy-dial.types.js";
import { autonomyCardClass } from "./autonomy-dial.variants.js";

const NO_ACTIONS: readonly AutonomyDialItem[] = [];

function nativeDivProps<TSource>(props: AutonomyDialProps<TSource>) {
  const {
    data: _data,
    adapter: _adapter,
    status: _status,
    error: _error,
    onRetry: _onRetry,
    loadingState: _loadingState,
    emptyState: _emptyState,
    errorState: _errorState,
    level: _level,
    defaultLevel: _defaultLevel,
    onLevelChange: _onLevelChange,
    pinned: _pinned,
    defaultPinned: _defaultPinned,
    onPinnedChange: _onPinnedChange,
    title: _title,
    subtitle: _subtitle,
    labels: _labels,
    className: _className,
    ...rest
  } = props;
  return rest;
}

function useAutonomyState({
  level: controlledLevel,
  defaultLevel = 1,
  onLevelChange,
  pinned: controlledPinned,
  defaultPinned = [],
  onPinnedChange,
}: Pick<
  AutonomyDialBaseProps,
  "level" | "defaultLevel" | "onLevelChange" | "pinned" | "defaultPinned" | "onPinnedChange"
>) {
  const [innerLevel, setInnerLevel] = useState<AutonomyLevel>(defaultLevel);
  const [innerPinned, setInnerPinned] = useState<readonly string[]>(defaultPinned);
  const level = controlledLevel ?? innerLevel;
  const pinned = controlledPinned ?? innerPinned;
  const pinnedSet = useMemo(() => new Set(pinned), [pinned]);

  function selectLevel(next: AutonomyLevel) {
    if (controlledLevel === undefined) setInnerLevel(next);
    onLevelChange?.(next);
  }

  function togglePin(id: string) {
    const next = togglePinnedId(pinned, id);
    if (controlledPinned === undefined) setInnerPinned(next);
    onPinnedChange?.(next);
  }

  return { level, pinnedSet, selectLevel, togglePin };
}

function DialHeader({
  titleId,
  title,
  subtitle,
}: {
  titleId: string;
  title: ReactNode;
  subtitle?: ReactNode;
}) {
  return (
    <div data-slot="autonomy-header" className="flex items-start gap-2.5 px-4 pt-4">
      <Sparkles className="mt-0.5 size-4 shrink-0 text-info" aria-hidden="true" />
      <div className="min-w-0 flex-1">
        <div id={titleId} className="text-[13px] font-medium leading-5 text-foreground">
          {title}
        </div>
        {subtitle ? (
          <p className="m-0 text-xs leading-4 text-muted-foreground">{subtitle}</p>
        ) : null}
      </div>
    </div>
  );
}

function DialGroups({
  baseId,
  auto,
  ask,
  pinnedSet,
  reduced,
  labels,
  onTogglePin,
}: {
  baseId: string;
  auto: readonly AutonomyDialItem[];
  ask: readonly AutonomyDialItem[];
  pinnedSet: ReadonlySet<string>;
  reduced: boolean;
  labels: AutonomyDialLabels;
  onTogglePin: (id: string) => void;
}) {
  return (
    <LayoutGroup id={`${baseId}-group`}>
      <div className="flex flex-col gap-3.5">
        <DialActionGroup
          headId={`${baseId}-auto`}
          heading={labels.autoHeading}
          emptyText={labels.autoEmpty}
          actions={auto}
          pinnedSet={pinnedSet}
          reduced={reduced}
          labels={labels}
          onTogglePin={onTogglePin}
        />
        <DialActionGroup
          headId={`${baseId}-ask`}
          heading={labels.askHeading}
          emptyText={labels.askEmpty}
          actions={ask}
          pinnedSet={pinnedSet}
          reduced={reduced}
          labels={labels}
          onTogglePin={onTogglePin}
        />
      </div>
    </LayoutGroup>
  );
}

function DialBody(p: {
  props: AutonomyDialBaseProps;
  status: ReturnType<typeof resolveDataStatus>;
  baseId: string;
  auto: readonly AutonomyDialItem[];
  ask: readonly AutonomyDialItem[];
  pinnedSet: ReadonlySet<string>;
  reduced: boolean;
  labels: AutonomyDialLabels;
  onTogglePin: (id: string) => void;
}) {
  return (
    <div data-slot="autonomy-body" className="px-2.5 pt-3.5 pb-3">
      <DataState
        status={p.status}
        error={p.props.error}
        onRetry={p.props.onRetry}
        loadingState={p.props.loadingState}
        emptyState={p.props.emptyState}
        errorState={p.props.errorState}
        labels={p.labels}
        skeletonRows={4}
      >
        <DialGroups
          baseId={p.baseId}
          auto={p.auto}
          ask={p.ask}
          pinnedSet={p.pinnedSet}
          reduced={p.reduced}
          labels={p.labels}
          onTogglePin={p.onTogglePin}
        />
      </DataState>
    </div>
  );
}

export function AutonomyDial<TSource = AutonomyDialData>(allProps: AutonomyDialProps<TSource>) {
  const actions = useAdaptedData(allProps) ?? NO_ACTIONS;
  const status = resolveDataStatus(allProps.status, actions.length === 0);
  const labels = useMemo(
    () => ({ ...DEFAULT_AUTONOMY_DIAL_LABELS, ...allProps.labels }),
    [allProps.labels],
  );
  const reduced = Boolean(useReducedMotion());
  const baseId = useId();
  const state = useAutonomyState(allProps);
  const { auto, ask } = useMemo(
    () => partitionActions(actions, state.level, state.pinnedSet),
    [actions, state.level, state.pinnedSet],
  );
  const titleId = `${baseId}-title`;
  const subtitle = allProps.subtitle === undefined ? labels.subtitle : allProps.subtitle;

  return (
    <div
      aria-labelledby={titleId}
      aria-busy={status === "loading" || undefined}
      data-slot="autonomy-dial"
      data-status={status}
      className={cn(autonomyCardClass(), allProps.className)}
      {...nativeDivProps(allProps)}
    >
      <DialHeader titleId={titleId} title={allProps.title ?? labels.title} subtitle={subtitle} />
      <DialLevelControl
        name={`${baseId}-level`}
        level={state.level}
        descId={`${baseId}-desc`}
        labels={labels}
        onSelect={state.selectLevel}
      />
      <DialBody
        {...{ status, baseId, auto, ask, reduced, labels }}
        props={allProps}
        pinnedSet={state.pinnedSet}
        onTogglePin={state.togglePin}
      />
      {status === "success" && (
        <output aria-live="polite" aria-atomic="true" className="sr-only">
          {autonomySummary(state.level, auto.length, ask.length, labels)}
        </output>
      )}
    </div>
  );
}
