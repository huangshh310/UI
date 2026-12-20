"use client";

import { cn } from "@matt-ui/utils";
import { Bot, Globe, ShieldAlert, User, Wrench } from "lucide-react";
import type { AnalyzedStep } from "./taint-flow.model.js";
import type { TaintFlowLabels, TaintParticipant } from "./taint-flow.types.js";
import { tfChip, tfMsgBtn } from "./taint-flow.variants.js";

function ActorIcon({ kind }: { kind?: TaintParticipant["kind"] }) {
  if (kind === "person") return <User size={12} />;
  if (kind === "agent") return <Bot size={12} />;
  if (kind === "source") return <Globe size={12} />;
  return <Wrench size={12} />;
}

export function ParticipantHeaderRow(props: {
  participants: readonly TaintParticipant[];
  taintedActors: Set<string>;
}) {
  return (
    <div
      style={{
        gridTemplateColumns: `28px repeat(${props.participants.length}, minmax(7.5rem, 1fr))`,
      }}
      data-slot="taint-flow-participants"
      className="grid items-center gap-2 pb-3"
    >
      <span aria-hidden="true" />
      {props.participants.map((actor) => {
        const tainted = props.taintedActors.has(actor.id);
        return (
          <div key={actor.id} className="flex justify-center">
            <span
              className={cn(
                tfChip,
                tainted
                  ? "bg-destructive/10 text-destructive ring-destructive/30"
                  : "text-card-foreground",
              )}
            >
              <ActorIcon kind={actor.kind} />
              <span className="truncate">{actor.name}</span>
            </span>
          </div>
        );
      })}
    </div>
  );
}

function computeSpanGeometry(fromCol: number, toCol: number, colCount: number) {
  const leftCol = Math.min(fromCol, toCol);
  const rightCol = Math.max(fromCol, toCol);
  return {
    leftPct: ((leftCol + 0.5) / colCount) * 100,
    widthPct: Math.max(8, ((rightCol - leftCol) / colCount) * 100),
    goesRight: toCol >= fromCol,
  };
}

function StepArrowLine({
  isReply,
  alert,
  blocked,
  goesRight,
}: {
  isReply: boolean;
  alert: boolean;
  blocked: boolean;
  goesRight: boolean;
}) {
  const lineTone = alert ? "border-destructive/75" : "border-border";
  const tipTone = alert ? "text-destructive" : "text-muted-foreground";
  return (
    <div
      className={cn(
        "relative mt-1 flex w-full items-center",
        blocked && (goesRight ? "pr-5" : "pl-5"),
      )}
    >
      <span
        aria-hidden="true"
        className={cn("block h-px w-full border-t-[1.5px]", isReply && "border-dashed", lineTone)}
      />
      {blocked ? (
        <span
          aria-hidden="true"
          className={cn(
            "absolute inline-flex size-4 items-center justify-center rounded-full bg-card text-destructive ring-1 ring-destructive/50 shadow-2xs",
            goesRight ? "right-1" : "left-1",
          )}
        >
          <ShieldAlert size={10} />
        </span>
      ) : (
        <span
          aria-hidden="true"
          className={cn(
            "absolute -top-[4px] text-[9px] leading-none",
            goesRight ? "right-0" : "left-0",
            tipTone,
          )}
        >
          {goesRight ? "▶" : "◀"}
        </span>
      )}
    </div>
  );
}

interface MessageStepRowProps {
  step: AnalyzedStep;
  colIndex: Map<string, number>;
  colCount: number;
  selected: boolean;
  labels: TaintFlowLabels;
  onSelect: () => void;
}

const pickByState = <T,>(step: AnalyzedStep, blocked: T, tainted: T, clean: T) => {
  if (step.blocked) return blocked;
  return step.tainted ? tainted : clean;
};

export function resolveStepAppearance(step: AnalyzedStep, labels: TaintFlowLabels) {
  const alert = step.tainted || step.blocked;
  return {
    alert,
    tone: alert
      ? "bg-destructive/12 text-destructive ring-1 ring-destructive/30"
      : "bg-muted text-card-foreground ring-1 ring-border/70",
    srSuffix: pickByState(step, labels.blockedSuffix, labels.taintedSuffix, ""),
    badgeText: pickByState(step, labels.badgeBlocked, labels.badgeTainted, labels.badgeClean),
  };
}

function StepPillButton({
  step,
  ui,
  selected,
  stepSuffix,
  onSelect,
}: {
  step: AnalyzedStep;
  ui: ReturnType<typeof resolveStepAppearance>;
  selected: boolean;
  stepSuffix: string;
  onSelect: () => void;
}) {
  return (
    <button
      type="button"
      aria-pressed={selected}
      onClick={onSelect}
      className={cn(
        tfMsgBtn,
        ui.tone,
        step.blocked && "line-through",
        selected && "ring-2 ring-trail-strong",
      )}
    >
      {step.tainted && (
        <span aria-hidden="true" className="h-1.5 w-1.5 rounded-full bg-destructive" />
      )}
      <span className="truncate">{step.msg.label}</span>
      {step.blocked && <ShieldAlert size={12} aria-hidden="true" className="shrink-0" />}
      <span className="sr-only">
        {stepSuffix}
        {ui.srSuffix}
      </span>
    </button>
  );
}

export function MessageStepRow({
  step,
  colIndex,
  colCount,
  selected,
  labels,
  onSelect,
}: MessageStepRowProps) {
  const geo = computeSpanGeometry(
    colIndex.get(step.msg.from) ?? 0,
    colIndex.get(step.msg.to) ?? 0,
    colCount,
  );
  const ui = resolveStepAppearance(step, labels);

  return (
    <div data-slot="taint-flow-step" className="relative flex h-10 items-center">
      <span
        aria-hidden="true"
        className={cn(
          "w-7 shrink-0 text-center text-[11px] tabular-nums",
          ui.alert ? "font-semibold text-destructive" : "text-muted-foreground",
        )}
      >
        {step.stepNum}
      </span>
      <div className="relative flex h-full flex-1 items-center">
        <div
          style={{ left: `${geo.leftPct}%`, width: `${geo.widthPct}%` }}
          className="absolute flex flex-col items-center justify-center"
        >
          <StepPillButton
            onSelect={onSelect}
            selected={selected}
            step={step}
            stepSuffix={labels.stepSuffix(step.stepNum)}
            ui={ui}
          />
          <StepArrowLine
            alert={ui.alert}
            blocked={step.blocked}
            goesRight={geo.goesRight}
            isReply={step.msg.kind === "reply"}
          />
        </div>
      </div>
    </div>
  );
}
