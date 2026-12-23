"use client";

import { Check, Gauge, ShieldCheck, Zap } from "lucide-react";
import { useId } from "react";
import type {
  AgentAutonomyLevel,
  AgentAutonomyOption,
  AgentPermissionsScreenLabels,
} from "./agent-permissions-screen.types.js";
import {
  agentPermissionsAutonomyCardVariants,
  agentPermissionsHeaderClass,
} from "./agent-permissions-screen.variants.js";

const AutonomyOptionIcon = ({ level }: { level: AgentAutonomyLevel }) => {
  if (level === "careful") return <ShieldCheck className="size-4 text-info" aria-hidden="true" />;
  if (level === "balanced") return <Gauge className="size-4 text-success" aria-hidden="true" />;
  return <Zap className="size-4 text-warning" aria-hidden="true" />;
};

const AgentAutonomyCardHeading = ({
  option,
  selected,
}: {
  option: AgentAutonomyOption;
  selected: boolean;
}) => (
  <div className="flex items-center justify-between gap-2">
    <div className="flex items-center gap-1.5">
      <span className="inline-flex size-6 shrink-0 items-center justify-center rounded-[5px] bg-secondary">
        <AutonomyOptionIcon level={option.level} />
      </span>
      <span className="text-xs font-semibold text-foreground">{option.title}</span>
      <span className="rounded-[5px] bg-secondary px-1.5 py-0.5 font-mono text-[10px] font-medium text-muted-foreground">
        {option.badge}
      </span>
    </div>
    <span
      aria-hidden="true"
      className={`inline-flex size-4 shrink-0 items-center justify-center rounded-full ${
        selected
          ? "bg-primary text-primary-foreground"
          : "bg-card shadow-[0_0_0_0.5px_var(--ui-border-strong)]"
      }`}
    >
      {selected && <Check className="size-2.5" />}
    </span>
  </div>
);

const AgentAutonomyRadioCard = ({
  groupName,
  option,
  selected,
  onSelect,
}: {
  groupName: string;
  option: AgentAutonomyOption;
  selected: boolean;
  onSelect: (level: AgentAutonomyLevel) => void;
}) => (
  <label
    data-slot="agent-permissions-autonomy-card"
    data-level={option.level}
    data-selected={selected ? "true" : "false"}
    className={agentPermissionsAutonomyCardVariants({ selected })}
  >
    <input
      type="radio"
      name={groupName}
      value={option.level}
      checked={selected}
      onChange={() => onSelect(option.level)}
      className="sr-only"
    />
    <AgentAutonomyCardHeading option={option} selected={selected} />
    <p className="m-0 text-[11px] leading-relaxed text-muted-foreground">{option.description}</p>
    {option.behaviorSummary && (
      <span className="rounded-[5px] bg-secondary/60 px-2 py-0.5 text-[11px] font-medium text-foreground">
        {option.behaviorSummary}
      </span>
    )}
  </label>
);

export interface AgentPermissionsAutonomyHeaderProps {
  title?: string;
  subtitle?: string;
  workspaceName?: string;
  autonomy: AgentAutonomyLevel;
  options: readonly AgentAutonomyOption[];
  labels: AgentPermissionsScreenLabels;
  onChangeAutonomy: (level: AgentAutonomyLevel) => void;
}

export const AgentPermissionsAutonomyHeader = (props: AgentPermissionsAutonomyHeaderProps) => {
  const groupName = useId();

  return (
    <header data-slot="agent-permissions-header" className={agentPermissionsHeaderClass}>
      <div className="flex min-h-10 flex-wrap items-center justify-between gap-2 border-b border-border/60 bg-card px-4 py-1.5">
        <div className="flex min-w-0 items-center gap-2">
          <h2 className="m-0 truncate text-[13px] font-semibold tracking-tight text-foreground">
            {props.title ?? props.labels.defaultTitle}
          </h2>
          {props.workspaceName && (
            <span className="rounded-[5px] bg-secondary px-1.5 py-0.5 font-mono text-[11px] font-medium text-muted-foreground">
              {props.workspaceName}
            </span>
          )}
        </div>
        <p className="m-0 hidden truncate text-[11px] text-muted-foreground @[720px]:block">
          {props.subtitle ?? props.labels.defaultSubtitle}
        </p>
      </div>
      <fieldset className="m-0 border-0 border-b border-border/60 bg-card px-4 py-3">
        <legend className="mb-2 text-xs font-semibold text-foreground">
          {props.labels.autonomyLegend}
        </legend>
        <div className="grid grid-cols-1 gap-2.5 @[720px]:grid-cols-3">
          {props.options.map((option) => (
            <AgentAutonomyRadioCard
              key={option.level}
              groupName={groupName}
              option={option}
              selected={props.autonomy === option.level}
              onSelect={props.onChangeAutonomy}
            />
          ))}
        </div>
      </fieldset>
    </header>
  );
};
