"use client";

import {
  ArrowDownUp,
  CheckCircle2,
  Clock,
  Globe,
  Hand,
  Keyboard,
  ListChecks,
  MousePointerClick,
} from "lucide-react";
import { normalizeStepProgress } from "./computer-use.a-model.js";
import type {
  ComputerUseControl,
  ComputerUseLabels,
  ComputerUseProgress,
  ComputerUseRenderContext,
  ComputerUseSessionStatus,
  ComputerUseStep,
  ComputerUseStepKind,
} from "./computer-use.types.js";
import { CPU_CLS, cpuActionBtnClass } from "./computer-use.variants.js";

const RING_RADIUS = 5.4;
const RING_CIRCUMFERENCE = 2 * Math.PI * RING_RADIUS;

const STEP_ICON_MAP = {
  open: Globe,
  type: Keyboard,
  click: MousePointerClick,
  select: ListChecks,
  scroll: ArrowDownUp,
  wait: Clock,
  check: CheckCircle2,
} as const;

const RING_STROKE_MAP: Record<ComputerUseSessionStatus, string> = {
  running: "var(--ui-signal)",
  done: "var(--ui-kept, #1f9d5b)",
  failed: "var(--ui-destructive)",
};

function StepKindIcon({ kind = "open" }: { kind?: ComputerUseStepKind }) {
  const Icon = STEP_ICON_MAP[kind] ?? Globe;
  return (
    <span
      data-slot="cpu-step-icon"
      data-kind={kind}
      aria-hidden="true"
      className="inline-flex size-3.5 shrink-0 items-center justify-center text-muted-foreground"
    >
      <Icon size={13} strokeWidth={1.85} />
    </span>
  );
}

function StepProgressRing({
  ratio,
  sessionStatus,
}: {
  ratio: number;
  sessionStatus: ComputerUseSessionStatus;
}) {
  const dashOffset = RING_CIRCUMFERENCE * (1 - ratio);
  return (
    <svg
      width={14}
      height={14}
      viewBox="0 0 14 14"
      aria-hidden="true"
      data-slot="cpu-progress-ring"
      className="block size-[14px] shrink-0"
    >
      <circle
        cx={7}
        cy={7}
        r={RING_RADIUS}
        fill="none"
        stroke="var(--ui-border-strong)"
        strokeWidth={1.6}
      />
      <circle
        cx={7}
        cy={7}
        r={RING_RADIUS}
        fill="none"
        stroke={RING_STROKE_MAP[sessionStatus]}
        strokeWidth={1.6}
        strokeLinecap="round"
        strokeDasharray={RING_CIRCUMFERENCE}
        strokeDashoffset={dashOffset}
        transform="rotate(-90 7 7)"
        className="transition-[stroke-dashoffset] duration-(--ui-duration-normal) motion-reduce:transition-none"
      />
    </svg>
  );
}

interface StepDescriptionProps {
  step?: ComputerUseStep;
  sessionStatus: ComputerUseSessionStatus;
  isYou: boolean;
  labels: ComputerUseLabels;
}

function StepDescription({ step, sessionStatus, isYou, labels }: StepDescriptionProps) {
  if (sessionStatus === "done") {
    return (
      <div className={CPU_CLS.stepContent}>
        <StepKindIcon kind="check" />
        <span data-slot="cpu-step-label" className={CPU_CLS.stepLabel}>
          {labels.allStepsDone}
        </span>
      </div>
    );
  }
  const shimmer = sessionStatus === "running" && !isYou;
  return (
    <div className={CPU_CLS.stepContent}>
      <StepKindIcon kind={step?.kind} />
      <span data-slot={shimmer ? "cpu-shimmer" : "cpu-step-label"} className={CPU_CLS.stepLabel}>
        {step?.label ?? labels.statusRunning}
      </span>
      {step?.detail ? (
        <span data-slot="cpu-step-detail" className={CPU_CLS.stepDetail}>
          {step.detail}
        </span>
      ) : null}
      {isYou ? (
        <span data-slot="cpu-paused" className={CPU_CLS.stepPaused}>
          {labels.paused}
        </span>
      ) : null}
    </div>
  );
}

function ControlActionButton({
  isYou,
  labels,
  onTakeOver,
  onHandBack,
}: {
  isYou: boolean;
  labels: ComputerUseLabels;
  onTakeOver: () => void;
  onHandBack: () => void;
}) {
  return (
    <button
      type="button"
      data-slot="cpu-control-btn"
      onClick={isYou ? onHandBack : onTakeOver}
      className={cpuActionBtnClass(isYou)}
    >
      {isYou ? null : <Hand size={12} strokeWidth={1.9} aria-hidden="true" />}
      <span>{isYou ? labels.handBack : labels.takeOver}</span>
    </button>
  );
}

export interface ComputerUseStepBarProps {
  step?: ComputerUseStep;
  progress?: ComputerUseProgress;
  sessionStatus: ComputerUseSessionStatus;
  control: ComputerUseControl;
  ctx: ComputerUseRenderContext;
  onTakeOver: () => void;
  onHandBack: () => void;
}

export function ComputerUseStepBar({
  step,
  progress,
  sessionStatus,
  control,
  ctx,
  onTakeOver,
  onHandBack,
}: ComputerUseStepBarProps) {
  const norm = normalizeStepProgress(progress, sessionStatus);
  const isYou = control === "you";

  return (
    <div data-slot="cpu-step-bar" className={CPU_CLS.stepBar}>
      <div className={CPU_CLS.stepLeft}>
        {norm.total > 0 ? (
          <span
            data-slot="cpu-step-progress"
            aria-label={ctx.labels.stepProgressAria(norm.current, norm.total)}
            className={CPU_CLS.stepProgress}
          >
            <StepProgressRing ratio={norm.ratio} sessionStatus={sessionStatus} />
            <span data-slot="cpu-step-count" className={CPU_CLS.stepCount}>
              {norm.current}/{norm.total}
            </span>
          </span>
        ) : null}
        <StepDescription
          step={step}
          sessionStatus={sessionStatus}
          isYou={isYou}
          labels={ctx.labels}
        />
      </div>
      {sessionStatus === "done" ? null : (
        <ControlActionButton
          isYou={isYou}
          labels={ctx.labels}
          onTakeOver={onTakeOver}
          onHandBack={onHandBack}
        />
      )}
    </div>
  );
}
