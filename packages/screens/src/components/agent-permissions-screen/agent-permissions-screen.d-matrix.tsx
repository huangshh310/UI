"use client";

import {
  AGENT_PERMISSIONS_POLICIES,
  getAgentAppStatusLabel,
  getAgentPolicyLabel,
  getAgentRiskLabel,
  resolveActionPolicy,
} from "./agent-permissions-screen.a-model.js";
import type {
  AgentActionPolicy,
  AgentAppActionPermission,
  AgentConnectedApp,
  AgentPermissionsScreenLabels,
} from "./agent-permissions-screen.types.js";
import {
  agentPermissionsAppStatusVariants,
  agentPermissionsCardClass,
  agentPermissionsGhostBtnClass,
  agentPermissionsPolicyBtnVariants,
  agentPermissionsRiskBadgeVariants,
} from "./agent-permissions-screen.variants.js";

const AgentActionPolicyControls = ({
  app,
  action,
  policy,
  labels,
  onChangePolicy,
}: {
  app: AgentConnectedApp;
  action: AgentAppActionPermission;
  policy: AgentActionPolicy;
  labels: AgentPermissionsScreenLabels;
  onChangePolicy: (
    app: AgentConnectedApp,
    action: AgentAppActionPermission,
    nextPolicy: AgentActionPolicy,
  ) => void;
}) => (
  <fieldset className="m-0 inline-flex flex-wrap items-center justify-end gap-0.5 rounded-md border-0 bg-card p-0.5 shadow-[0_0_0_0.5px_var(--ui-border)]">
    <legend className="sr-only">{labels.actionPolicyLegend(app.name, action.name)}</legend>
    {AGENT_PERMISSIONS_POLICIES.map((candidate) => {
      const active = policy === candidate;
      const label = getAgentPolicyLabel(candidate, labels);
      return (
        <button
          key={candidate}
          type="button"
          aria-pressed={active}
          aria-label={`${app.name} ${action.name} ${label}`}
          onClick={() => onChangePolicy(app, action, candidate)}
          className={agentPermissionsPolicyBtnVariants({ policy: candidate, active })}
        >
          {label}
        </button>
      );
    })}
  </fieldset>
);

const AgentActionPolicyRow = ({
  app,
  action,
  policy,
  labels,
  onChangePolicy,
}: {
  app: AgentConnectedApp;
  action: AgentAppActionPermission;
  policy: AgentActionPolicy;
  labels: AgentPermissionsScreenLabels;
  onChangePolicy: (
    app: AgentConnectedApp,
    action: AgentAppActionPermission,
    nextPolicy: AgentActionPolicy,
  ) => void;
}) => (
  <tr
    data-slot="agent-permissions-action-row"
    data-app-id={app.id}
    data-action-id={action.id}
    className="border-b border-border/50 bg-card transition-colors duration-(--ui-duration-fast) last:border-b-0 hover:bg-secondary/25"
  >
    <td className="px-3.5 py-2">
      <span className="block text-xs font-semibold text-foreground">{action.name}</span>
      <span className="mt-0.5 block text-[11px] text-muted-foreground">{action.description}</span>
    </td>
    <td className="px-3 py-2 whitespace-nowrap">
      {action.riskLevel && (
        <span className={agentPermissionsRiskBadgeVariants({ risk: action.riskLevel })}>
          {getAgentRiskLabel(action.riskLevel, labels)}
        </span>
      )}
    </td>
    <td className="px-3.5 py-2 text-right">
      <AgentActionPolicyControls
        app={app}
        action={action}
        policy={policy}
        labels={labels}
        onChangePolicy={onChangePolicy}
      />
    </td>
  </tr>
);

const AgentAppMatrixHeader = ({
  app,
  labels,
}: {
  app: AgentConnectedApp;
  labels: AgentPermissionsScreenLabels;
}) => (
  <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border/50 bg-secondary/35 px-3.5 py-2">
    <div className="flex items-center gap-2">
      <h3 className="m-0 text-xs font-semibold text-foreground">{app.name}</h3>
      <span className="text-[11px] text-muted-foreground">{app.category}</span>
      <span className={agentPermissionsAppStatusVariants({ status: app.status })}>
        {getAgentAppStatusLabel(app.status, labels)}
      </span>
    </div>
    {app.lastUsedAt && (
      <span className="font-mono text-[11px] text-muted-foreground tabular-nums">
        {app.lastUsedAt}
      </span>
    )}
  </div>
);

const AgentAppMatrixHeadRow = ({ labels }: { labels: AgentPermissionsScreenLabels }) => (
  <thead>
    <tr className="border-b border-border/60 bg-card text-[11px] font-medium text-muted-foreground">
      <th scope="col" className="px-3.5 py-2">
        {labels.colAction}
      </th>
      <th scope="col" className="px-3 py-2">
        {labels.colRisk}
      </th>
      <th scope="col" className="px-3.5 py-2 text-right">
        {labels.colPolicy}
      </th>
    </tr>
  </thead>
);

interface AgentAppMatrixCardProps {
  app: AgentConnectedApp;
  controlledPolicies?: Readonly<Record<string, Readonly<Record<string, AgentActionPolicy>>>>;
  localPolicies: Readonly<Record<string, Readonly<Record<string, AgentActionPolicy>>>>;
  labels: AgentPermissionsScreenLabels;
  onChangeAppAction: (
    app: AgentConnectedApp,
    action: AgentAppActionPermission,
    nextPolicy: AgentActionPolicy,
  ) => void;
}

const AgentAppMatrixCard = (props: AgentAppMatrixCardProps) => (
  <article
    data-slot="agent-permissions-app-matrix"
    data-app-id={props.app.id}
    className="box-border flex min-w-0 flex-col border-t border-border/60 bg-card first:border-t-0"
  >
    <AgentAppMatrixHeader app={props.app} labels={props.labels} />
    <div
      // oxlint-disable-next-line jsx-a11y/no-noninteractive-tabindex
      tabIndex={0}
      className="overflow-x-auto outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:-outline-offset-2 focus-visible:outline-ring"
    >
      <table className="w-full min-w-[540px] border-collapse text-left">
        <AgentAppMatrixHeadRow labels={props.labels} />
        <tbody>
          {props.app.actions.map((action) => (
            <AgentActionPolicyRow
              key={action.id}
              app={props.app}
              action={action}
              policy={resolveActionPolicy(
                props.app.id,
                action.id,
                action.policy,
                props.controlledPolicies,
                props.localPolicies,
              )}
              labels={props.labels}
              onChangePolicy={props.onChangeAppAction}
            />
          ))}
        </tbody>
      </table>
    </div>
  </article>
);

export interface AgentPermissionsMatrixSectionProps {
  apps: readonly AgentConnectedApp[];
  focusedAppName: string | null;
  controlledPolicies?: Readonly<Record<string, Readonly<Record<string, AgentActionPolicy>>>>;
  localPolicies: Readonly<Record<string, Readonly<Record<string, AgentActionPolicy>>>>;
  labels: AgentPermissionsScreenLabels;
  onChangeAppAction: (
    app: AgentConnectedApp,
    action: AgentAppActionPermission,
    nextPolicy: AgentActionPolicy,
  ) => void;
  onClearFocusApp: () => void;
}

export const AgentPermissionsMatrixSection = (props: AgentPermissionsMatrixSectionProps) => (
  <section data-slot="agent-permissions-matrix" className={agentPermissionsCardClass}>
    <div className="flex flex-wrap items-start justify-between gap-2">
      <div className="flex flex-col gap-0.5">
        <div className="flex flex-wrap items-center gap-2">
          <h2 className="m-0 text-xs font-semibold text-foreground">
            {props.labels.matrixHeading}
          </h2>
          {props.focusedAppName && (
            <span className="rounded-[5px] bg-info/12 px-1.5 py-0.5 text-[11px] font-medium text-info">
              {props.labels.matrixFilteredBadge(props.focusedAppName)}
            </span>
          )}
        </div>
        <p className="m-0 text-[11px] text-muted-foreground">{props.labels.matrixSubtitle}</p>
      </div>
      {props.focusedAppName && (
        <button
          type="button"
          onClick={props.onClearFocusApp}
          className={agentPermissionsGhostBtnClass}
        >
          {props.labels.showAllAppsAction}
        </button>
      )}
    </div>
    <div className="flex flex-col border-t border-border/60 bg-card">
      {props.apps.map((app) => (
        <AgentAppMatrixCard
          key={app.id}
          app={app}
          controlledPolicies={props.controlledPolicies}
          localPolicies={props.localPolicies}
          labels={props.labels}
          onChangeAppAction={props.onChangeAppAction}
        />
      ))}
    </div>
  </section>
);
