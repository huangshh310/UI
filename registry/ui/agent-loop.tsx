// 本文件由 scripts/generate-registry.mjs 从组件源码生成，请勿手工修改。
"use client";

import { cn } from "@/lib/utils";
import { Check, X } from "lucide-react";
import {
  type CSSProperties,
  type ComponentProps,
  type KeyboardEvent as ReactKeyboardEvent,
  type ReactNode,
  type RefObject,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from "react";

export const loopStates = {
  shell:
    "@container [--loop-blue:oklch(from_var(--ui-info,var(--primary))_l_c_248)] relative box-border flex w-full min-w-0 flex-col gap-5 rounded-2xl bg-card p-4 font-sans text-xs leading-4 text-card-foreground shadow-sm ring-1 ring-border/75 sm:p-5 [&_*]:box-border",
  header: "flex flex-wrap items-center gap-x-2 gap-y-1.5",
  title: "m-0 text-sm font-semibold tracking-[-0.01em] text-foreground",
  subtitle: "min-w-0 truncate text-xs text-muted-foreground",
  stats:
    "ml-auto flex shrink-0 flex-wrap items-center justify-end gap-x-3 gap-y-1 text-xs tabular-nums text-muted-foreground @max-[560px]:ml-0 @max-[560px]:w-full @max-[560px]:justify-start",
  badge:
    "inline-flex h-6 items-center gap-1.5 rounded-full px-2.5 text-xs font-medium whitespace-nowrap",
  card: "group/step relative m-0 flex h-[92px] min-w-0 flex-1 cursor-pointer appearance-none flex-col justify-between overflow-hidden rounded-[10px] border-0 px-3 pt-2.5 pb-2 text-left font-sans outline-none transition-[box-shadow,background-color,transform] duration-(--ui-duration-normal) focus-visible:ring-2 focus-visible:ring-ring motion-reduce:transition-none",
  cardQueued:
    "bg-muted/55 text-muted-foreground ring-1 ring-border/70 hover:bg-muted/80 dark:bg-muted/40",
  cardDone:
    "bg-card text-card-foreground shadow-xs ring-1 ring-border/80 hover:shadow-sm hover:ring-border dark:bg-secondary/60",
  cardRunning:
    "bg-card text-card-foreground shadow-md ring-1 ring-(--loop-blue)/35 dark:bg-secondary/80",
  cardFailed:
    "bg-card text-card-foreground shadow-xs ring-1 ring-destructive/55 dark:bg-secondary/70",
  summary: "truncate text-xs leading-4 text-muted-foreground",
  meta: "flex min-w-0 items-center justify-between gap-1.5 text-[11px] leading-4 tabular-nums text-muted-foreground",
  progress: "h-[3px] w-full overflow-hidden rounded-full bg-(--loop-blue)/15",
  progressBar: "block h-full rounded-full bg-(--loop-blue) transition-[width] duration-300",
  modelTile:
    "inline-flex size-4 shrink-0 items-center justify-center rounded bg-card/90 text-foreground shadow-2xs ring-1 ring-border/50 [&_svg]:size-3",
  toolTile:
    "inline-flex size-[18px] shrink-0 items-center justify-center rounded-[5px] bg-card text-foreground shadow-2xs ring-1 ring-border/60 [&_svg]:size-2.5",
  loopButton:
    "absolute z-1 m-0 inline-flex h-5 -translate-x-1/2 -translate-y-1/2 cursor-pointer appearance-none items-center gap-1.5 rounded-full border-0 bg-card px-2 font-sans text-[11px] leading-none whitespace-nowrap shadow-xs ring-1 ring-border/80 outline-none transition-[box-shadow,color] hover:ring-border focus-visible:ring-2 focus-visible:ring-ring",
  artifact:
    "group/artifact m-0 flex min-w-0 cursor-pointer appearance-none flex-col gap-2 rounded-[10px] border-0 bg-transparent p-1 pb-2 text-left font-sans outline-none transition-colors hover:bg-muted/45 focus-visible:ring-2 focus-visible:ring-ring",
  thumb:
    "relative flex aspect-[16/11] w-full items-center justify-center overflow-hidden rounded-lg bg-muted/50 ring-1 ring-border/60",
  panel:
    "absolute z-20 m-0 flex w-[min(288px,calc(100%-16px))] flex-col gap-2.5 rounded-xl border-0 bg-popover p-3.5 text-xs leading-4 text-popover-foreground shadow-xl ring-1 ring-border outline-none",
  panelTitle: "text-sm font-semibold text-foreground",
  panelMuted: "text-[11px] text-muted-foreground",
  reason: "rounded-lg bg-muted/60 px-2.5 py-1.5 text-[11px] leading-4 text-foreground",
};
export type LoopStatus = "queued" | "running" | "done" | "failed";

export interface LoopTool {
  name: string;
  description?: string;
  logo?: ReactNode;
}

export interface LoopAgent {
  id?: string;
  name?: string;
  color?: string;
}

export interface LoopStep {
  id: string;
  label: string;
  status: LoopStatus;
  agent?: LoopAgent;
  model?: string;
  logo?: ReactNode;
  summary?: string;
  time?: number;
  tokens?: number;
  progress?: number;
  tools?: LoopTool[];
}

export interface LoopBack {
  id?: string;
  from: string;
  to: string;
  label?: string;
  count?: number;
  reasons?: string[];
}

export interface LoopArtifact {
  id: string;
  title: string;
  kind: "screenshot" | "log";
  step?: string;
  status?: "pass" | "fail" | "pending";
  src?: string;
  preview?: ReactNode;
  lines?: string[];
  meta?: string;
  detail?: string;
  logo?: ReactNode;
}

export type LoopSelection =
  { step: LoopStep } | { loop: LoopBack } | { artifact: LoopArtifact } | null;

export interface AgentLoopProps extends Omit<ComponentProps<"div">, "children" | "onSelect"> {
  steps: LoopStep[];
  loops?: LoopBack[];
  artifacts?: LoopArtifact[];
  activeLoop?: string;
  title?: string;
  subtitle?: string;
  logo?: ReactNode;
  iteration?: number;
  onSelect?: (selection: LoopSelection) => void;
  children?: ReactNode;
  formatTime?: (ms: number) => string;
}
const agentHues = [285, 168, 62, 236, 348];

function hash(id: string): number {
  let seed = 5381;
  for (let i = 0; i < id.length; i++) seed = (seed * 33) ^ id.charCodeAt(i);
  return seed >>> 0;
}

function PixelMark(props: { id: string; color?: string; index?: number; working?: boolean }) {
  const seed = hash(props.id);
  const hue = agentHues[(props.index ?? 0) % agentHues.length]!;
  const color = props.color ?? `oklch(from var(--ui-info, var(--primary)) l c ${hue})`;
  return (
    <svg
      aria-hidden="true"
      width="13"
      height="13"
      viewBox="0 0 15 15"
      className="shrink-0 fill-current"
      style={{ color }}
    >
      {Array.from({ length: 9 }, (_, i) => (
        <rect
          key={i}
          x={(i % 3) * 5 + 1}
          y={Math.floor(i / 3) * 5 + 1}
          width="3.4"
          height="3.4"
          rx="0.7"
          opacity={(seed >> i) & 1 ? 1 : 0.22}
          className={cn(
            props.working && i === seed % 9 && "animate-pulse motion-reduce:animate-none",
          )}
        />
      ))}
    </svg>
  );
}

function StepStatusIcon({ status }: { status: LoopStatus }) {
  if (status === "running") return null;
  if (status === "done") {
    return (
      <span
        aria-hidden="true"
        className="inline-flex size-4 shrink-0 items-center justify-center rounded-full bg-muted-foreground/75 text-card"
      >
        <Check size={10} strokeWidth={2.75} />
      </span>
    );
  }
  if (status === "failed") {
    return (
      <span
        aria-hidden="true"
        className="inline-flex size-4 shrink-0 items-center justify-center rounded-full bg-destructive text-destructive-foreground"
      >
        <X size={10} strokeWidth={2.75} />
      </span>
    );
  }
  return (
    <svg
      aria-hidden="true"
      width="15"
      height="15"
      viewBox="0 0 16 16"
      className="shrink-0 text-muted-foreground/45"
    >
      <circle
        cx="8"
        cy="8"
        r="6"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.4"
        strokeDasharray="2.6 2.2"
      />
    </svg>
  );
}

function StepArrow({ active, vertical }: { active: boolean; vertical?: boolean }) {
  return (
    <svg
      aria-hidden="true"
      width={vertical ? "10" : "8"}
      height={vertical ? "8" : "10"}
      viewBox={vertical ? "0 0 10 8" : "0 0 8 10"}
      className={cn(
        "shrink-0 transition-colors",
        active ? "text-muted-foreground/70" : "text-muted-foreground/30",
      )}
    >
      <path d={vertical ? "M1 1.5L5 6.5L9 1.5Z" : "M1.5 1L6.5 5L1.5 9Z"} fill="currentColor" />
    </svg>
  );
}

function ToolTiles({ tools }: { tools?: LoopTool[] }) {
  if (!tools?.length) return null;
  return (
    <span className="flex shrink-0 items-center -space-x-0.5" aria-hidden="true">
      {tools.slice(0, 3).map((tool) => (
        <span key={tool.name} className={loopStates.toolTile} title={tool.name}>
          {tool.logo}
        </span>
      ))}
    </span>
  );
}

function statusBadge(status: LoopStatus): string {
  const tones: Record<LoopStatus, string> = {
    running: "bg-(--loop-blue)/10 text-(--loop-blue)",
    done: "bg-success/10 text-success",
    failed: "bg-destructive/10 text-destructive",
    queued: "bg-muted text-muted-foreground",
  };
  return cn(loopStates.badge, tones[status]);
}

function statusLabel(status: LoopStatus): string {
  return { queued: "排队中", running: "运行中", done: "已完成", failed: "失败" }[status];
}
const statusMeta = {
  pending: { label: "待处理", kindText: "待处理", pill: "" },
  pass: { label: "通过", kindText: "", pill: "bg-success/15 text-success" },
  fail: { label: "失败", kindText: "", pill: "bg-destructive/15 text-destructive" },
};

function StatusPill({ status }: { status?: LoopArtifact["status"] }) {
  if (!status || status === "pending") return null;
  const tone = statusMeta[status];
  return (
    <span
      className={cn(
        "absolute top-1.5 right-1.5 z-1 rounded-full px-1.5 py-0.5 text-[10px] leading-none font-medium backdrop-blur-xs",
        tone.pill,
      )}
    >
      {tone.label}
    </span>
  );
}

function ThumbContent({ artifact }: { artifact: LoopArtifact }) {
  if (artifact.status === "pending") {
    return <span className="size-full bg-linear-to-br from-muted/70 via-muted/40 to-muted/15" />;
  }
  if (artifact.src) {
    return <img src={artifact.src} alt="" className="size-full object-cover" />;
  }
  if (artifact.preview)
    return (
      <span className="flex size-full items-center justify-center p-2">{artifact.preview}</span>
    );
  if (artifact.kind === "log" && artifact.lines?.length) {
    return (
      <span className="m-1.5 flex size-[calc(100%-12px)] flex-col overflow-hidden rounded-md bg-card p-2 shadow-2xs ring-1 ring-border/60">
        <span className="line-clamp-4 pr-7 font-mono text-[9px] leading-[13px] whitespace-pre-wrap text-muted-foreground">
          {artifact.lines.slice(0, 4).join("\n")}
        </span>
      </span>
    );
  }
  return <span className="size-full bg-linear-to-br from-muted/70 via-muted/40 to-muted/15" />;
}

interface ArtifactsProps {
  artifacts: LoopArtifact[];
  steps: LoopStep[];
  selectedId?: string;
  onOpen: (artifact: LoopArtifact, element: HTMLElement) => void;
}

function ArtifactTile(props: {
  artifact: LoopArtifact;
  step?: string;
  selected: boolean;
  onOpen: (artifact: LoopArtifact, element: HTMLElement) => void;
}) {
  const { artifact, step } = props;
  const status = artifact.status ?? "pending";
  const kindLabel = artifact.kind === "screenshot" ? "截图" : "日志";
  const sub =
    artifact.meta ??
    [status === "pending" ? "待处理" : kindLabel, step].filter(Boolean).join(" · ");
  return (
    <button
      type="button"
      aria-expanded={props.selected}
      className={cn(loopStates.artifact, props.selected && "bg-muted/50 ring-2 ring-ring")}
      onClick={(event) => props.onOpen(artifact, event.currentTarget)}
    >
      <span aria-hidden="true" className={loopStates.thumb}>
        <ThumbContent artifact={artifact} />
        <StatusPill status={artifact.status} />
      </span>
      <span className="flex min-w-0 items-center gap-1.5 px-0.5">
        {artifact.logo ? (
          <span
            className="inline-flex size-4 shrink-0 items-center justify-center [&_svg]:size-3.5"
            aria-hidden="true"
          >
            {artifact.logo}
          </span>
        ) : null}
        <span className="truncate text-xs font-medium text-foreground">{artifact.title}</span>
      </span>
      <span className="truncate px-0.5 text-[11px] text-muted-foreground">{sub}</span>
      <span className="sr-only">，{statusMeta[status].label}</span>
    </button>
  );
}

function LoopArtifacts({ artifacts, steps, selectedId, onOpen }: ArtifactsProps) {
  if (artifacts.length === 0) return null;
  return (
    <div className="flex flex-col gap-3 border-t border-border/75 pt-4">
      <div className="flex items-baseline gap-2">
        <h3 className="m-0 text-xs font-semibold text-foreground">产物</h3>
        <span className="text-xs tabular-nums text-muted-foreground">{artifacts.length}</span>
      </div>
      <div className="grid grid-cols-[repeat(auto-fill,minmax(132px,1fr))] gap-2.5 @max-[560px]:grid-cols-2">
        {artifacts.map((artifact) => (
          <ArtifactTile
            key={artifact.id}
            artifact={artifact}
            step={steps.find((item) => item.id === artifact.step)?.label}
            selected={selectedId === artifact.id}
            onOpen={onOpen}
          />
        ))}
      </div>
    </div>
  );
}
interface LoopAnchor {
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

function LoopDetail(props: DetailProps) {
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
interface HeaderProps {
  title: string;
  subtitle?: string;
  logo?: ReactNode;
  iteration: number;
  time: string;
  tokens: string;
  status: LoopStatus;
  running?: string;
}

function LoopHeader(props: HeaderProps) {
  const badge = statusLabel(props.status) + (props.running ? " · " + props.running : "");
  return (
    <header className={loopStates.header}>
      <h2 className={loopStates.title}>{props.title}</h2>
      {props.logo ? (
        <span
          className="inline-flex shrink-0 items-center text-foreground/80 [&_svg]:size-3.5"
          aria-hidden="true"
        >
          {props.logo}
        </span>
      ) : null}
      {props.subtitle ? <span className={loopStates.subtitle}>{props.subtitle}</span> : null}
      <span className={loopStates.stats}>
        <span>Iteration {props.iteration}</span>
        {props.time ? <span>{props.time}</span> : null}
        {props.tokens ? <span>{props.tokens} tokens</span> : null}
        <span className={statusBadge(props.status)}>
          <span
            aria-hidden="true"
            className={cn(
              "size-1.5 rounded-full bg-current",
              props.status === "running" && "animate-pulse motion-reduce:animate-none",
            )}
          />
          {badge}
        </span>
      </span>
      <span aria-live="polite" className="sr-only">
        {badge}
      </span>
    </header>
  );
}
interface StepMetric {
  cx: number;
  cy: number;
}

interface LoopsProps {
  steps: LoopStep[];
  loops: LoopBack[];
  board: RefObject<HTMLDivElement | null>;
  stacked: boolean;
  activeLoop?: string;
  selectedId?: string;
  onOpen: (loop: LoopBack, element: HTMLElement) => void;
}

interface ArcItem {
  id: string;
  loop: LoopBack;
  count: number;
  from: number;
  to: number;
  lane: number;
  active: boolean;
}

function arcDepth(index: number): number {
  return 26 + index * 28;
}

function arcLane(index: number): number {
  return 15 + index * 21;
}

function useStepMetrics(
  board: RefObject<HTMLDivElement | null>,
  steps: LoopStep[],
  stacked: boolean,
): StepMetric[] {
  const [metrics, setMetrics] = useState<StepMetric[]>([]);
  useLayoutEffect(() => {
    const measure = () => {
      const host = board.current;
      if (!host) return;
      const box = host.getBoundingClientRect();
      setMetrics(
        steps.map((step) => {
          const node = host.querySelector<HTMLElement>('[data-loop-step="' + step.id + '"]');
          if (!node) return { cx: 0, cy: 0 };
          const rect = node.getBoundingClientRect();
          return {
            cx: stacked ? 0 : rect.left + rect.width / 2 - box.left,
            cy: stacked ? rect.top + rect.height / 2 - box.top : 0,
          };
        }),
      );
    };
    const frame = requestAnimationFrame(measure);
    if (typeof ResizeObserver === "undefined" || !board.current) {
      return () => cancelAnimationFrame(frame);
    }
    const observer = new ResizeObserver(measure);
    observer.observe(board.current);
    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
    };
  }, [board, steps, stacked]);
  return metrics;
}

function landingOffsets(loops: LoopBack[], gap: number): number[] {
  const groups = new Map<string, number[]>();
  loops.forEach((loop, index) => {
    const list = groups.get(loop.to) ?? [];
    list.push(index);
    groups.set(loop.to, list);
  });
  const offsets = Array.from({ length: loops.length }, () => 0);
  for (const indices of groups.values()) {
    const mid = (indices.length - 1) / 2;
    indices.forEach((loopIndex, slot) => {
      offsets[loopIndex] = (slot - mid) * gap;
    });
  }
  return offsets;
}

function horizontalArc(from: number, to: number, depth: number): string {
  return `M ${from} 2 V ${depth - 5} Q ${from} ${depth} ${from - 5} ${depth} H ${to + 5} Q ${to} ${depth} ${to} ${depth - 5} V 8`;
}

function verticalArc(fromY: number, toY: number, laneX: number): string {
  return `M 2 ${fromY} H ${laneX - 5} Q ${laneX} ${fromY} ${laneX} ${fromY - 5} V ${toY + 5} Q ${laneX} ${toY} ${laneX - 5} ${toY} H 8`;
}

function arcTone(active: boolean, count: number): string {
  if (active) return "text-(--loop-blue)";
  return count > 0 ? "text-muted-foreground/45" : "text-border";
}

function metricAxis(metric: StepMetric | undefined, stacked: boolean): number {
  return stacked ? (metric?.cy ?? 0) : (metric?.cx ?? 0);
}

function buildItems(
  steps: LoopStep[],
  loops: LoopBack[],
  metrics: StepMetric[],
  stacked: boolean,
  activeLoop?: string,
): ArcItem[] {
  const offsets = landingOffsets(loops, 10);
  return loops.map((loop, index) => {
    const id = loopId(loop);
    const fromBase = metricAxis(metrics[steps.findIndex((s) => s.id === loop.from)], stacked);
    const toBase = metricAxis(metrics[steps.findIndex((s) => s.id === loop.to)], stacked);
    return {
      id,
      loop,
      count: loopCount(loop),
      from: stacked ? fromBase : fromBase + 6,
      to: toBase + offsets[index]!,
      lane: stacked ? arcLane(index) : arcDepth(index),
      active: activeLoop === id,
    };
  });
}

function pillExtra(steps: LoopStep[], item: ArcItem, compact?: boolean): string {
  const times = item.count === 0 ? "未触发" : item.count + " 次";
  const route = loopRoute(steps, item.loop);
  return compact
    ? [item.loop.label, route, times].filter(Boolean).join("，")
    : route + "，" + times;
}

function LoopPill(props: {
  steps: LoopStep[];
  item: ArcItem;
  selected: boolean;
  compact?: boolean;
  onOpen: (loop: LoopBack, element: HTMLElement) => void;
}) {
  const { item, compact } = props;
  const extra = pillExtra(props.steps, item, compact);
  const pos = compact
    ? { left: item.lane, top: (item.from + item.to) / 2 }
    : { left: (item.from + item.to) / 2, top: item.lane };
  return (
    <button
      type="button"
      aria-expanded={props.selected}
      className={cn(
        loopStates.loopButton,
        compact && "h-4.5 px-1.5 text-[10px]",
        item.count === 0 ? "bg-muted/70 text-muted-foreground" : "text-muted-foreground",
        item.active && "text-(--loop-blue) ring-(--loop-blue)/45",
        props.selected && "text-foreground ring-2 ring-ring",
      )}
      style={pos}
      onClick={(event) => props.onOpen(item.loop, event.currentTarget)}
    >
      {!compact && item.loop.label ? <span>{item.loop.label}</span> : null}
      <span className={cn("tabular-nums", item.count > 0 && "font-semibold text-foreground")}>
        {item.count}×
      </span>
      <span className="sr-only">，{extra}</span>
    </button>
  );
}

function LoopDesktop(props: {
  steps: LoopStep[];
  items: ArcItem[];
  selectedId?: string;
  onOpen: (loop: LoopBack, element: HTMLElement) => void;
}) {
  const height = arcDepth(props.items.length - 1) + 18;
  return (
    <div className="relative w-full" style={{ height }}>
      <svg
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 size-full overflow-visible"
      >
        {props.items.map((item) => (
          <g key={item.id} className={arcTone(item.active, item.count)}>
            <path
              d={horizontalArc(item.from, item.to, item.lane)}
              fill="none"
              stroke="currentColor"
              strokeWidth={1.35}
            />
            <path
              d={`M ${item.to - 3.5} 8 L ${item.to} 2 L ${item.to + 3.5} 8 Z`}
              fill="currentColor"
            />
          </g>
        ))}
      </svg>
      {props.items.map((item) => (
        <LoopPill
          key={item.id}
          steps={props.steps}
          item={item}
          selected={props.selectedId === item.id}
          onOpen={props.onOpen}
        />
      ))}
    </div>
  );
}

function LoopVertical(props: {
  steps: LoopStep[];
  items: ArcItem[];
  selectedId?: string;
  onOpen: (loop: LoopBack, element: HTMLElement) => void;
}) {
  const width = arcLane(props.items.length - 1) + 15;
  return (
    <div className="relative shrink-0" style={{ width }}>
      <svg
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 size-full overflow-visible"
      >
        {props.items.map((item) => (
          <g key={item.id} className={arcTone(item.active, item.count)}>
            <path
              d={verticalArc(item.from, item.to, item.lane)}
              fill="none"
              stroke="currentColor"
              strokeWidth={1.35}
            />
            <path
              d={`M 8 ${item.to - 3.5} L 2 ${item.to} L 8 ${item.to + 3.5} Z`}
              fill="currentColor"
            />
          </g>
        ))}
      </svg>
      {props.items.map((item) => (
        <LoopPill
          key={item.id}
          compact
          steps={props.steps}
          item={item}
          selected={props.selectedId === item.id}
          onOpen={props.onOpen}
        />
      ))}
    </div>
  );
}

function LoopArcs({ steps, loops, board, stacked, activeLoop, selectedId, onOpen }: LoopsProps) {
  const metrics = useStepMetrics(board, steps, stacked);
  if (loops.length === 0) return null;
  const items = buildItems(steps, loops, metrics, stacked, activeLoop);
  return stacked ? (
    <LoopVertical steps={steps} items={items} selectedId={selectedId} onOpen={onOpen} />
  ) : (
    <LoopDesktop steps={steps} items={items} selectedId={selectedId} onOpen={onOpen} />
  );
}
const statusOrder: LoopStatus[] = ["failed", "running", "done", "queued"];
const exactTokens = new Intl.NumberFormat("en-US");

export function loopTime(ms: number): string {
  if (!Number.isFinite(ms) || ms <= 0) return "";
  if (ms < 60_000) return Math.round(ms / 1000) + "s";
  const minutes = Math.floor(ms / 60_000);
  const seconds = Math.round((ms % 60_000) / 1000);
  return minutes + "m " + String(seconds).padStart(2, "0") + "s";
}

export function loopTokens(tokens: number | undefined): string {
  if (tokens === undefined || !Number.isFinite(tokens) || tokens <= 0) return "";
  if (tokens < 1000) return String(Math.round(tokens));
  if (tokens < 1_000_000) return trim(tokens / 1000) + "K";
  return trim(tokens / 1_000_000) + "M";
}

function loopTokensExact(tokens: number | undefined): string {
  if (tokens === undefined || !Number.isFinite(tokens) || tokens <= 0) return "";
  return exactTokens.format(Math.round(tokens));
}

function trim(value: number): string {
  if (value >= 10) return String(Math.round(value));
  return String(Math.round(value * 10) / 10);
}

function loopTotals(steps: LoopStep[]): { time: number; tokens: number } {
  return steps.reduce(
    (sum, step) => ({ time: sum.time + (step.time ?? 0), tokens: sum.tokens + (step.tokens ?? 0) }),
    { time: 0, tokens: 0 },
  );
}

function loopRunStatus(steps: LoopStep[]): LoopStatus {
  if (steps.length > 0 && steps.every((step) => step.status === "done")) return "done";
  return statusOrder.find((status) => steps.some((step) => step.status === status)) ?? "queued";
}

function loopRunningStep(steps: LoopStep[]): LoopStep | undefined {
  return steps.find((step) => step.status === "running");
}

function loopSummary(steps: LoopStep[]) {
  return {
    totals: loopTotals(steps),
    status: loopRunStatus(steps),
    running: loopRunningStep(steps),
  };
}

function loopId(loop: LoopBack): string {
  return loop.id ?? loop.from + ">" + loop.to;
}

function loopCount(loop: LoopBack): number {
  return loop.count ?? 1;
}

function validLoops(steps: LoopStep[], loops: LoopBack[]): LoopBack[] {
  const index = new Map(steps.map((step, at) => [step.id, at]));
  const seen = new Set<string>();
  return loops.filter((loop) => {
    const from = index.get(loop.from);
    const to = index.get(loop.to);
    if (from === undefined || to === undefined || to > from) return false;
    const id = loopId(loop);
    if (seen.has(id)) return false;
    seen.add(id);
    return true;
  });
}

function loopIteration(loops: LoopBack[]): number {
  return 1 + loops.reduce((sum, loop) => sum + loopCount(loop), 0);
}

function loopRoute(steps: LoopStep[], loop: LoopBack): string {
  const from = steps.find((step) => step.id === loop.from)?.label ?? loop.from;
  const to = steps.find((step) => step.id === loop.to)?.label ?? loop.to;
  return from + " 回到 " + to;
}

function loopArrowRoute(steps: LoopStep[], loop: LoopBack): string {
  const from = steps.find((step) => step.id === loop.from)?.label ?? loop.from;
  const to = steps.find((step) => step.id === loop.to)?.label ?? loop.to;
  return from + " → " + to;
}

function loopStatusText(status: LoopStatus): string {
  return { queued: "排队中", running: "运行中", done: "已完成", failed: "失败" }[status];
}

function loopStepExtra(step: LoopStep, at: number, total: number, runs: number): string {
  return [
    "第 " + (at + 1) + " / " + total + " 步",
    loopStatusText(step.status),
    step.model,
    step.time ? loopTime(step.time) : undefined,
    runs > 0 ? "执行 " + runs + " 次" : undefined,
  ]
    .filter(Boolean)
    .join("，");
}
interface Opened {
  selection: Exclude<LoopSelection, null>;
  anchor: LoopAnchor;
  trigger: HTMLElement;
}

function useStacked(root: RefObject<HTMLDivElement | null>): boolean {
  const [stacked, setStacked] = useState(false);
  useEffect(() => {
    const host = root.current;
    if (!host) return;
    const sync = () => {
      const width = host.getBoundingClientRect().width;
      if (width > 0) setStacked(width < 560);
    };
    sync();
    if (typeof ResizeObserver === "undefined") return;
    const observer = new ResizeObserver(sync);
    observer.observe(host);
    return () => observer.disconnect();
  }, [root]);
  return stacked;
}

function useDismissSelection(
  root: RefObject<HTMLDivElement | null>,
  opened: Opened | null,
  clear: (restore: boolean) => void,
) {
  useEffect(() => {
    if (!opened) return;
    const dismiss = (event: PointerEvent) => {
      const target = event.target as Node;
      if (root.current?.querySelector("dialog")?.contains(target)) return;
      if (opened.trigger.contains(target)) return;
      clear(false);
    };
    const escape = (event: globalThis.KeyboardEvent) => {
      if (event.key !== "Escape") return;
      event.preventDefault();
      clear(true);
    };
    document.addEventListener("pointerdown", dismiss);
    document.addEventListener("keydown", escape);
    return () => {
      document.removeEventListener("pointerdown", dismiss);
      document.removeEventListener("keydown", escape);
    };
  }, [opened, clear, root]);
}

function useLoopSelection(
  root: RefObject<HTMLDivElement | null>,
  onSelect: ((selection: LoopSelection) => void) | undefined,
) {
  const [opened, setOpened] = useState<Opened | null>(null);

  function open(selection: Exclude<LoopSelection, null>, element: HTMLElement) {
    const host = root.current?.getBoundingClientRect();
    if (!host) return;
    const rect = element.getBoundingClientRect();
    const below = rect.bottom - host.top + 8;
    const top = "artifact" in selection ? Math.max(8, rect.top - host.top - 220) : below;
    setOpened({
      selection,
      anchor: {
        top,
        left: Math.max(8, Math.min(rect.left - host.left, Math.max(8, host.width - 296))),
      },
      trigger: element,
    });
    onSelect?.(selection);
  }

  function clear(restore: boolean) {
    if (restore) opened?.trigger.focus();
    setOpened(null);
    onSelect?.(null);
  }

  useDismissSelection(root, opened, clear);
  return { opened, open, close: () => clear(true) };
}
const cardStates: Record<LoopStep["status"], string> = {
  queued: loopStates.cardQueued,
  done: loopStates.cardDone,
  running: loopStates.cardRunning,
  failed: loopStates.cardFailed,
};

const runningWash: CSSProperties = {
  backgroundImage:
    "radial-gradient(ellipse 95% 85% at 15% 0%, color-mix(in srgb, var(--loop-blue) 12%, transparent), transparent 72%)",
};

interface StepsProps {
  steps: LoopStep[];
  runs: Map<string, number>;
  stacked: boolean;
  selectedId?: string;
  onOpen: (step: LoopStep, element: HTMLElement) => void;
}

function StepMeta({ step }: { step: LoopStep }) {
  const tokens = loopTokens(step.tokens);
  return (
    <span className={loopStates.meta}>
      {tokens ? (
        <span className="truncate">{tokens} tokens</span>
      ) : (
        <span aria-hidden="true">–</span>
      )}
      <ToolTiles tools={step.tools} />
    </span>
  );
}

function StepTop({ step, index }: { step: LoopStep; index: number }) {
  return (
    <span className="flex min-w-0 items-center gap-1.5">
      <PixelMark
        id={step.agent?.id ?? step.id}
        color={step.agent?.color}
        index={index}
        working={step.status === "running"}
      />
      <span
        className={cn(
          "truncate text-[13px] font-semibold tracking-[-0.01em]",
          step.status === "queued" && "font-medium text-muted-foreground",
        )}
      >
        {step.label}
      </span>
      {step.logo ? (
        <span className={loopStates.modelTile} title={step.model} aria-hidden="true">
          {step.logo}
        </span>
      ) : null}
      <span className="ml-auto flex shrink-0 items-center">
        <StepStatusIcon status={step.status} />
      </span>
    </span>
  );
}

function Progress({ step }: { step: LoopStep }) {
  const percent = step.progress === undefined ? undefined : Math.round(step.progress * 100);
  return (
    <span
      // oxlint-disable-next-line jsx-a11y/prefer-tag-over-role
      role="progressbar"
      aria-label={step.label + " 进度"}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={percent}
      className={loopStates.progress}
    >
      <span
        className={cn(loopStates.progressBar, percent === undefined && "w-1/3 animate-pulse")}
        style={percent === undefined ? undefined : { width: percent + "%" }}
      />
    </span>
  );
}

function StepCard(props: {
  step: LoopStep;
  index: number;
  total: number;
  runs: number;
  stacked: boolean;
  selected: boolean;
  last: boolean;
  onOpen: (step: LoopStep, element: HTMLElement) => void;
}) {
  const { step, stacked } = props;
  const active = step.status === "done" || step.status === "running";
  return (
    <span
      className={cn(
        "flex min-w-0 flex-1 items-center",
        stacked ? "w-full flex-col gap-1.5" : "gap-1.5",
      )}
    >
      <button
        type="button"
        aria-expanded={props.selected}
        data-loop-step={step.id}
        style={step.status === "running" ? runningWash : undefined}
        className={cn(
          loopStates.card,
          cardStates[step.status],
          stacked && "w-full",
          props.selected && "ring-2 ring-ring",
        )}
        onClick={(event) => props.onOpen(step, event.currentTarget)}
      >
        <StepTop step={step} index={props.index} />
        <span className={loopStates.summary}>{step.summary ?? "等待轮次"}</span>
        <StepMeta step={step} />
        <span className="sr-only">
          ，{loopStepExtra(step, props.index, props.total, props.runs)}
        </span>
        {step.status === "running" ? <Progress step={step} /> : null}
      </button>
      {props.last ? null : <StepArrow active={active} vertical={stacked} />}
    </span>
  );
}

function moveFocus(event: ReactKeyboardEvent<HTMLDivElement>, total: number) {
  const buttons = Array.from(
    event.currentTarget.querySelectorAll<HTMLButtonElement>("[data-loop-step]"),
  );
  const at = buttons.indexOf(event.target as HTMLButtonElement);
  if (at < 0) return;
  const moves: Record<string, number> = {
    ArrowRight: at + 1,
    ArrowDown: at + 1,
    ArrowLeft: at - 1,
    ArrowUp: at - 1,
    Home: 0,
    End: total - 1,
  };
  const next = moves[event.key];
  if (next === undefined) return;
  event.preventDefault();
  buttons[Math.max(0, Math.min(total - 1, next))]?.focus();
}

function LoopSteps({ steps, runs, stacked, selectedId, onOpen }: StepsProps) {
  return (
    <div
      role="toolbar"
      tabIndex={-1}
      aria-label="循环步骤"
      className={cn("flex min-w-0 flex-1 items-stretch", stacked ? "flex-col gap-1.5" : "gap-1.5")}
      onKeyDown={(event) => moveFocus(event, steps.length)}
    >
      {steps.map((step, index) => (
        <StepCard
          key={step.id}
          step={step}
          index={index}
          total={steps.length}
          runs={runs.get(step.id) ?? 1}
          stacked={stacked}
          selected={selectedId === step.id}
          last={index === steps.length - 1}
          onOpen={onOpen}
        />
      ))}
    </div>
  );
}
function useLoopState(steps: LoopStep[], loops: LoopBack[]) {
  const valid = useMemo(() => validLoops(steps, loops), [steps, loops]);
  const runs = useMemo(() => {
    const map = new Map(steps.map((step) => [step.id, 1]));
    for (const loop of valid) map.set(loop.to, (map.get(loop.to) ?? 1) + loopCount(loop));
    return map;
  }, [steps, valid]);
  return { valid, runs, ...loopSummary(steps) };
}

function LoopBoard(props: {
  steps: LoopStep[];
  runs: Map<string, number>;
  loops: LoopBack[];
  stacked: boolean;
  activeLoop?: string;
  active?: string;
  open: ReturnType<typeof useLoopSelection>["open"];
}) {
  const board = useRef<HTMLDivElement>(null);
  return (
    <div ref={board} className={cn("flex", props.stacked ? "items-stretch gap-2" : "flex-col")}>
      <LoopSteps
        steps={props.steps}
        runs={props.runs}
        stacked={props.stacked}
        selectedId={props.active}
        onOpen={(step, element) => props.open({ step }, element)}
      />
      <LoopArcs
        steps={props.steps}
        loops={props.loops}
        board={board}
        stacked={props.stacked}
        activeLoop={props.activeLoop}
        selectedId={props.active}
        onOpen={(loop, element) => props.open({ loop }, element)}
      />
    </div>
  );
}

function LoopTail(props: {
  artifacts: AgentLoopProps["artifacts"];
  steps: LoopStep[];
  loops: LoopBack[];
  runs: Map<string, number>;
  formatTime: (ms: number) => string;
  active?: string;
  open: ReturnType<typeof useLoopSelection>["open"];
  opened: Opened | null;
  close: () => void;
  children?: AgentLoopProps["children"];
}) {
  return (
    <>
      <LoopArtifacts
        artifacts={props.artifacts ?? []}
        steps={props.steps}
        selectedId={props.active}
        onOpen={(artifact, element) => props.open({ artifact }, element)}
      />
      {props.children}
      {props.opened ? (
        <LoopDetail
          selection={props.opened.selection}
          anchor={props.opened.anchor}
          steps={props.steps}
          loops={props.loops}
          runs={props.runs}
          formatTime={props.formatTime}
          onClose={props.close}
        />
      ) : null}
    </>
  );
}

function selectedId(opened: Opened | null): string | undefined {
  if (!opened) return undefined;
  if ("step" in opened.selection) return opened.selection.step.id;
  if ("loop" in opened.selection) return loopId(opened.selection.loop);
  return opened.selection.artifact.id;
}

function LoopContent({
  props,
  root,
}: {
  props: AgentLoopProps;
  root: React.RefObject<HTMLDivElement | null>;
}) {
  const formatTime = props.formatTime ?? loopTime;
  const stacked = useStacked(root);
  const { opened, open, close } = useLoopSelection(root, props.onSelect);
  const { valid, runs, totals, status, running } = useLoopState(props.steps, props.loops ?? []);
  const active = selectedId(opened);
  return (
    <>
      <LoopHeader
        title={props.title ?? "Agent loop"}
        subtitle={props.subtitle}
        logo={props.logo}
        iteration={props.iteration ?? loopIteration(valid)}
        time={formatTime(totals.time)}
        tokens={loopTokens(totals.tokens)}
        status={status}
        running={running?.label}
      />
      <LoopBoard
        steps={props.steps}
        runs={runs}
        loops={valid}
        stacked={stacked}
        activeLoop={props.activeLoop}
        active={active}
        open={open}
      />
      <LoopTail
        artifacts={props.artifacts}
        steps={props.steps}
        loops={valid}
        runs={runs}
        formatTime={formatTime}
        active={active}
        open={open}
        opened={opened}
        close={close}
      >
        {props.children}
      </LoopTail>
    </>
  );
}

export function AgentLoop(props: AgentLoopProps) {
  const {
    steps: _s,
    loops: _l,
    artifacts: _a,
    activeLoop: _al,
    title: _t,
    subtitle: _st,
    logo: _lg,
    iteration: _it,
    onSelect: _os,
    children: _c,
    formatTime: _ft,
    className,
    ...rest
  } = props;
  const root = useRef<HTMLDivElement>(null);
  return (
    <section
      ref={root}
      data-slot="agent-loop"
      className={cn(loopStates.shell, className)}
      {...rest}
    >
      <LoopContent props={props} root={root} />
    </section>
  );
}
