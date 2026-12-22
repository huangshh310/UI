import { useEffect, useRef, type KeyboardEvent as ReactKeyboardEvent } from "react";
import { X } from "lucide-react";
import { PixelMark, statusBadge, statusLabel } from "./agent-loop.art.js";
import { ArtifactDetail } from "./agent-loop.artifacts.js";
import {
  loopArrowRoute,
  loopCount,
  loopId,
  loopRoute,
  loopTime,
  loopTokensExact,
} from "./agent-loop.model.js";
import { loopStates } from "./agent-loop.variants.js";
import type {
  AgentLoopLabels,
  LoopBack,
  LoopSelection,
  LoopStep,
  LoopTool,
} from "./agent-loop.types.js";

export interface LoopAnchor {
  top: number;
  left: number;
}

interface DetailProps {
  selection: Exclude<LoopSelection, null>;
  anchor: LoopAnchor;
  steps: LoopStep[];
  loops: LoopBack[];
  runs: Map<string, number>;
  labels: AgentLoopLabels;
  formatTime: (ms: number) => string;
  formatValue?: (value: number) => string;
  onClose: () => void;
}

function StepMetrics(props: {
  step: LoopStep;
  runs: number;
  labels: AgentLoopLabels;
  formatTime: (ms: number) => string;
  formatValue?: (value: number) => string;
}) {
  const { step, labels } = props;
  const cells = [
    [labels.metricTime, step.time ? props.formatTime(step.time) : "–"],
    [labels.metricTokens, loopTokensExact(step.tokens, props.formatValue) || "–"],
    [labels.metricRuns, `${props.runs}×`],
  ] as const;
  return (
    <div className="grid grid-cols-3 gap-2 border-t border-border/75 pt-2.5">
      {cells.map(([label, value]) => (
        <div key={label} className="flex flex-col gap-0.5">
          <span className={loopStates.panelMuted}>{label}</span>
          <span className="font-semibold tabular-nums text-foreground">{value}</span>
        </div>
      ))}
    </div>
  );
}

function StepTools({ tools }: { tools?: LoopTool[] }) {
  if (!tools?.length) return null;
  return (
    <div className="flex flex-col gap-1">
      {tools.map((tool) => (
        <div
          key={tool.name}
          className="flex items-center gap-1.5 text-[11px] text-muted-foreground"
        >
          {tool.logo ? <span className="shrink-0 [&_svg]:size-3">{tool.logo}</span> : null}
          <span className="text-foreground">{tool.name}</span>
          {tool.description ? <span className="truncate">– {tool.description}</span> : null}
        </div>
      ))}
    </div>
  );
}

function StepRelatedLoops({
  step,
  steps,
  loops,
}: {
  step: LoopStep;
  steps: LoopStep[];
  loops: LoopBack[];
}) {
  const related = loops.filter((loop) => loop.from === step.id || loop.to === step.id);
  if (related.length === 0) return null;
  return (
    <div className="flex flex-col gap-1 border-t border-border/75 pt-2">
      {related.map((loop) => (
        <div key={loopId(loop)} className="flex items-center justify-between text-[11px]">
          <span className="text-foreground">{loopArrowRoute(steps, loop)}</span>
          <span className="tabular-nums text-muted-foreground">{loopCount(loop)}×</span>
        </div>
      ))}
    </div>
  );
}

function StepAgentRow({ step, index }: { step: LoopStep; index: number }) {
  const agentName = step.agent?.name ?? step.agent?.id ?? step.label;
  return (
    <div className="flex flex-wrap items-center gap-2 text-[11px] text-muted-foreground">
      <span className="inline-flex items-center gap-1.5 text-foreground">
        <PixelMark id={step.agent?.id ?? step.id} color={step.agent?.color} index={index} />
        <span>{agentName}</span>
      </span>
      {step.model ? (
        <span className="inline-flex items-center gap-1">
          {step.logo ? <span className="[&_svg]:size-3">{step.logo}</span> : null}
          <span>{step.model}</span>
        </span>
      ) : null}
    </div>
  );
}

interface StepDetailProps {
  step: LoopStep;
  steps: LoopStep[];
  loops: LoopBack[];
  runs: Map<string, number>;
  labels: AgentLoopLabels;
  formatTime: (ms: number) => string;
  formatValue?: (value: number) => string;
}

function StepDetail({
  step,
  steps,
  loops,
  runs,
  labels,
  formatTime,
  formatValue,
}: StepDetailProps) {
  const index = Math.max(
    0,
    steps.findIndex((item) => item.id === step.id),
  );
  return (
    <>
      <div className="flex items-center gap-2">
        <span className={statusBadge(step.status)}>{statusLabel(step.status, labels)}</span>
        <span className={loopStates.panelMuted}>
          {labels.stepPosition(index + 1, steps.length)}
        </span>
      </div>
      <span className={loopStates.panelTitle}>{step.label}</span>
      <StepAgentRow step={step} index={index} />
      {step.summary ? <p className="m-0 leading-4 text-foreground">{step.summary}</p> : null}
      <StepTools tools={step.tools} />
      <StepMetrics
        step={step}
        runs={runs.get(step.id) ?? 1}
        labels={labels}
        formatTime={formatTime}
        formatValue={formatValue}
      />
      <StepRelatedLoops step={step} steps={steps} loops={loops} />
    </>
  );
}

function LoopBody({
  loop,
  steps,
  labels,
}: {
  loop: LoopBack;
  steps: LoopStep[];
  labels: AgentLoopLabels;
}) {
  const count = loopCount(loop);
  return (
    <>
      <div className="flex items-center gap-2">
        <span className={statusBadge(count > 0 ? "running" : "queued")}>{labels.loopBadge}</span>
        <span className={loopStates.panelMuted}>{labels.loopCount(count)}</span>
      </div>
      <span className={loopStates.panelTitle}>{loop.label ?? labels.loopFallbackTitle}</span>
      <p className="m-0 text-xs font-medium text-foreground">{loopArrowRoute(steps, loop)}</p>
      {loop.reasons?.length ? (
        <div className="flex flex-col gap-1.5">
          {loop.reasons.map((reason) => (
            <span key={reason} className={loopStates.reason}>
              {reason}
            </span>
          ))}
        </div>
      ) : null}
    </>
  );
}

function DetailBody(props: Omit<DetailProps, "anchor" | "onClose">) {
  const { selection, labels } = props;
  return (
    <div className="flex flex-col gap-2 pr-5">
      {"step" in selection ? (
        <StepDetail
          step={selection.step}
          steps={props.steps}
          loops={props.loops}
          runs={props.runs}
          labels={labels}
          formatTime={props.formatTime ?? loopTime}
          formatValue={props.formatValue}
        />
      ) : null}
      {"loop" in selection ? (
        <LoopBody loop={selection.loop} steps={props.steps} labels={labels} />
      ) : null}
      {"artifact" in selection ? (
        <ArtifactDetail artifact={selection.artifact} steps={props.steps} labels={labels} />
      ) : null}
    </div>
  );
}

function panelLabel(
  selection: Exclude<LoopSelection, null>,
  steps: LoopStep[],
  labels: AgentLoopLabels,
): string {
  if ("step" in selection) return labels.detailTitle(selection.step.label);
  if ("loop" in selection) return loopRoute(steps, selection.loop, labels);
  return labels.detailTitle(selection.artifact.title);
}

export function LoopDetail(props: DetailProps) {
  const panel = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    panel.current?.focus();
  }, []);
  function keyDown(event: ReactKeyboardEvent<HTMLDialogElement>) {
    if (event.key !== "Escape") return;
    event.stopPropagation();
    props.onClose();
  }
  return (
    <dialog
      open
      ref={panel}
      data-slot="agent-loop-detail"
      tabIndex={-1}
      aria-label={panelLabel(props.selection, props.steps, props.labels)}
      style={{ top: props.anchor.top, left: props.anchor.left }}
      className={loopStates.panel}
      onKeyDown={keyDown}
    >
      <button
        type="button"
        aria-label={props.labels.detailClose}
        className="absolute top-2.5 right-2.5 inline-flex size-6 cursor-pointer items-center justify-center rounded-md border-0 bg-transparent p-0 text-muted-foreground outline-none hover:bg-muted hover:text-foreground focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring"
        onClick={props.onClose}
      >
        <X aria-hidden="true" className="size-3.5" />
      </button>
      <DetailBody
        selection={props.selection}
        steps={props.steps}
        loops={props.loops}
        runs={props.runs}
        labels={props.labels}
        formatTime={props.formatTime}
        formatValue={props.formatValue}
      />
    </dialog>
  );
}
