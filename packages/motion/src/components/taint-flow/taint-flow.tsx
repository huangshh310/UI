"use client";

import { cn } from "@matt-ui/utils";
import { useMemo, useState } from "react";
import { StepDetailCard } from "./taint-flow.detail.js";
import { analyzeTaintFlow, MessageStepRow, ParticipantHeaderRow } from "./taint-flow.parts.js";
import type { TaintFlowProps } from "./taint-flow.types.js";
import { tfRoot, tfWrap } from "./taint-flow.variants.js";

function stripTaintProps(raw: TaintFlowProps) {
  const {
    participants: _p,
    messages: _m,
    running: _r,
    guard: _g,
    title: _t,
    surface: _sf,
    className: _cn,
    ...rest
  } = raw;
  return rest;
}

function LifelinesBackdrop(props: {
  participants: readonly TaintFlowProps["participants"][number][];
  taintedActors: Set<string>;
}) {
  return (
    <div
      aria-hidden="true"
      style={{
        gridTemplateColumns: `28px repeat(${props.participants.length}, minmax(7.5rem, 1fr))`,
      }}
      className="pointer-events-none absolute inset-0 grid gap-2"
    >
      <span />
      {props.participants.map((actor) => {
        const tainted = props.taintedActors.has(actor.id);
        return (
          <div key={actor.id} className="relative flex justify-center">
            <span
              className={cn(
                "h-full w-px border-l border-dashed",
                tainted ? "border-destructive/55" : "border-border",
              )}
            />
            <span
              className={cn(
                "absolute top-3 bottom-3 w-1.5 rounded-full",
                tainted
                  ? "bg-destructive/18 ring-1 ring-destructive/40"
                  : "bg-muted/85 ring-1 ring-border/70",
              )}
            />
          </div>
        );
      })}
    </div>
  );
}

function TaintFlowHeader({
  title,
  firstTaintStep,
}: {
  title?: string;
  firstTaintStep: number | null;
}) {
  return (
    <div className="mb-2.5 flex flex-wrap items-center justify-between gap-2">
      <span className="text-sm font-semibold text-card-foreground">{title ?? "污染链路"}</span>
      {firstTaintStep !== null && (
        <span
          aria-live="polite"
          className="inline-flex items-center gap-1.5 rounded-full bg-destructive/12 px-2.5 py-0.5 text-xs font-medium text-destructive"
        >
          <span aria-hidden="true" className="h-1.5 w-1.5 rounded-full bg-destructive" />
          自第 {firstTaintStep} 步起受污染
        </span>
      )}
    </div>
  );
}

function TaintSwimlanes({
  participants,
  analysis,
  colIndex,
  selectedId,
  onToggle,
}: {
  participants: TaintFlowProps["participants"];
  analysis: ReturnType<typeof analyzeTaintFlow>;
  colIndex: Map<string, number>;
  selectedId: string | null;
  onToggle: (id: string) => void;
}) {
  return (
    <div
      // oxlint-disable-next-line jsx-a11y/no-noninteractive-tabindex -- 窄屏下支持键盘横向滚动浏览完整时序图
      tabIndex={0}
      className={tfWrap}
    >
      <div className="min-w-[38rem] rounded-xl group-data-[surface=classic]/tf:bg-card group-data-[surface=classic]/tf:p-3 group-data-[surface=classic]/tf:ring-1 group-data-[surface=classic]/tf:ring-border/80">
        <ParticipantHeaderRow participants={participants} taintedActors={analysis.taintedActors} />
        <div className="relative">
          <LifelinesBackdrop participants={participants} taintedActors={analysis.taintedActors} />
          <div className="relative z-[1] flex flex-col">
            {analysis.steps.map((step) => (
              <MessageStepRow
                key={step.msg.id}
                colCount={Math.max(1, participants.length)}
                colIndex={colIndex}
                onSelect={() => onToggle(step.msg.id)}
                selected={selectedId === step.msg.id}
                step={step}
              />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

export function TaintFlow(raw: TaintFlowProps) {
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const analysis = useMemo(
    () => analyzeTaintFlow(raw.participants, raw.messages),
    [raw.participants, raw.messages],
  );
  const actorMap = useMemo(
    () => new Map(raw.participants.map((p) => [p.id, p])),
    [raw.participants],
  );
  const colIndex = useMemo(
    () => new Map(raw.participants.map((p, idx) => [p.id, idx])),
    [raw.participants],
  );
  const selectedStep = analysis.steps.find((s) => s.msg.id === selectedId) ?? null;

  return (
    <div
      {...stripTaintProps(raw)}
      data-slot="taint-flow"
      data-surface={raw.surface ?? "clean"}
      className={cn(tfRoot, raw.className)}
    >
      <TaintFlowHeader firstTaintStep={analysis.firstTaintStep} title={raw.title} />
      <TaintSwimlanes
        analysis={analysis}
        colIndex={colIndex}
        onToggle={(id) => setSelectedId((cur) => (cur === id ? null : id))}
        participants={raw.participants}
        selectedId={selectedId}
      />
      {selectedStep && (
        <StepDetailCard
          actorMap={actorMap}
          firstTaintStep={analysis.firstTaintStep}
          guard={raw.guard ?? "安全护栏"}
          onClose={() => setSelectedId(null)}
          step={selectedStep}
          taintSourceName={analysis.taintSourceName}
        />
      )}
    </div>
  );
}
