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
    <div className="flex items-center gap-2">
      <span className="inline-flex size-7 shrink-0 items-center justify-center rounded-lg bg-secondary">
        <AutonomyOptionIcon level={option.level} />
      </span>
      <span className="text-sm font-semibold text-foreground">{option.title}</span>
      <span className="rounded-md bg-secondary px-1.5 py-0.5 font-mono text-[10px] font-medium text-muted-foreground">
        {option.badge}
      </span>
    </div>
    <span
      aria-hidden="true"
      className={`inline-flex size-4 shrink-0 items-center justify-center rounded-full border ${
        selected
          ? "border-transparent bg-primary text-primary-foreground shadow-xs"
          : "border-border bg-background"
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
    <p className="m-0 text-xs leading-relaxed text-muted-foreground">{option.description}</p>
    {option.behaviorSummary && (
      <span className="rounded-lg bg-card px-2.5 py-1 text-[11px] font-medium text-foreground">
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
      <div className="flex flex-col gap-1">
        <div className="flex flex-wrap items-center gap-2">
          <h2 className="m-0 text-lg font-semibold text-foreground">
            {props.title ?? props.labels.defaultTitle}
          </h2>
          {props.workspaceName && (
            <span className="rounded-full bg-secondary px-2.5 py-0.5 font-mono text-[11px] font-medium text-foreground">
              {props.workspaceName}
            </span>
          )}
        </div>
        <p className="m-0 text-xs text-muted-foreground">
          {props.subtitle ?? props.labels.defaultSubtitle}
        </p>
      </div>
      <fieldset className="m-0 border-0 p-0">
        <legend className="mb-2 text-xs font-semibold text-foreground">
          {props.labels.autonomyLegend}
        </legend>
        <div className="grid grid-cols-1 gap-3 @[720px]:grid-cols-3">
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
