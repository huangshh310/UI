import { useEffect, useRef, type KeyboardEvent as ReactKeyboardEvent } from "react";
import { X } from "lucide-react";
import { PixelMark, statusBadge, statusLabel } from "./agent-loop.art.js";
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
  LoopArtifact,
  LoopBack,
  LoopSelection,
  LoopStatus,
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
  formatTime: (ms: number) => string;
  onClose: () => void;
}

function StepMetrics(props: { step: LoopStep; runs: number; formatTime: (ms: number) => string }) {
  const { step } = props;
  return (
    <div className="grid grid-cols-3 gap-2 border-t border-border/75 pt-2.5">
      <div className="flex flex-col gap-0.5">
        <span className={loopStates.panelMuted}>耗时</span>
        <span className="font-semibold tabular-nums text-foreground">
          {step.time ? props.formatTime(step.time) : "–"}
        </span>
      </div>
      <div className="flex flex-col gap-0.5">
        <span className={loopStates.panelMuted}>Token</span>
        <span className="font-semibold tabular-nums text-foreground">
          {loopTokensExact(step.tokens) || "–"}
        </span>
      </div>
      <div className="flex flex-col gap-0.5">
        <span className={loopStates.panelMuted}>执行</span>
        <span className="font-semibold tabular-nums text-foreground">{props.runs}×</span>
      </div>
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

function StepDetail(props: {
  step: LoopStep;
  steps: LoopStep[];
  loops: LoopBack[];
  runs: Map<string, number>;
  formatTime: (ms: number) => string;
}) {
  const { step, steps } = props;
  const index = Math.max(
    0,
    steps.findIndex((item) => item.id === step.id),
  );
  return (
    <>
      <div className="flex items-center gap-2">
        <span className={statusBadge(step.status)}>{statusLabel(step.status)}</span>
        <span className={loopStates.panelMuted}>
          第 {index + 1} / {steps.length} 步
        </span>
      </div>
      <span className={loopStates.panelTitle}>{step.label}</span>
      <StepAgentRow step={step} index={index} />
      {step.summary ? <p className="m-0 leading-4 text-foreground">{step.summary}</p> : null}
      <StepTools tools={step.tools} />
      <StepMetrics step={step} runs={props.runs.get(step.id) ?? 1} formatTime={props.formatTime} />
      <StepRelatedLoops step={step} steps={steps} loops={props.loops} />
    </>
  );
}

function LoopBody({ loop, steps }: { loop: LoopBack; steps: LoopStep[] }) {
  const count = loopCount(loop);
  return (
    <>
      <div className="flex items-center gap-2">
        <span className={statusBadge(count > 0 ? "running" : "queued")}>回退</span>
        <span className={loopStates.panelMuted}>{count === 0 ? "未触发" : count + " 次"}</span>
      </div>
      <span className={loopStates.panelTitle}>{loop.label ?? "回环"}</span>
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

const artifactTones: Record<"pass" | "fail" | "pending", { status: LoopStatus; text: string }> = {
  pass: { status: "done", text: "通过" },
  fail: { status: "failed", text: "失败" },
  pending: { status: "queued", text: "待处理" },
};

function ArtifactPreview({ artifact }: { artifact: LoopArtifact }) {
  if (artifact.src)
    return <img src={artifact.src} alt="" className="rounded-lg ring-1 ring-border" />;
  if (artifact.preview) {
    return (
      <div className="flex aspect-[16/10] items-center justify-center rounded-lg bg-muted/50 p-3 ring-1 ring-border/70">
        {artifact.preview}
      </div>
    );
  }
  if (!artifact.lines?.length) return null;
  return (
    <pre className="m-0 max-h-44 overflow-auto rounded-lg bg-muted/60 p-2.5 font-mono text-[10px] leading-4 text-foreground">
      {artifact.lines.join("\n")}
    </pre>
  );
}

function ArtifactDetail({ artifact, steps }: { artifact: LoopArtifact; steps: LoopStep[] }) {
  const tone = artifactTones[artifact.status ?? "pending"];
  const stepLabel = steps.find((item) => item.id === artifact.step)?.label;
  const subtitle = artifact.detail ?? [stepLabel, artifact.meta].filter(Boolean).join(" · ");
  return (
    <>
      <div className="flex items-center gap-2">
        <span className={statusBadge("queued")}>
          {artifact.kind === "screenshot" ? "截图" : "日志"}
        </span>
        <span className={statusBadge(tone.status)}>{tone.text}</span>
      </div>
      <span className={loopStates.panelTitle}>{artifact.title}</span>
      {subtitle ? <p className="m-0 text-[11px] text-muted-foreground">{subtitle}</p> : null}
      <ArtifactPreview artifact={artifact} />
    </>
  );
}

function DetailBody(props: Omit<DetailProps, "anchor" | "onClose">) {
  const { selection } = props;
  return (
    <div className="flex flex-col gap-2 pr-5">
      {"step" in selection ? (
        <StepDetail
          step={selection.step}
          steps={props.steps}
          loops={props.loops}
          runs={props.runs}
          formatTime={props.formatTime ?? loopTime}
        />
      ) : null}
      {"loop" in selection ? <LoopBody loop={selection.loop} steps={props.steps} /> : null}
      {"artifact" in selection ? (
        <ArtifactDetail artifact={selection.artifact} steps={props.steps} />
      ) : null}
    </div>
  );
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
      tabIndex={-1}
      aria-label={panelLabel(props.selection, props.steps)}
      style={{ top: props.anchor.top, left: props.anchor.left }}
      className={loopStates.panel}
      onKeyDown={keyDown}
    >
      <button
        type="button"
        aria-label="关闭详情"
        className="absolute top-2.5 right-2.5 inline-flex size-6 cursor-pointer items-center justify-center rounded-md border-0 bg-transparent p-0 text-muted-foreground outline-none hover:bg-muted hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring"
        onClick={props.onClose}
      >
        <X aria-hidden="true" className="size-3.5" />
      </button>
      <DetailBody
        selection={props.selection}
        steps={props.steps}
        loops={props.loops}
        runs={props.runs}
        formatTime={props.formatTime}
      />
    </dialog>
  );
}

function panelLabel(selection: Exclude<LoopSelection, null>, steps: LoopStep[]): string {
  if ("step" in selection) return selection.step.label + " 详情";
  if ("loop" in selection) return loopRoute(steps, selection.loop);
  return selection.artifact.title + " 详情";
}
