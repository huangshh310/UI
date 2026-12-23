"use client";

import { cn } from "@matt-ui/utils";
import { CheckCircle2, CircleSlash, Clock, GitBranch, Loader2, Terminal } from "lucide-react";
import {
  computeInvestigationCurve,
  formatInvestigationNumber,
  getInvestigationPhaseLabel,
  getInvestigationStepStatusLabel,
  type InvestigationEdge,
  type PositionedInvestigationStep,
} from "./agent-investigation-screen.a-model.js";
import type {
  AgentInvestigationScreenLabels,
  AgentInvestigationStep,
  AgentInvestigationStepStatus,
} from "./agent-investigation-screen.types.js";
import {
  agentInvestigationCardClass,
  agentInvestigationNodeVariants,
  agentInvestigationStepStatusVariants,
} from "./agent-investigation-screen.variants.js";

const resolveInvestigationEdgeStyle = (
  sourceStatus: AgentInvestigationStepStatus,
  targetStatus: AgentInvestigationStepStatus,
): { stroke: string; strokeWidth: number; dashed: boolean } => {
  if (sourceStatus === "ruled-out" || targetStatus === "ruled-out") {
    return { stroke: "var(--ui-input)", strokeWidth: 1.5, dashed: true };
  }
  if (targetStatus === "confirmed") {
    return { stroke: "var(--ui-primary)", strokeWidth: 2, dashed: false };
  }
  if (targetStatus === "running") {
    return { stroke: "var(--ui-warning)", strokeWidth: 1.75, dashed: false };
  }
  return { stroke: "var(--ui-border)", strokeWidth: 1.5, dashed: false };
};

const InvestigationStepStatusIcon = ({ status }: { status: AgentInvestigationStepStatus }) => {
  if (status === "confirmed")
    return <CheckCircle2 className="size-3 shrink-0" aria-hidden="true" />;
  if (status === "ruled-out") return <CircleSlash className="size-3 shrink-0" aria-hidden="true" />;
  if (status === "running") {
    return (
      <Loader2
        className="size-3 shrink-0 animate-spin motion-reduce:animate-none"
        aria-hidden="true"
      />
    );
  }
  return <Clock className="size-3 shrink-0" aria-hidden="true" />;
};

const InvestigationEdgesSvg = (p: {
  positioned: readonly PositionedInvestigationStep[];
  edges: readonly InvestigationEdge[];
  width: number;
  height: number;
}) => {
  const byId = new Map(p.positioned.map((item) => [item.step.id, item]));
  return (
    <svg
      width={p.width}
      height={p.height}
      aria-hidden="true"
      data-slot="agent-investigation-edges"
      className="pointer-events-none absolute inset-0 overflow-visible"
    >
      {p.edges.map((edge) => {
        const source = byId.get(edge.sourceId);
        const target = byId.get(edge.targetId);
        if (!source || !target) return null;
        const curve = computeInvestigationCurve(source, target);
        const style = resolveInvestigationEdgeStyle(source.step.status, target.step.status);
        return (
          <g key={edge.id}>
            <path
              d={curve.path}
              fill="none"
              stroke={style.stroke}
              strokeWidth={style.strokeWidth}
              strokeLinecap="round"
              strokeDasharray={style.dashed ? "5 4" : undefined}
            />
            <circle cx={curve.startX} cy={curve.startY} r={3} fill={style.stroke} />
            <polygon points={curve.arrowPoints} fill={style.stroke} />
          </g>
        );
      })}
    </svg>
  );
};

const InvestigationStepNodeTop = (p: {
  step: AgentInvestigationStep;
  labels: AgentInvestigationScreenLabels;
}) => (
  <div className="flex w-full items-center justify-between gap-1.5">
    <span className="inline-flex min-w-0 items-center gap-1 text-[10px] font-medium text-muted-foreground">
      <GitBranch className="size-3 shrink-0 text-info" aria-hidden="true" />
      <span className="truncate">
        {p.step.branchLabel ?? getInvestigationPhaseLabel(p.step.phase, p.labels)}
      </span>
    </span>
    <span className={agentInvestigationStepStatusVariants({ status: p.step.status })}>
      <InvestigationStepStatusIcon status={p.step.status} />
      <span>{getInvestigationStepStatusLabel(p.step.status, p.labels)}</span>
    </span>
  </div>
);

const InvestigationStepNodeCard = (p: {
  item: PositionedInvestigationStep;
  selected: boolean;
  labels: AgentInvestigationScreenLabels;
  formatValue?: (val: number) => string;
  onSelectStep: (step: AgentInvestigationStep) => void;
}) => {
  const { step } = p.item;
  return (
    <button
      type="button"
      data-slot="agent-investigation-step-node"
      data-step-id={step.id}
      data-phase={step.phase}
      data-status={step.status}
      aria-pressed={p.selected}
      onClick={() => p.onSelectStep(step)}
      style={{ left: p.item.x, top: p.item.y }}
      className={cn(
        "absolute",
        agentInvestigationNodeVariants({ selected: p.selected, status: step.status }),
      )}
    >
      <InvestigationStepNodeTop step={step} labels={p.labels} />
      <div className="min-w-0">
        <span className="block truncate text-xs font-semibold text-foreground">{step.title}</span>
        <span className="mt-0.5 block truncate text-[11px] text-muted-foreground">
          {step.summary}
        </span>
      </div>
      <div className="flex w-full items-center justify-between gap-2 text-[10px] text-muted-foreground">
        <span className="truncate font-mono">{step.agentName}</span>
        {step.durationMs !== undefined && (
          <span className="shrink-0 font-mono tabular-nums">
            {p.labels.durationMsLabel(formatInvestigationNumber(step.durationMs, p.formatValue))}
          </span>
        )}
      </div>
    </button>
  );
};

const InvestigationStepExtras = ({
  step,
  labels,
}: {
  step: AgentInvestigationStep;
  labels: AgentInvestigationScreenLabels;
}) => (
  <>
    {step.evidence && step.evidence.length > 0 && (
      <div className="flex flex-col gap-1">
        <span className="text-[11px] font-medium text-muted-foreground">
          {labels.evidenceHeading}
        </span>
        <ul className="m-0 list-none divide-y divide-border/50 rounded-lg bg-secondary/45 px-3 py-1 pl-3 text-xs text-foreground shadow-[0_0_0_0.5px_var(--ui-border)]">
          {step.evidence.map((line) => (
            <li key={line} className="py-1.5 font-mono text-[11px] leading-relaxed">
              {line}
            </li>
          ))}
        </ul>
      </div>
    )}
    {step.queryPreview && (
      <div className="flex flex-col gap-1">
        <span className="inline-flex items-center gap-1 text-[11px] font-medium text-muted-foreground">
          <Terminal className="size-3" aria-hidden="true" />
          <span>{labels.queryHeading}</span>
        </span>
        <pre className="m-0 overflow-x-auto rounded-lg bg-secondary/45 px-3 py-2 font-mono text-[11px] leading-relaxed text-foreground shadow-[0_0_0_0.5px_var(--ui-border)]">
          {step.queryPreview}
        </pre>
      </div>
    )}
  </>
);

const InvestigationStepDetailCard = ({
  step,
  labels,
  formatValue,
}: {
  step: AgentInvestigationStep | null;
  labels: AgentInvestigationScreenLabels;
  formatValue?: (val: number) => string;
}) => {
  if (!step) {
    return (
      <p className="m-0 rounded-xl bg-card p-3.5 text-xs text-muted-foreground shadow-[0_0_0_0.5px_var(--ui-border)]">
        {labels.stepDetailEmptyHint}
      </p>
    );
  }
  return (
    <div
      data-slot="agent-investigation-step-detail"
      className="flex flex-col gap-2.5 rounded-xl bg-card p-3.5 shadow-[0_0_0_0.5px_var(--ui-border)]"
    >
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border/50 pb-2">
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs font-semibold text-foreground">{labels.stepDetailHeading}</span>
          <span className="rounded-[5px] bg-secondary px-1.5 py-0.5 text-[11px] font-medium text-foreground">
            {step.title}
          </span>
          <span className={agentInvestigationStepStatusVariants({ status: step.status })}>
            {getInvestigationStepStatusLabel(step.status, labels)}
          </span>
        </div>
        <div className="flex flex-wrap items-center gap-2 font-mono text-[11px] text-muted-foreground tabular-nums">
          <span>{step.model ? `${step.agentName} · ${step.model}` : step.agentName}</span>
          {step.confidencePercent !== undefined && (
            <span>{labels.confidencePrefix(String(Math.round(step.confidencePercent)))}</span>
          )}
          {step.durationMs !== undefined && (
            <span>
              {labels.durationMsLabel(formatInvestigationNumber(step.durationMs, formatValue))}
            </span>
          )}
        </div>
      </div>
      <p className="m-0 text-xs leading-relaxed text-foreground">{step.summary}</p>
      <InvestigationStepExtras step={step} labels={labels} />
    </div>
  );
};

export interface AgentInvestigationGraphProps {
  regionLabel: string;
  positioned: readonly PositionedInvestigationStep[];
  edges: readonly InvestigationEdge[];
  width: number;
  height: number;
  selectedStep: AgentInvestigationStep | null;
  labels: AgentInvestigationScreenLabels;
  formatValue?: (val: number) => string;
  onSelectStep: (step: AgentInvestigationStep) => void;
}

export const AgentInvestigationGraph = (props: AgentInvestigationGraphProps) => (
  <section
    aria-label={props.regionLabel}
    data-slot="agent-investigation-graph"
    className={agentInvestigationCardClass}
  >
    <div className="flex flex-col gap-0.5 border-b border-border/50 pb-2.5">
      <h2 className="m-0 text-[13px] font-semibold text-foreground">{props.labels.graphHeading}</h2>
      <p className="m-0 text-[11px] text-muted-foreground">{props.labels.graphSubtitle}</p>
    </div>
    <div
      // oxlint-disable-next-line jsx-a11y/no-noninteractive-tabindex
      tabIndex={0}
      className="overflow-x-auto rounded-xl bg-card shadow-[0_0_0_0.5px_var(--ui-border)] outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring"
    >
      <div
        className="relative"
        style={{
          width: props.width,
          height: props.height,
          backgroundImage: "radial-gradient(circle, var(--ui-border) 1px, transparent 1px)",
          backgroundSize: "18px 18px",
        }}
      >
        <InvestigationEdgesSvg
          positioned={props.positioned}
          edges={props.edges}
          width={props.width}
          height={props.height}
        />
        {props.positioned.map((item) => (
          <InvestigationStepNodeCard
            key={item.step.id}
            item={item}
            selected={item.step.id === props.selectedStep?.id}
            labels={props.labels}
            formatValue={props.formatValue}
            onSelectStep={props.onSelectStep}
          />
        ))}
      </div>
    </div>
    <InvestigationStepDetailCard
      step={props.selectedStep}
      labels={props.labels}
      formatValue={props.formatValue}
    />
  </section>
);
