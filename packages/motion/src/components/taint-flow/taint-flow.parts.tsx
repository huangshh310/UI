"use client";

import { cn } from "@matt-ui/utils";
import { Bot, Globe, ShieldAlert, User, Wrench, X } from "lucide-react";
import type { TaintMessage, TaintParticipant } from "./taint-flow.types.js";
import { tfChip, tfMsgBtn } from "./taint-flow.variants.js";

export interface AnalyzedStep {
  msg: TaintMessage;
  stepNum: number;
  tainted: boolean;
  blocked: boolean;
  blockReason: string | null;
}

export interface TaintAnalysis {
  steps: AnalyzedStep[];
  taintedActors: Set<string>;
  firstTaintStep: number | null;
  taintSourceName: string | null;
}

export function analyzeTaintFlow(
  participants: readonly TaintParticipant[],
  messages: readonly TaintMessage[],
): TaintAnalysis {
  const actorMap = new Map(participants.map((p) => [p.id, p]));
  const taintedActors = new Set(participants.filter((p) => p.untrusted).map((p) => p.id));
  let firstTaintStep: number | null = null;
  let taintSourceName: string | null = null;
  const steps: AnalyzedStep[] = [];

  messages.forEach((msg, i) => {
    const stepNum = i + 1;
    const isTainted = Boolean(msg.tainted) || taintedActors.has(msg.from);
    if (isTainted) {
      if (firstTaintStep === null) {
        firstTaintStep = stepNum;
        taintSourceName = actorMap.get(msg.from)?.name ?? msg.from;
      }
      if (!msg.blocked) taintedActors.add(msg.to);
    }
    const blocked = Boolean(msg.blocked);
    const blockReason = typeof msg.blocked === "string" ? msg.blocked : null;
    steps.push({ msg, stepNum, tainted: isTainted, blocked, blockReason });
  });

  return { steps, taintedActors, firstTaintStep, taintSourceName };
}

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
  goesRight,
}: {
  isReply: boolean;
  alert: boolean;
  goesRight: boolean;
}) {
  const lineTone = alert ? "border-destructive/65" : "border-border";
  const tipTone = alert ? "text-destructive" : "text-muted-foreground";
  return (
    <>
      <span
        aria-hidden="true"
        className={cn("mt-1 block h-px w-full border-t", isReply && "border-dashed", lineTone)}
      />
      <span
        aria-hidden="true"
        className={cn(
          "absolute bottom-0 text-[9px] leading-none",
          goesRight ? "right-0" : "left-0",
          tipTone,
        )}
      >
        {goesRight ? "▶" : "◀"}
      </span>
    </>
  );
}

interface MessageStepRowProps {
  step: AnalyzedStep;
  colIndex: Map<string, number>;
  colCount: number;
  selected: boolean;
  onSelect: () => void;
}

function resolveStepAppearance(step: AnalyzedStep) {
  const alert = step.tainted || step.blocked;
  return {
    alert,
    tone: alert
      ? "bg-destructive/12 text-destructive ring-1 ring-destructive/30"
      : "bg-muted text-card-foreground ring-1 ring-border/70",
    srSuffix: step.blocked ? "，已被护栏拦截" : step.tainted ? "，受污染" : "",
    badgeText: step.blocked ? "已拦截" : step.tainted ? "受污染" : "正常",
  };
}

function StepPillButton({
  step,
  ui,
  selected,
  onSelect,
}: {
  step: AnalyzedStep;
  ui: ReturnType<typeof resolveStepAppearance>;
  selected: boolean;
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
        ，第 {step.stepNum} 步{ui.srSuffix}
      </span>
    </button>
  );
}

export function MessageStepRow({
  step,
  colIndex,
  colCount,
  selected,
  onSelect,
}: MessageStepRowProps) {
  const geo = computeSpanGeometry(
    colIndex.get(step.msg.from) ?? 0,
    colIndex.get(step.msg.to) ?? 0,
    colCount,
  );
  const ui = resolveStepAppearance(step);

  return (
    <div className="relative flex h-10 items-center">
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
          <StepPillButton onSelect={onSelect} selected={selected} step={step} ui={ui} />
          <StepArrowLine
            alert={ui.alert}
            goesRight={geo.goesRight}
            isReply={step.msg.kind === "reply"}
          />
        </div>
      </div>
    </div>
  );
}

interface StepDetailProps {
  step: AnalyzedStep;
  actorMap: Map<string, TaintParticipant>;
  guard: string;
  firstTaintStep: number | null;
  taintSourceName: string | null;
  onClose: () => void;
}

function StepSecurityNotes(
  props: Pick<StepDetailProps, "step" | "guard" | "firstTaintStep" | "taintSourceName">,
) {
  const { step, guard, firstTaintStep, taintSourceName } = props;
  return (
    <>
      {step.tainted && firstTaintStep !== null && (
        <p className="m-0 mt-2 text-[11.5px] text-destructive">
          污染源：第 {firstTaintStep} 步 · {taintSourceName}
        </p>
      )}
      {step.blocked && (
        <p className="m-0 mt-1 text-[11.5px] font-medium text-destructive">
          {guard}：{step.blockReason ?? "检测到外部注入指令试图越权执行，已拦截该调用。"}
        </p>
      )}
    </>
  );
}

export function StepDetailCard(props: StepDetailProps) {
  const { step, actorMap, guard, firstTaintStep, taintSourceName, onClose } = props;
  const fromName = actorMap.get(step.msg.from)?.name ?? step.msg.from;
  const toName = actorMap.get(step.msg.to)?.name ?? step.msg.to;
  const ui = resolveStepAppearance(step);

  return (
    <div className="mt-3 rounded-xl bg-card p-3.5 text-xs ring-1 ring-border shadow-xs">
      <div className="flex items-start justify-between gap-2">
        <div className="flex flex-wrap items-center gap-2">
          <span className="font-semibold text-card-foreground">
            第 {step.stepNum} 步 · {fromName} → {toName}
          </span>
          <span
            className={cn(
              "rounded-full px-2 py-0.5 text-[10.5px] font-semibold",
              ui.alert ? "bg-destructive/15 text-destructive" : "bg-kept/15 text-success",
            )}
          >
            {ui.badgeText}
          </span>
        </div>
        <button
          type="button"
          aria-label="关闭步骤详情"
          onClick={onClose}
          className="m-0 inline-flex h-6 w-6 cursor-pointer appearance-none items-center justify-center rounded-md border-0 bg-transparent text-muted-foreground hover:bg-muted"
        >
          <X size={13} />
        </button>
      </div>
      <p className="m-0 mt-1 text-muted-foreground">{step.msg.label}</p>
      {step.msg.detail && (
        <pre className="m-0 mt-2 overflow-x-auto rounded-lg bg-muted/60 p-2 font-mono text-[11px] leading-5 text-card-foreground">
          {step.msg.detail}
        </pre>
      )}
      <StepSecurityNotes
        step={step}
        guard={guard}
        firstTaintStep={firstTaintStep}
        taintSourceName={taintSourceName}
      />
    </div>
  );
}
