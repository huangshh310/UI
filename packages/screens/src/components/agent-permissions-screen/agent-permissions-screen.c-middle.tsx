"use client";

import { Blocks, ShieldAlert } from "lucide-react";
import {
  countAppPolicies,
  formatAgentPermissionsCount,
  getAgentAppStatusLabel,
  resolveRedLineEnabled,
} from "./agent-permissions-screen.a-model.js";
import type {
  AgentActionPolicy,
  AgentConnectedApp,
  AgentPermissionRedLine,
  AgentPermissionsScreenLabels,
} from "./agent-permissions-screen.types.js";
import {
  agentPermissionsAppCardVariants,
  agentPermissionsAppStatusVariants,
  agentPermissionsCardClass,
  agentPermissionsGhostBtnClass,
  agentPermissionsSwitchThumbVariants,
  agentPermissionsSwitchTrackVariants,
} from "./agent-permissions-screen.variants.js";

const AgentConnectedAppHead = ({
  app,
  labels,
}: {
  app: AgentConnectedApp;
  labels: AgentPermissionsScreenLabels;
}) => (
  <div className="flex w-full items-start justify-between gap-2">
    <div className="flex min-w-0 items-center gap-2">
      <span className="inline-flex size-7 shrink-0 items-center justify-center rounded-[5px] bg-secondary font-mono text-xs font-semibold text-foreground">
        {app.monogram ?? app.name.slice(0, 1).toUpperCase()}
      </span>
      <div className="min-w-0">
        <div className="truncate text-xs font-semibold text-foreground">{app.name}</div>
        <div className="truncate text-[11px] text-muted-foreground">{app.category}</div>
      </div>
    </div>
    <span className={agentPermissionsAppStatusVariants({ status: app.status })}>
      {getAgentAppStatusLabel(app.status, labels)}
    </span>
  </div>
);

const AgentConnectedAppCard = ({
  app,
  focused,
  controlledPolicies,
  localPolicies,
  labels,
  formatValue,
  onToggleFocus,
}: {
  app: AgentConnectedApp;
  focused: boolean;
  controlledPolicies?: Readonly<Record<string, Readonly<Record<string, AgentActionPolicy>>>>;
  localPolicies?: Readonly<Record<string, Readonly<Record<string, AgentActionPolicy>>>>;
  labels: AgentPermissionsScreenLabels;
  formatValue?: (val: number) => string;
  onToggleFocus: (app: AgentConnectedApp) => void;
}) => {
  const counts = countAppPolicies(app, controlledPolicies, localPolicies);
  const summaryText = labels.appActionSummary(
    formatAgentPermissionsCount(counts.auto, formatValue),
    formatAgentPermissionsCount(counts.ask, formatValue),
    formatAgentPermissionsCount(counts.deny, formatValue),
  );

  return (
    <button
      type="button"
      aria-pressed={focused}
      data-slot="agent-permissions-app-card"
      data-app-id={app.id}
      onClick={() => onToggleFocus(app)}
      className={agentPermissionsAppCardVariants({ focused })}
    >
      <AgentConnectedAppHead app={app} labels={labels} />
      <div className="flex w-full flex-wrap items-center justify-between gap-1.5 border-t border-border/50 pt-1.5 font-mono text-[11px] text-muted-foreground tabular-nums">
        <span>{summaryText}</span>
        {app.accountLabel && <span className="truncate">{app.accountLabel}</span>}
      </div>
    </button>
  );
};

const AgentRedLineRow = ({
  rule,
  enabled,
  labels,
  onToggle,
}: {
  rule: AgentPermissionRedLine;
  enabled: boolean;
  labels: AgentPermissionsScreenLabels;
  onToggle: (rule: AgentPermissionRedLine, nextEnabled: boolean) => void;
}) => (
  <li
    data-slot="agent-permissions-redline-item"
    data-rule-id={rule.id}
    className="flex items-start justify-between gap-3 border-b border-border/50 bg-card py-2.5 last:border-b-0"
  >
    <div className="flex min-w-0 flex-1 flex-col gap-0.5">
      <div className="flex flex-wrap items-center gap-1.5">
        <span className="text-xs font-semibold text-foreground">{rule.title}</span>
        {rule.category && (
          <span className="rounded-[5px] bg-secondary px-1.5 py-0.5 text-[10px] font-medium text-muted-foreground">
            {rule.category}
          </span>
        )}
      </div>
      <p className="m-0 text-[11px] leading-relaxed text-muted-foreground">{rule.description}</p>
    </div>
    <button
      type="button"
      role="switch"
      aria-checked={enabled}
      aria-label={labels.toggleRedLineAriaLabel(rule.title)}
      disabled={Boolean(rule.locked)}
      onClick={() => onToggle(rule, !enabled)}
      className={agentPermissionsSwitchTrackVariants({ checked: enabled })}
    >
      <span className={agentPermissionsSwitchThumbVariants({ checked: enabled })} />
    </button>
  </li>
);

const AgentConnectedAppsCard = (props: AgentPermissionsMiddleGridProps) => (
  <section
    data-slot="agent-permissions-apps"
    className={`${agentPermissionsCardClass} @[880px]:col-span-7 @[880px]:border-r @[880px]:border-border/60`}
  >
    <div className="flex flex-wrap items-center justify-between gap-2">
      <div className="flex items-center gap-2">
        <Blocks className="size-3.5 text-muted-foreground" aria-hidden="true" />
        <h2 className="m-0 text-xs font-semibold text-foreground">
          {props.labels.connectedAppsHeading}
        </h2>
        <span className="rounded-[5px] bg-secondary px-1.5 py-0.5 font-mono text-[11px] font-medium text-muted-foreground tabular-nums">
          {props.labels.connectedAppsCount(
            formatAgentPermissionsCount(props.apps.length, props.formatValue),
          )}
        </span>
      </div>
      {props.focusedAppId && (
        <button
          type="button"
          onClick={props.onClearFocusApp}
          className={agentPermissionsGhostBtnClass}
        >
          {props.labels.showAllAppsAction}
        </button>
      )}
    </div>
    {props.apps.length === 0 ? (
      <p className="m-0 rounded-lg bg-secondary/35 p-4 text-xs text-muted-foreground shadow-[0_0_0_0.5px_var(--ui-border)]">
        {props.labels.emptyAppsHint}
      </p>
    ) : (
      <div className="grid grid-cols-1 gap-2 @[520px]:grid-cols-2">
        {props.apps.map((app) => (
          <AgentConnectedAppCard
            key={app.id}
            app={app}
            focused={props.focusedAppId === app.id}
            controlledPolicies={props.controlledPolicies}
            localPolicies={props.localPolicies}
            labels={props.labels}
            formatValue={props.formatValue}
            onToggleFocus={props.onToggleFocusApp}
          />
        ))}
      </div>
    )}
  </section>
);

const AgentRedLinesCard = (props: AgentPermissionsMiddleGridProps) => {
  const activeCount = props.redLines.filter((rule) =>
    resolveRedLineEnabled(rule, props.controlledRedLines, props.localRedLines),
  ).length;

  return (
    <section
      data-slot="agent-permissions-redlines"
      className={`${agentPermissionsCardClass} border-t border-border/60 @[880px]:col-span-5 @[880px]:border-t-0`}
    >
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div className="flex flex-col gap-0.5">
          <div className="flex items-center gap-1.5">
            <ShieldAlert className="size-3.5 text-destructive" aria-hidden="true" />
            <h2 className="m-0 text-xs font-semibold text-foreground">
              {props.labels.redLinesHeading}
            </h2>
            <span className="rounded-[5px] bg-destructive/12 px-1.5 py-0.5 text-[10px] font-medium text-destructive">
              {props.labels.redLinesBadge}
            </span>
          </div>
          <p className="m-0 text-[11px] text-muted-foreground">{props.labels.redLinesSubtitle}</p>
        </div>
        <span className="font-mono text-[11px] font-medium text-muted-foreground tabular-nums">
          {props.labels.redLinesActiveSummary(
            formatAgentPermissionsCount(activeCount, props.formatValue),
            formatAgentPermissionsCount(props.redLines.length, props.formatValue),
          )}
        </span>
      </div>
      <ul className="m-0 flex list-none flex-col border-t border-border/50 p-0">
        {props.redLines.map((rule) => (
          <AgentRedLineRow
            key={rule.id}
            rule={rule}
            enabled={resolveRedLineEnabled(rule, props.controlledRedLines, props.localRedLines)}
            labels={props.labels}
            onToggle={props.onToggleRedLine}
          />
        ))}
      </ul>
    </section>
  );
};

export interface AgentPermissionsMiddleGridProps {
  apps: readonly AgentConnectedApp[];
  redLines: readonly AgentPermissionRedLine[];
  focusedAppId: string | null;
  controlledRedLines?: Readonly<Record<string, boolean>>;
  localRedLines: Readonly<Record<string, boolean>>;
  controlledPolicies?: Readonly<Record<string, Readonly<Record<string, AgentActionPolicy>>>>;
  localPolicies: Readonly<Record<string, Readonly<Record<string, AgentActionPolicy>>>>;
  labels: AgentPermissionsScreenLabels;
  formatValue?: (val: number) => string;
  onToggleFocusApp: (app: AgentConnectedApp) => void;
  onClearFocusApp: () => void;
  onToggleRedLine: (rule: AgentPermissionRedLine, nextEnabled: boolean) => void;
}

export const AgentPermissionsMiddleGrid = (props: AgentPermissionsMiddleGridProps) => (
  <div className="grid grid-cols-1 border-b border-border/60 bg-card @[880px]:grid-cols-12">
    <AgentConnectedAppsCard {...props} />
    <AgentRedLinesCard {...props} />
  </div>
);
