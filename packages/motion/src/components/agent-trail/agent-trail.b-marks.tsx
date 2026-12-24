"use client";

import {
  ChevronDown,
  CircleDot,
  Code2,
  FileText,
  GitBranch,
  Play,
  Search,
  ShieldCheck,
  Sparkles,
  Terminal,
  type LucideIcon,
} from "lucide-react";
import type { ReactNode } from "react";
import { formatTrailLiveClock, formatTrailMs } from "./agent-trail.a-model.js";
import type {
  AgentTrailLabels,
  AgentTrailStep,
  TrailHeaderProps,
  TrailStatusMarkProps,
  TrailStepMetaProps,
  TrailToolChipProps,
  TrailToolKind,
} from "./agent-trail.types.js";
import { AT_CLS } from "./agent-trail.variants.js";

const TOOL_ICON_MAP: Record<TrailToolKind, LucideIcon> = {
  ticket: CircleDot,
  preview: Play,
  repo: GitBranch,
  docs: FileText,
  terminal: Terminal,
  search: Search,
  code: Code2,
  check: ShieldCheck,
};

const FILLED_MARK_SPECS = {
  done: {
    slot: "at-mark-done",
    bg: "var(--ui-info-soft)",
    stroke: "var(--ui-trail)",
    d: "M5 8.2L7.1 10.3L11.2 6",
  },
  waiting: {
    slot: "at-mark-waiting",
    bg: "var(--ui-warning-soft)",
    stroke: "var(--ui-warning)",
    d: "M6.4 5.5V10.5M9.6 5.5V10.5",
  },
  failed: {
    slot: "at-mark-failed",
    bg: "var(--ui-destructive-soft)",
    stroke: "var(--ui-destructive)",
    d: "M5.6 5.6L10.4 10.4M10.4 5.6L5.6 10.4",
  },
  declined: {
    slot: "at-mark-declined",
    bg: "var(--ui-secondary)",
    stroke: "var(--ui-muted-foreground)",
    d: "M5.5 8H10.5",
  },
} as const;

export function TrailHeader({ title, agent, done, total }: TrailHeaderProps) {
  return (
    <header data-slot="at-header" className={AT_CLS.header}>
      <h2 className={AT_CLS.headerTitle}>{title}</h2>
      <div className="flex shrink-0 items-center gap-2">
        {agent ? (
          <span data-slot="at-agent-pill" className={AT_CLS.agentPill}>
            <span className="inline-flex size-3 shrink-0 items-center justify-center text-trail-strong">
              {agent.icon ?? <Sparkles size={12} strokeWidth={2} aria-hidden="true" />}
            </span>
            <span>{agent.name}</span>
          </span>
        ) : null}
        <output data-slot="at-counter" className={AT_CLS.counter}>
          {done}/{total}
        </output>
      </div>
    </header>
  );
}

function StatusSvg({ slot, children }: { slot: string; children: ReactNode }) {
  return (
    <svg
      data-slot={slot}
      width={16}
      height={16}
      viewBox="0 0 16 16"
      fill="none"
      aria-hidden="true"
      className="relative z-10 shrink-0"
    >
      {children}
    </svg>
  );
}

function StatusRunningMark() {
  return (
    <StatusSvg slot="at-mark-running">
      <circle cx="8" cy="8" r="7" fill="var(--ui-card)" />
      <circle
        cx="8"
        cy="8"
        r="6.25"
        stroke="var(--ui-trail)"
        strokeOpacity="0.22"
        strokeWidth="1.5"
      />
      <path
        data-slot="at-spinner"
        d="M8 1.75A6.25 6.25 0 0 1 14.25 8"
        stroke="var(--ui-trail)"
        strokeWidth="1.6"
        strokeLinecap="round"
      />
    </StatusSvg>
  );
}

export function TrailStatusMark({ state, gate }: TrailStatusMarkProps) {
  if (state === "running") return <StatusRunningMark />;
  if (state === "pending") {
    return (
      <StatusSvg slot={gate ? "at-mark-gate" : "at-mark-pending"}>
        <circle
          cx="8"
          cy="8"
          r="6.25"
          fill="var(--ui-card)"
          stroke={gate ? "var(--ui-palette-orange)" : "var(--ui-border-strong)"}
          strokeWidth="1.5"
          strokeDasharray={gate ? "2.4 2.5" : undefined}
          strokeLinecap={gate ? "round" : undefined}
        />
      </StatusSvg>
    );
  }
  const spec = FILLED_MARK_SPECS[state];
  return (
    <StatusSvg slot={spec.slot}>
      <circle cx="8" cy="8" r="8" fill={spec.bg} />
      <path
        d={spec.d}
        stroke={spec.stroke}
        strokeWidth="1.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </StatusSvg>
  );
}

export function TrailToolChip({ tool, toolKind, icon, pending }: TrailToolChipProps) {
  const Icon = toolKind ? TOOL_ICON_MAP[toolKind] : Terminal;
  return (
    <span
      data-slot="at-tool-chip"
      title={tool}
      className={pending ? `${AT_CLS.toolChip} opacity-55` : AT_CLS.toolChip}
    >
      {icon ?? <Icon size={11} strokeWidth={1.9} aria-hidden="true" />}
    </span>
  );
}

function WaitingGateTrigger({
  label,
  drawerOpen,
  gateBtnRef,
  onToggleDrawer,
}: {
  label: string;
  drawerOpen: boolean;
  gateBtnRef: TrailStepMetaProps["gateBtnRef"];
  onToggleDrawer: () => void;
}) {
  const chevronCls = drawerOpen
    ? "rotate-180 transition-transform duration-(--ui-duration-fast) motion-reduce:transition-none"
    : "transition-transform duration-(--ui-duration-fast) motion-reduce:transition-none";
  return (
    <button
      ref={gateBtnRef}
      type="button"
      data-slot="at-gate-trigger"
      aria-expanded={drawerOpen}
      onClick={onToggleDrawer}
      className={AT_CLS.gateWaitingBtn}
    >
      <span>{label}</span>
      <ChevronDown size={11} strokeWidth={2.2} aria-hidden="true" className={chevronCls} />
    </button>
  );
}

function PassiveStepMeta({ step, labels }: { step: AgentTrailStep; labels: AgentTrailLabels }) {
  if (step.state === "pending" && step.gate) {
    return (
      <span data-slot="at-gate-badge" className={AT_CLS.gatePendingBadge}>
        {labels.gatePending}
      </span>
    );
  }
  if (step.state === "failed") {
    return (
      <span data-slot="at-failed-badge" className={AT_CLS.failedBadge}>
        {labels.failed}
      </span>
    );
  }
  if (step.state === "declined") {
    return <span className={AT_CLS.duration}>{labels.declined}</span>;
  }
  return null;
}

export function TrailStepMeta({
  step,
  liveTick,
  drawerOpen,
  labels,
  gateBtnRef,
  onToggleDrawer,
}: TrailStepMetaProps) {
  if (step.state === "done") {
    const label = formatTrailMs(step.ms, step.duration);
    return label ? (
      <span data-slot="at-duration" className={AT_CLS.duration}>
        {label}
      </span>
    ) : null;
  }
  if (step.state === "running") {
    return (
      <span className="flex shrink-0 items-center gap-1.5">
        <span data-slot="at-shimmer" className={AT_CLS.runningVerb}>
          {step.statusText ?? labels.runningVerb}
        </span>
        <span data-slot="at-live-clock" className={AT_CLS.duration}>
          {step.duration ?? formatTrailLiveClock(step.ms, liveTick)}
        </span>
      </span>
    );
  }
  if (step.state === "waiting") {
    return (
      <WaitingGateTrigger
        label={labels.gateWaiting}
        drawerOpen={drawerOpen}
        gateBtnRef={gateBtnRef}
        onToggleDrawer={onToggleDrawer}
      />
    );
  }
  return <PassiveStepMeta step={step} labels={labels} />;
}
