"use client";

import { cn } from "@matt-ui/utils";
import { useEffect, useId, useState } from "react";
import { PermissionAskView } from "./permission-request.ask.js";
import { resolveAvailableScopes } from "./permission-request.logic.js";
import { PermissionResultView } from "./permission-request.result.js";
import type {
  PermissionDecision,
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

function extractRootProps(props: PermissionRequestProps) {
  const {
    agent: _a,
    action: _ac,
    target: _t,
    toolIcon: _ti,
    risk: _r,
    reason: _re,
    preview: _p,
    previewTitle: _pt,
    previewLimit: _pl,
    scopes: _sc,
    scope: _s,
    defaultScope: _ds,
    onScopeChange: _osc,
    duration: _du,
    decision: _de,
    defaultDecision: _dd,
    onDecisionChange: _odc,
    now: _n,
    surface: _sf,
    className: _cn,
    ...rest
  } = props;
  return rest;
}

function usePermissionController(props: PermissionRequestProps) {
  const risk = props.risk ?? "risky";
  const duration = props.duration ?? 60;
  const availableScopes = resolveAvailableScopes(props.scopes, risk);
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

  const allow = () => {
    const at = props.now ?? Date.now();
    const until = activeScope === "timed" ? at + Math.max(1, duration) * 60_000 : undefined;
    commitDecision({ allow: true, scope: activeScope, at, until });
  };

  const deny = () => {
    commitDecision({ allow: false, scope: activeScope, at: props.now ?? Date.now() });
  };

  return {
    risk,
    duration,
    availableScopes,
    activeScope,
    activeDecision,
    currentNow,
    updateScope,
    allow,
    deny,
    reset: () => commitDecision(null),
  };
}

export function PermissionRequest(props: PermissionRequestProps) {
  const baseId = useId();
  const surface = props.surface ?? "clean";
  const ctrl = usePermissionController(props);

  return (
    <div
      data-slot="permission-request"
      data-surface={surface}
      data-risk={ctrl.risk}
      className={cn("font-sans [&_*]:box-border", props.className)}
      {...extractRootProps(props)}
    >
      <style>{permissionRequestStyles}</style>
      {ctrl.activeDecision ? (
        <PermissionResultView
          decision={ctrl.activeDecision}
          agentName={props.agent.name}
          action={props.action}
          duration={ctrl.duration}
          now={ctrl.currentNow}
          onReset={ctrl.reset}
        />
      ) : (
        <PermissionAskView
          baseId={baseId}
          agent={props.agent}
          action={props.action}
          target={props.target}
          toolIcon={props.toolIcon}
          risk={ctrl.risk}
          reason={props.reason}
          preview={props.preview ?? []}
          previewTitle={props.previewTitle ?? "将执行的操作"}
          previewLimit={props.previewLimit ?? 3}
          scopes={ctrl.availableScopes}
          activeScope={ctrl.activeScope}
          duration={ctrl.duration}
          onScopeChange={ctrl.updateScope}
          onDeny={ctrl.deny}
          onAllow={ctrl.allow}
        />
      )}
    </div>
  );
}
