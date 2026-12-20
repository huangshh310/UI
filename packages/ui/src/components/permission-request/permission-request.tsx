"use client";

import { cn } from "@matt-ui/utils";
import { useEffect, useId, useMemo, useState } from "react";
import { DataState, resolveDataStatus, useAdaptedData } from "../data-state/index.js";
import { PermissionAskView } from "./permission-request.ask.js";
import {
  DEFAULT_PERMISSION_REQUEST_LABELS,
  resolveAvailableScopes,
} from "./permission-request.logic.js";
import { PermissionResultView } from "./permission-request.result.js";
import type {
  PermissionDecision,
  PermissionRequestBaseProps,
  PermissionRequestData,
  PermissionRequestLabels,
  PermissionRequestProps,
  PermissionScope,
} from "./permission-request.types.js";
import { permissionRequestStyles } from "./permission-request.variants.js";

function usePermissionClock(
  externalNow: number | undefined,
  decision: PermissionDecision | null,
): number {
  const [tickNow, setTickNow] = useState(() => Date.now());
  const needsTick =
    externalNow === undefined &&
    decision !== null &&
    decision.allow &&
    decision.scope === "timed" &&
    decision.until !== undefined &&
    tickNow < decision.until;

  useEffect(() => {
    if (!needsTick) return;
    const timer = window.setInterval(() => setTickNow(Date.now()), 1000);
    return () => window.clearInterval(timer);
  }, [needsTick]);

  return externalNow ?? tickNow;
}

function extractRootProps<TSource>(props: PermissionRequestProps<TSource>) {
  const {
    data: _data,
    adapter: _adapter,
    status: _status,
    error: _error,
    onRetry: _onRetry,
    loadingState: _loadingState,
    emptyState: _emptyState,
    errorState: _errorState,
    previewLimit: _pl,
    scopes: _sc,
    scope: _s,
    defaultScope: _ds,
    onScopeChange: _osc,
    duration: _du,
    decision: _de,
    defaultDecision: _dd,
    onDecisionChange: _odc,
    onAllow: _oa,
    onDeny: _od,
    onReset: _or,
    disabled: _dis,
    now: _n,
    formatDate: _fd,
    surface: _sf,
    labels: _lb,
    className: _cn,
    ...rest
  } = props;
  return rest;
}

function buildDecisionActions(
  props: PermissionRequestBaseProps,
  activeScope: PermissionScope,
  duration: number,
  commitDecision: (next: PermissionDecision | null) => void,
) {
  const onAllow =
    props.onAllow || props.onDecisionChange
      ? () => {
          const at = props.now ?? Date.now();
          const until = activeScope === "timed" ? at + Math.max(1, duration) * 60_000 : undefined;
          const next: PermissionDecision = { allow: true, scope: activeScope, at, until };
          props.onAllow?.(next);
          commitDecision(next);
        }
      : undefined;

  const onDeny =
    props.onDeny || props.onDecisionChange
      ? () => {
          const next: PermissionDecision = {
            allow: false,
            scope: activeScope,
            at: props.now ?? Date.now(),
          };
          props.onDeny?.(next);
          commitDecision(next);
        }
      : undefined;

  const onReset =
    props.onReset || props.onDecisionChange
      ? () => {
          props.onReset?.();
          commitDecision(null);
        }
      : undefined;

  return { onAllow, onDeny, onReset };
}

function usePermissionController(
  props: PermissionRequestBaseProps,
  data: PermissionRequestData | undefined,
) {
  const risk = data?.risk ?? "risky";
  const duration = props.duration ?? 60;
  const availableScopes = useMemo(
    () => resolveAvailableScopes(props.scopes, risk),
    [props.scopes, risk],
  );
  const [internalScope, setInternalScope] = useState<PermissionScope>(props.defaultScope ?? "once");
  const [internalDecision, setInternalDecision] = useState<PermissionDecision | null>(
    props.defaultDecision ?? null,
  );

  const rawScope = props.scope ?? internalScope;
  const activeScope = availableScopes.includes(rawScope) ? rawScope : availableScopes[0]!;
  const activeDecision = props.decision !== undefined ? props.decision : internalDecision;
  const currentNow = usePermissionClock(props.now, activeDecision);

  const updateScope = (next: PermissionScope) => {
    if (props.scope === undefined) setInternalScope(next);
    props.onScopeChange?.(next);
  };

  const commitDecision = (next: PermissionDecision | null) => {
    if (props.decision === undefined) setInternalDecision(next);
    props.onDecisionChange?.(next);
  };

  const actions = buildDecisionActions(props, activeScope, duration, commitDecision);

  return {
    risk,
    duration,
    availableScopes,
    activeScope,
    activeDecision,
    currentNow,
    updateScope,
    ...actions,
  };
}

interface PermissionCardContentProps {
  props: PermissionRequestBaseProps;
  data: PermissionRequestData;
  ctrl: ReturnType<typeof usePermissionController>;
  baseId: string;
  labels: PermissionRequestLabels;
}

function PermissionCardContent({ props, data, ctrl, baseId, labels }: PermissionCardContentProps) {
  if (ctrl.activeDecision) {
    return (
      <PermissionResultView
        decision={ctrl.activeDecision}
        agentName={data.agent.name}
        action={data.action}
        duration={ctrl.duration}
        now={ctrl.currentNow}
        disabled={props.disabled}
        labels={labels}
        formatDate={props.formatDate}
        onReset={ctrl.onReset}
      />
    );
  }
  return (
    <PermissionAskView
      baseId={baseId}
      agent={data.agent}
      action={data.action}
      target={data.target}
      toolIcon={data.toolIcon}
      risk={ctrl.risk}
      reason={data.reason}
      preview={data.preview ?? []}
      previewTitle={data.previewTitle ?? labels.previewTitle}
      previewLimit={props.previewLimit ?? 3}
      scopes={ctrl.availableScopes}
      activeScope={ctrl.activeScope}
      duration={ctrl.duration}
      disabled={props.disabled}
      labels={labels}
      onScopeChange={ctrl.updateScope}
      onDeny={ctrl.onDeny}
      onAllow={ctrl.onAllow}
    />
  );
}

export function PermissionRequest<TSource = PermissionRequestData>(
  props: PermissionRequestProps<TSource>,
) {
  const baseId = useId();
  const adapted = useAdaptedData(props);
  const status = resolveDataStatus(props.status, adapted === undefined);
  const surface = props.surface ?? "clean";
  const labels = useMemo(
    () => ({ ...DEFAULT_PERMISSION_REQUEST_LABELS, ...props.labels }),
    [props.labels],
  );
  const ctrl = usePermissionController(props, adapted);

  return (
    <div
      aria-busy={status === "loading" || undefined}
      data-slot="permission-request"
      data-surface={surface}
      data-status={status}
      data-risk={ctrl.risk}
      className={cn("font-sans [&_*]:box-border", props.className)}
      {...extractRootProps(props)}
    >
      <style>{permissionRequestStyles}</style>
      <DataState
        status={status}
        error={props.error}
        onRetry={props.onRetry}
        loadingState={props.loadingState}
        emptyState={props.emptyState}
        errorState={props.errorState}
        labels={labels}
        skeletonRows={3}
        className="rounded-2xl border border-solid border-border/80 bg-card p-4"
      >
        {adapted && (
          <PermissionCardContent
            props={props}
            data={adapted}
            ctrl={ctrl}
            baseId={baseId}
            labels={labels}
          />
        )}
      </DataState>
    </div>
  );
}
