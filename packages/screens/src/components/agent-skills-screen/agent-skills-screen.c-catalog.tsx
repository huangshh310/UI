"use client";

import { Check, Download, Shield, Zap } from "lucide-react";
import {
  formatAgentSkillsCount,
  isSkillEnabled,
  isSkillInstalled,
} from "./agent-skills-screen.a-model.js";
import type {
  AgentSkillItem,
  AgentSkillsScreenLabels,
  AgentSkillsTab,
} from "./agent-skills-screen.types.js";
import {
  agentSkillsCardVariants,
  agentSkillsPrimaryBtnClass,
  agentSkillsScrollClass,
  agentSkillsSwitchThumbVariants,
  agentSkillsSwitchTrackVariants,
} from "./agent-skills-screen.variants.js";

const SKILL_ICON_TONES = [
  "bg-signal/12 text-signal",
  "bg-info/12 text-info",
  "bg-success/12 text-success",
  "bg-warning/14 text-warning",
] as const;

const resolveSkillIconTone = (id: string): string => {
  let hash = 0;
  for (let i = 0; i < id.length; i += 1) {
    hash = (hash + id.charCodeAt(i)) % SKILL_ICON_TONES.length;
  }
  return SKILL_ICON_TONES[hash] ?? SKILL_ICON_TONES[0];
};

const AgentSkillSwitchControl = ({
  skill,
  enabled,
  labels,
  onToggleSkill,
}: {
  skill: AgentSkillItem;
  enabled: boolean;
  labels: AgentSkillsScreenLabels;
  onToggleSkill: (skill: AgentSkillItem, nextEnabled: boolean) => void;
}) => (
  <div className="flex shrink-0 items-center gap-2">
    <span className="text-[11px] text-muted-foreground">
      {enabled ? labels.enabledLabel : labels.disabledLabel}
    </span>
    <button
      type="button"
      role="switch"
      aria-checked={enabled}
      aria-label={labels.toggleSkillAriaLabel(skill.name)}
      onClick={() => onToggleSkill(skill, !enabled)}
      className={agentSkillsSwitchTrackVariants({ checked: enabled })}
    >
      <span className={agentSkillsSwitchThumbVariants({ checked: enabled })} />
    </button>
  </div>
);

const AgentSkillInstallButton = ({
  skill,
  installed,
  labels,
  onInstallSkill,
}: {
  skill: AgentSkillItem;
  installed: boolean;
  labels: AgentSkillsScreenLabels;
  onInstallSkill: (skill: AgentSkillItem) => void;
}) => (
  <button
    type="button"
    disabled={installed}
    aria-label={labels.installSkillAriaLabel(skill.name)}
    onClick={() => onInstallSkill(skill)}
    className={agentSkillsPrimaryBtnClass}
  >
    {installed ? (
      <Check className="size-3" aria-hidden="true" />
    ) : (
      <Download className="size-3" aria-hidden="true" />
    )}
    <span>{installed ? labels.installedActionLabel : labels.installAction}</span>
  </button>
);

const AgentSkillCardSummaryButton = ({
  skill,
  selected,
  labels,
  onSelectSkill,
}: {
  skill: AgentSkillItem;
  selected: boolean;
  labels: AgentSkillsScreenLabels;
  onSelectSkill: (skill: AgentSkillItem) => void;
}) => {
  const monogram = skill.monogram ?? skill.name.slice(0, 1).toUpperCase();
  const iconTone = resolveSkillIconTone(skill.id);
  return (
    <button
      type="button"
      aria-pressed={selected}
      aria-label={labels.selectSkillAriaLabel(skill.name)}
      onClick={() => onSelectSkill(skill)}
      className="flex min-w-0 flex-1 cursor-pointer appearance-none flex-col gap-2 border-0 bg-transparent p-0 text-left outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring"
    >
      <div className="flex items-start gap-2.5">
        <span
          className={`inline-flex size-7 shrink-0 items-center justify-center rounded-lg font-mono text-[11px] font-semibold ${iconTone}`}
        >
          {monogram}
        </span>
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-1.5">
            <h2 className="m-0 truncate text-[13px] font-semibold text-foreground">{skill.name}</h2>
            {skill.version && (
              <span className="rounded-[5px] bg-secondary/75 px-1.5 py-0.5 font-mono text-[10px] leading-none text-muted-foreground tabular-nums">
                v{skill.version}
              </span>
            )}
          </div>
          <span className="mt-1 inline-flex rounded-[5px] bg-secondary/80 px-1.5 py-0.5 text-[10px] leading-none font-medium text-muted-foreground">
            {skill.category}
          </span>
        </div>
      </div>
      <p className="m-0 text-xs leading-relaxed text-muted-foreground">{skill.description}</p>
    </button>
  );
};

const AgentSkillCardFooter = ({
  skill,
  activeTab,
  labels,
  formatValue,
}: {
  skill: AgentSkillItem;
  activeTab: AgentSkillsTab;
  labels: AgentSkillsScreenLabels;
  formatValue?: (val: number) => string;
}) => {
  const runCount = skill.recentRuns?.length ?? 0;
  return (
    <div className="flex flex-wrap items-center justify-between gap-2 border-t border-border/50 pt-2 text-[10.5px] text-muted-foreground">
      <span className="inline-flex items-center gap-1 rounded-[5px] bg-secondary/70 px-1.5 py-0.5 font-mono text-foreground/80 tabular-nums">
        <Shield className="size-3 shrink-0 text-muted-foreground" aria-hidden="true" />
        <span>
          {labels.permissionsCountLabel(
            formatAgentSkillsCount(skill.permissions.length, formatValue),
          )}
        </span>
      </span>
      {skill.triggers[0] && (
        <span className="inline-flex max-w-[220px] items-center gap-1 truncate">
          <Zap className="size-3 shrink-0 text-signal" aria-hidden="true" />
          <span className="truncate">{skill.triggers[0]}</span>
        </span>
      )}
      {activeTab === "installed" && (
        <span className="rounded-[5px] bg-secondary/70 px-1.5 py-0.5 font-mono tabular-nums">
          {labels.runsCountLabel(formatAgentSkillsCount(runCount, formatValue))}
        </span>
      )}
    </div>
  );
};

interface AgentSkillCardProps {
  skill: AgentSkillItem;
  activeTab: AgentSkillsTab;
  selected: boolean;
  installed: boolean;
  enabled: boolean;
  labels: AgentSkillsScreenLabels;
  formatValue?: (val: number) => string;
  onSelectSkill: (skill: AgentSkillItem) => void;
  onToggleSkill: (skill: AgentSkillItem, nextEnabled: boolean) => void;
  onInstallSkill: (skill: AgentSkillItem) => void;
}

const AgentSkillCard = (props: AgentSkillCardProps) => (
  <article
    data-slot="agent-skills-card"
    data-skill-id={props.skill.id}
    className={agentSkillsCardVariants({ selected: props.selected })}
  >
    <div className="flex items-start justify-between gap-3">
      <AgentSkillCardSummaryButton
        skill={props.skill}
        selected={props.selected}
        labels={props.labels}
        onSelectSkill={props.onSelectSkill}
      />
      {props.activeTab === "installed" ? (
        <AgentSkillSwitchControl
          skill={props.skill}
          enabled={props.enabled}
          labels={props.labels}
          onToggleSkill={props.onToggleSkill}
        />
      ) : (
        <AgentSkillInstallButton
          skill={props.skill}
          installed={props.installed}
          labels={props.labels}
          onInstallSkill={props.onInstallSkill}
        />
      )}
    </div>
    <AgentSkillCardFooter
      skill={props.skill}
      activeTab={props.activeTab}
      labels={props.labels}
      formatValue={props.formatValue}
    />
  </article>
);

export interface AgentSkillsCatalogProps {
  panelId: string;
  activeTab: AgentSkillsTab;
  skills: readonly AgentSkillItem[];
  selectedSkillId: string | null;
  controlledInstalledIds?: readonly string[];
  localInstalledIds: readonly string[];
  controlledEnabledMap?: Readonly<Record<string, boolean>>;
  localEnabledMap: Readonly<Record<string, boolean>>;
  labels: AgentSkillsScreenLabels;
  formatValue?: (val: number) => string;
  onSelectSkill: (skill: AgentSkillItem) => void;
  onToggleSkill: (skill: AgentSkillItem, nextEnabled: boolean) => void;
  onInstallSkill: (skill: AgentSkillItem) => void;
}

export const AgentSkillsCatalog = (props: AgentSkillsCatalogProps) => (
  <div
    id={props.panelId}
    role="tabpanel"
    data-slot="agent-skills-catalog"
    // oxlint-disable-next-line jsx-a11y/no-noninteractive-tabindex
    tabIndex={0}
    className={agentSkillsScrollClass}
  >
    {props.skills.length === 0 ? (
      <p className="m-0 rounded-xl bg-card p-6 text-center text-xs text-muted-foreground shadow-[0_0_0_0.5px_var(--ui-border)]">
        {props.labels.noMatchingSkills}
      </p>
    ) : (
      <div className="grid grid-cols-1 gap-3 @[640px]:grid-cols-2">
        {props.skills.map((skill) => (
          <AgentSkillCard
            key={skill.id}
            skill={skill}
            activeTab={props.activeTab}
            selected={props.selectedSkillId === skill.id}
            installed={isSkillInstalled(
              skill,
              props.controlledInstalledIds,
              props.localInstalledIds,
            )}
            enabled={isSkillEnabled(skill, props.controlledEnabledMap, props.localEnabledMap)}
            labels={props.labels}
            formatValue={props.formatValue}
            onSelectSkill={props.onSelectSkill}
            onToggleSkill={props.onToggleSkill}
            onInstallSkill={props.onInstallSkill}
          />
        ))}
      </div>
    )}
  </div>
);
