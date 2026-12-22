"use client";

import { Check, Clock, Download, Package, Shield, X, Zap } from "lucide-react";
import { useId } from "react";
import { getSkillRiskLabel, getSkillRunStatusLabel } from "./agent-skills-screen.a-model.js";
import type { AgentSkillItem, AgentSkillsScreenLabels } from "./agent-skills-screen.types.js";
import {
  agentSkillsPrimaryBtnClass,
  agentSkillsRiskBadgeVariants,
  agentSkillsRunStatusVariants,
  agentSkillsSecondaryBtnClass,
  agentSkillsSwitchThumbVariants,
  agentSkillsSwitchTrackVariants,
} from "./agent-skills-screen.variants.js";

const AgentSkillTriggersSection = ({
  triggers,
  labels,
}: {
  triggers: readonly string[];
  labels: AgentSkillsScreenLabels;
}) => (
  <section className="flex flex-col gap-2 rounded-xl border border-border bg-background p-3">
    <div className="flex items-center gap-1.5 text-xs font-semibold text-foreground">
      <Zap className="size-3.5 text-info" aria-hidden="true" />
      <h3>{labels.triggersHeading}</h3>
    </div>
    <p className="m-0 text-[11px] text-muted-foreground">{labels.triggersSubtitle}</p>
    <ul className="m-0 flex list-none flex-col gap-1.5 p-0">
      {triggers.map((trigger) => (
        <li
          key={trigger}
          className="rounded-lg border border-border bg-card px-2.5 py-2 text-xs leading-snug text-foreground"
        >
          {trigger}
        </li>
      ))}
    </ul>
  </section>
);

const AgentSkillDependenciesBlock = ({
  dependencies,
  labels,
}: {
  dependencies?: readonly string[];
  labels: AgentSkillsScreenLabels;
}) => (
  <div className="border-t border-border pt-2.5">
    <div className="mb-1.5 flex items-center gap-1.5 text-[11px] font-semibold text-foreground">
      <Package className="size-3 text-muted-foreground" aria-hidden="true" />
      <span>{labels.dependenciesHeading}</span>
    </div>
    {dependencies && dependencies.length > 0 ? (
      <div className="flex flex-wrap gap-1.5">
        {dependencies.map((dep) => (
          <span
            key={dep}
            className="rounded-md bg-secondary px-2 py-0.5 font-mono text-[11px] text-foreground"
          >
            {dep}
          </span>
        ))}
      </div>
    ) : (
      <p className="m-0 text-[11px] text-muted-foreground">{labels.emptyDependenciesHint}</p>
    )}
  </div>
);

const AgentSkillPermissionsSection = ({
  skill,
  labels,
}: {
  skill: AgentSkillItem;
  labels: AgentSkillsScreenLabels;
}) => (
  <section className="flex flex-col gap-2.5 rounded-xl border border-border bg-background p-3">
    <div className="flex items-center gap-1.5 text-xs font-semibold text-foreground">
      <Shield className="size-3.5 text-warning" aria-hidden="true" />
      <h3>{labels.permissionsHeading}</h3>
    </div>
    <ul className="m-0 flex list-none flex-col gap-1.5 p-0">
      {skill.permissions.map((perm) => (
        <li
          key={perm.id}
          className="flex items-center justify-between gap-2 rounded-lg border border-border bg-card px-2.5 py-2"
        >
          <div className="min-w-0">
            <div className="text-xs font-medium text-foreground">{perm.name}</div>
            {perm.scope && <div className="text-[11px] text-muted-foreground">{perm.scope}</div>}
          </div>
          {perm.riskLevel && (
            <span className={agentSkillsRiskBadgeVariants({ risk: perm.riskLevel })}>
              {getSkillRiskLabel(perm.riskLevel, labels)}
            </span>
          )}
        </li>
      ))}
    </ul>
    <AgentSkillDependenciesBlock dependencies={skill.dependencies} labels={labels} />
  </section>
);

const AgentSkillRecentRunsSection = ({
  skill,
  labels,
}: {
  skill: AgentSkillItem;
  labels: AgentSkillsScreenLabels;
}) => {
  const runs = skill.recentRuns ?? [];
  return (
    <section className="flex flex-col gap-2 rounded-xl border border-border bg-background p-3">
      <div className="flex items-center gap-1.5 text-xs font-semibold text-foreground">
        <Clock className="size-3.5 text-muted-foreground" aria-hidden="true" />
        <h3>{labels.recentRunsHeading}</h3>
      </div>
      {runs.length === 0 ? (
        <p className="m-0 text-[11px] text-muted-foreground">{labels.emptyRunsHint}</p>
      ) : (
        <ul className="m-0 flex list-none flex-col gap-1.5 p-0">
          {runs.map((run) => (
            <li
              key={run.id}
              className="flex flex-col gap-1 rounded-lg border border-border bg-card px-2.5 py-2"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="truncate text-xs font-medium text-foreground">{run.summary}</span>
                <span className={agentSkillsRunStatusVariants({ status: run.status })}>
                  {getSkillRunStatusLabel(run.status, labels)}
                </span>
              </div>
              <div className="flex items-center gap-3 font-mono text-[10px] text-muted-foreground tabular-nums">
                <span>{run.timeLabel}</span>
                {run.durationLabel && <span>{run.durationLabel}</span>}
              </div>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
};

interface AgentSkillDrawerStatusBarProps {
  skill: AgentSkillItem;
  installed: boolean;
  enabled: boolean;
  labels: AgentSkillsScreenLabels;
  onToggleSkill: (skill: AgentSkillItem, nextEnabled: boolean) => void;
  onInstallSkill: (skill: AgentSkillItem) => void;
}

const AgentSkillDrawerStatusBar = (props: AgentSkillDrawerStatusBarProps) => (
  <div className="flex items-center justify-between gap-2 rounded-xl border border-border bg-background px-3 py-2.5">
    <div className="min-w-0">
      <div className="text-xs font-medium text-foreground">{props.skill.category}</div>
      {props.skill.author && (
        <div className="truncate text-[11px] text-muted-foreground">{props.skill.author}</div>
      )}
    </div>
    {props.installed ? (
      <div className="flex shrink-0 items-center gap-2">
        <span className="text-[11px] text-muted-foreground">
          {props.enabled ? props.labels.enabledLabel : props.labels.disabledLabel}
        </span>
        <button
          type="button"
          role="switch"
          aria-checked={props.enabled}
          aria-label={props.labels.toggleSkillAriaLabel(props.skill.name)}
          onClick={() => props.onToggleSkill(props.skill, !props.enabled)}
          className={agentSkillsSwitchTrackVariants({ checked: props.enabled })}
        >
          <span className={agentSkillsSwitchThumbVariants({ checked: props.enabled })} />
        </button>
      </div>
    ) : (
      <button
        type="button"
        aria-label={props.labels.installSkillAriaLabel(props.skill.name)}
        onClick={() => props.onInstallSkill(props.skill)}
        className={agentSkillsPrimaryBtnClass}
      >
        <Download className="size-3" aria-hidden="true" />
        <span>{props.labels.installAction}</span>
      </button>
    )}
  </div>
);

const AgentSkillDrawerHeader = ({
  skillName,
  labels,
  onClose,
}: {
  skillName: string;
  labels: AgentSkillsScreenLabels;
  onClose: () => void;
}) => (
  <div className="flex shrink-0 items-center justify-between gap-2 border-b border-border px-4 py-3">
    <div className="min-w-0">
      <p className="m-0 text-[11px] font-medium text-muted-foreground">{labels.drawerHeading}</p>
      <h2 className="m-0 truncate text-sm font-semibold text-foreground">{skillName}</h2>
    </div>
    <button
      type="button"
      aria-label={labels.closeDrawerAriaLabel}
      onClick={onClose}
      className={agentSkillsSecondaryBtnClass}
    >
      <X className="size-3.5" aria-hidden="true" />
    </button>
  </div>
);

export interface AgentSkillsDrawerProps {
  skill: AgentSkillItem | null;
  installed: boolean;
  enabled: boolean;
  labels: AgentSkillsScreenLabels;
  onClose: () => void;
  onToggleSkill: (skill: AgentSkillItem, nextEnabled: boolean) => void;
  onInstallSkill: (skill: AgentSkillItem) => void;
}

export const AgentSkillsDrawer = (props: AgentSkillsDrawerProps) => {
  const drawerId = useId();
  if (!props.skill) return null;

  return (
    <aside
      aria-label={`${props.labels.drawerRegionLabel} (${drawerId})`}
      data-slot="agent-skills-drawer"
      data-skill-id={props.skill.id}
      className="flex min-h-0 flex-col border-t border-border bg-card @[920px]:w-[380px] @[920px]:shrink-0 @[920px]:border-t-0 @[920px]:border-l"
    >
      <AgentSkillDrawerHeader
        skillName={props.skill.name}
        labels={props.labels}
        onClose={props.onClose}
      />
      <div
        // oxlint-disable-next-line jsx-a11y/no-noninteractive-tabindex
        tabIndex={0}
        className="flex min-h-0 flex-1 flex-col gap-3 overflow-y-auto p-4 outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:-outline-offset-2 focus-visible:outline-ring"
      >
        <AgentSkillDrawerStatusBar
          skill={props.skill}
          installed={props.installed}
          enabled={props.enabled}
          labels={props.labels}
          onToggleSkill={props.onToggleSkill}
          onInstallSkill={props.onInstallSkill}
        />
        <p className="m-0 text-xs leading-relaxed text-foreground">{props.skill.description}</p>
        <AgentSkillTriggersSection triggers={props.skill.triggers} labels={props.labels} />
        <AgentSkillPermissionsSection skill={props.skill} labels={props.labels} />
        <AgentSkillRecentRunsSection skill={props.skill} labels={props.labels} />
      </div>
      {props.installed && (
        <div className="flex shrink-0 items-center gap-1.5 border-t border-border bg-background px-4 py-2 text-[11px] text-success">
          <Check className="size-3.5" aria-hidden="true" />
          <span>{props.labels.installedActionLabel}</span>
        </div>
      )}
    </aside>
  );
};
