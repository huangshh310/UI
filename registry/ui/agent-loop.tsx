// 本文件由 scripts/generate-registry.mjs 从组件源码生成，请勿手工修改。
"use client";

import {
  DEFAULT_DATA_STATE_LABELS,
  DataState,
  resolveDataStatus,
  type DataSourceProps,
  type DataStateLabels,
  type DataStatus,
  type DataStatusProps,
  useAdaptedData,
} from "@/components/ui/data-state";
import { cn } from "@/lib/utils";
import { Check, X } from "lucide-react";
import {
  type CSSProperties,
  type ComponentProps,
  type KeyboardEvent as ReactKeyboardEvent,
  type ReactNode,
  type RefObject,
  useCallback,
  useEffect,
  useId,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from "react";

export const loopStates = {
  shell:
    "@container [--loop-blue:var(--ui-info)] relative box-border flex w-full min-w-0 flex-col gap-5 rounded-2xl bg-card p-4 font-sans text-xs leading-4 text-card-foreground shadow-sm ring-1 ring-border/75 sm:p-5 [&_*]:box-border",
  header: "flex flex-wrap items-center gap-x-2 gap-y-1.5",
  title: "m-0 text-sm font-semibold tracking-[-0.01em] text-foreground",
  subtitle: "min-w-0 truncate text-xs text-muted-foreground",
  stats:
    "ml-auto flex shrink-0 flex-wrap items-center justify-end gap-x-3 gap-y-1 text-xs tabular-nums text-muted-foreground @max-[560px]:ml-0 @max-[560px]:w-full @max-[560px]:justify-start",
  badge:
    "inline-flex h-6 items-center gap-1.5 rounded-full px-2.5 text-xs font-medium whitespace-nowrap",
  card: "group/step relative m-0 flex h-[92px] min-w-0 flex-1 cursor-pointer appearance-none flex-col justify-between overflow-hidden rounded-[10px] border-0 px-3 pt-2.5 pb-2 text-left font-sans outline-none transition-[box-shadow,background-color,transform] duration-(--ui-duration-normal) focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring motion-reduce:transition-none",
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
  progressBar:
    "block h-full rounded-full bg-(--loop-blue) transition-[width] duration-(--ui-duration-slow)",
  modelTile:
    "inline-flex size-4 shrink-0 items-center justify-center rounded bg-card/90 text-foreground shadow-2xs ring-1 ring-border/50 [&_svg]:size-3",
  toolTile:
    "inline-flex size-[18px] shrink-0 items-center justify-center rounded-[5px] bg-card text-foreground shadow-2xs ring-1 ring-border/60 [&_svg]:size-2.5",
  loopButton:
    "absolute z-1 m-0 inline-flex h-5 -translate-x-1/2 -translate-y-1/2 cursor-pointer appearance-none items-center gap-1.5 rounded-full border-0 bg-card px-2 font-sans text-[11px] leading-none whitespace-nowrap shadow-xs ring-1 ring-border/80 outline-none transition-[box-shadow,color] hover:ring-border focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring",
  artifact:
    "group/artifact m-0 flex min-w-0 cursor-pointer appearance-none flex-col gap-2 rounded-[10px] border-0 bg-transparent p-1 pb-2 text-left font-sans outline-none transition-colors hover:bg-muted/45 focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring",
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

export interface AgentLoopData {
  steps: LoopStep[];
  loops?: LoopBack[];
  artifacts?: LoopArtifact[];
  iteration?: number;
  activeLoop?: string;
}

export interface AgentLoopLabels extends DataStateLabels {
  defaultTitle: string;
  iteration: (count: number) => string;
  tokens: (value: string) => string;
  statusQueued: string;
  statusRunning: string;
  statusDone: string;
  statusFailed: string;
  stepsRegion: string;
  waitingSummary: string;
  stepProgress: (label: string) => string;
  stepPosition: (index: number, total: number) => string;
  stepRuns: (count: number) => string;
  loopRoute: (from: string, to: string) => string;
  loopCount: (count: number) => string;
  loopBadge: string;
  loopFallbackTitle: string;
  artifactsTitle: string;
  artifactScreenshot: string;
  artifactLog: string;
  artifactPending: string;
  artifactPass: string;
  artifactFail: string;
  detailClose: string;
  detailTitle: (name: string) => string;
  metricTime: string;
  metricTokens: string;
  metricRuns: string;
}

export interface AgentLoopBaseProps
  extends Omit<ComponentProps<"article">, "title" | "children" | "onSelect">, DataStatusProps {
  title?: ReactNode;
  subtitle?: ReactNode;
  logo?: ReactNode;
  selected?: LoopSelection;
  defaultSelected?: LoopSelection;
  onSelectedChange?: (selection: LoopSelection) => void;
  onSelect?: (selection: LoopSelection) => void;
  children?: ReactNode;
  formatTime?: (ms: number) => string;
  formatValue?: (value: number) => string;
  labels?: Partial<AgentLoopLabels>;
}

export type AgentLoopProps<TSource = AgentLoopData> = AgentLoopBaseProps &
  DataSourceProps<AgentLoopData, TSource>;
const agentPalette = [
  "var(--ui-palette-purple)",
  "var(--ui-palette-teal)",
  "var(--ui-palette-amber)",
  "var(--ui-palette-blue)",
  "var(--ui-palette-pink)",
];

function hash(id: string): number {
  let seed = 5381;
  for (let i = 0; i < id.length; i++) seed = (seed * 33) ^ id.charCodeAt(i);
  return seed >>> 0;
}

function PixelMark(props: { id: string; color?: string; index?: number; working?: boolean }) {
  const seed = hash(props.id);
  const color = props.color ?? agentPalette[(props.index ?? 0) % agentPalette.length]!;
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
    running: "bg-info-soft text-info",
    done: "bg-success-soft text-success",
    failed: "bg-destructive-soft text-destructive",
    queued: "bg-muted text-muted-foreground",
  };
  return cn(loopStates.badge, tones[status]);
}

function statusLabel(
  status: LoopStatus,
  labels: AgentLoopLabels = DEFAULT_AGENT_LOOP_LABELS,
): string {
  return loopStatusText(status, labels);
}
function artifactStatusLabel(
  status: NonNullable<LoopArtifact["status"]>,
  labels: AgentLoopLabels,
): string {
  return {
    pending: labels.artifactPending,
    pass: labels.artifactPass,
    fail: labels.artifactFail,
  }[status];
}

const statusPillClass: Record<"pass" | "fail", string> = {
  pass: "bg-success/15 text-success",
  fail: "bg-destructive/15 text-destructive",
};

function StatusPill({
  status,
  labels,
}: {
  status?: LoopArtifact["status"];
  labels: AgentLoopLabels;
}) {
  if (!status || status === "pending") return null;
  return (
    <span
      className={cn(
        "absolute top-1.5 right-1.5 z-1 rounded-full px-1.5 py-0.5 text-[10px] leading-none font-medium backdrop-blur-xs",
        statusPillClass[status],
      )}
    >
      {artifactStatusLabel(status, labels)}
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
  if (artifact.preview) {
    return (
      <span className="flex size-full items-center justify-center p-2">{artifact.preview}</span>
    );
  }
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
  labels: AgentLoopLabels;
  onOpen: (artifact: LoopArtifact, element: HTMLElement) => void;
}

function ArtifactTile(props: {
  artifact: LoopArtifact;
  step?: string;
  selected: boolean;
  labels: AgentLoopLabels;
  onOpen: (artifact: LoopArtifact, element: HTMLElement) => void;
}) {
  const { artifact, step, labels } = props;
  const status = artifact.status ?? "pending";
  const kindLabel = artifact.kind === "screenshot" ? labels.artifactScreenshot : labels.artifactLog;
  const sub =
    artifact.meta ??
    [status === "pending" ? labels.artifactPending : kindLabel, step].filter(Boolean).join(" · ");
  return (
    <button
      type="button"
      data-slot="agent-loop-artifact"
      aria-expanded={props.selected}
      className={cn(loopStates.artifact, props.selected && "bg-muted/50 ring-2 ring-ring")}
      onClick={(event) => props.onOpen(artifact, event.currentTarget)}
    >
      <span aria-hidden="true" className={loopStates.thumb}>
        <ThumbContent artifact={artifact} />
        <StatusPill status={artifact.status} labels={labels} />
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
      <span className="sr-only">，{artifactStatusLabel(status, labels)}</span>
    </button>
  );
}

function LoopArtifacts({ artifacts, steps, selectedId, labels, onOpen }: ArtifactsProps) {
  if (artifacts.length === 0) return null;
  return (
    <div
      data-slot="agent-loop-artifacts"
      className="flex flex-col gap-3 border-t border-border/75 pt-4"
    >
      <div className="flex items-baseline gap-2">
        <h3 className="m-0 text-xs font-semibold text-foreground">{labels.artifactsTitle}</h3>
        <span className="text-xs tabular-nums text-muted-foreground">{artifacts.length}</span>
      </div>
      <div className="grid grid-cols-[repeat(auto-fill,minmax(132px,1fr))] gap-2.5 @max-[560px]:grid-cols-2">
        {artifacts.map((artifact) => (
          <ArtifactTile
            key={artifact.id}
            artifact={artifact}
            step={steps.find((item) => item.id === artifact.step)?.label}
            selected={selectedId === artifact.id}
            labels={labels}
            onOpen={onOpen}
          />
        ))}
      </div>
    </div>
  );
}

function artifactTone(
  status: "pass" | "fail" | "pending",
  labels: AgentLoopLabels,
): { status: LoopStatus; text: string } {
  const map: Record<"pass" | "fail" | "pending", { status: LoopStatus; text: string }> = {
    pass: { status: "done", text: labels.artifactPass },
    fail: { status: "failed", text: labels.artifactFail },
    pending: { status: "queued", text: labels.artifactPending },
  };
  return map[status];
}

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

function ArtifactDetail({
  artifact,
  steps,
  labels,
}: {
  artifact: LoopArtifact;
  steps: LoopStep[];
  labels: AgentLoopLabels;
}) {
  const tone = artifactTone(artifact.status ?? "pending", labels);
  const stepLabel = steps.find((item) => item.id === artifact.step)?.label;
  const subtitle = artifact.detail ?? [stepLabel, artifact.meta].filter(Boolean).join(" · ");
  const kindText = artifact.kind === "screenshot" ? labels.artifactScreenshot : labels.artifactLog;
  return (
    <>
      <div className="flex items-center gap-2">
        <span className={statusBadge("queued")}>{kindText}</span>
        <span className={statusBadge(tone.status)}>{tone.text}</span>
      </div>
      <span className={loopStates.panelTitle}>{artifact.title}</span>
      {subtitle ? <p className="m-0 text-[11px] text-muted-foreground">{subtitle}</p> : null}
      <ArtifactPreview artifact={artifact} />
    </>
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
interface HeaderProps {
  titleId: string;
  title: ReactNode;
  subtitle?: ReactNode;
  logo?: ReactNode;
  showStats: boolean;
  iteration: number;
  time: string;
  tokens: string;
  status: LoopStatus;
  running?: string;
  labels: AgentLoopLabels;
}

function LoopHeader(props: HeaderProps) {
  const { labels } = props;
  const badge = statusLabel(props.status, labels) + (props.running ? ` · ${props.running}` : "");
  return (
    <header data-slot="agent-loop-header" className={loopStates.header}>
      <h2 id={props.titleId} className={loopStates.title}>
        {props.title}
      </h2>
      {props.logo ? (
        <span
          className="inline-flex shrink-0 items-center text-foreground/80 [&_svg]:size-3.5"
          aria-hidden="true"
        >
          {props.logo}
        </span>
      ) : null}
      {props.subtitle ? <span className={loopStates.subtitle}>{props.subtitle}</span> : null}
      {props.showStats ? (
        <>
          <span data-slot="agent-loop-stats" className={loopStates.stats}>
            <span>{labels.iteration(props.iteration)}</span>
            {props.time ? <span>{props.time}</span> : null}
            {props.tokens ? <span>{labels.tokens(props.tokens)}</span> : null}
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
        </>
      ) : null}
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
  labels: AgentLoopLabels;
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

const arcDepth = (index: number) => 26 + index * 28;
const arcLane = (index: number) => 15 + index * 21;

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
          const node = host.querySelector<HTMLElement>(`[data-loop-step="${step.id}"]`);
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

const horizontalArc = (from: number, to: number, depth: number) =>
  `M ${from} 2 V ${depth - 5} Q ${from} ${depth} ${from - 5} ${depth} H ${to + 5} Q ${to} ${depth} ${to} ${depth - 5} V 8`;

const verticalArc = (fromY: number, toY: number, laneX: number) =>
  `M 2 ${fromY} H ${laneX - 5} Q ${laneX} ${fromY} ${laneX} ${fromY - 5} V ${toY + 5} Q ${laneX} ${toY} ${laneX - 5} ${toY} H 8`;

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

function pillExtra(
  steps: LoopStep[],
  item: ArcItem,
  labels: AgentLoopLabels,
  compact?: boolean,
): string {
  const times = labels.loopCount(item.count);
  const route = loopRoute(steps, item.loop, labels);
  return compact
    ? [item.loop.label, route, times].filter(Boolean).join("，")
    : `${route}，${times}`;
}

function LoopPill(props: {
  steps: LoopStep[];
  item: ArcItem;
  selected: boolean;
  compact?: boolean;
  labels: AgentLoopLabels;
  onOpen: (loop: LoopBack, element: HTMLElement) => void;
}) {
  const { item, compact, labels } = props;
  const extra = pillExtra(props.steps, item, labels, compact);
  const pos = compact
    ? { left: item.lane, top: (item.from + item.to) / 2 }
    : { left: (item.from + item.to) / 2, top: item.lane };
  return (
    <button
      type="button"
      data-slot="agent-loop-arc"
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
  labels: AgentLoopLabels;
  onOpen: (loop: LoopBack, element: HTMLElement) => void;
}) {
  const height = arcDepth(props.items.length - 1) + 18;
  return (
    <div data-slot="agent-loop-arcs" className="relative w-full" style={{ height }}>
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
          labels={props.labels}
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
  labels: AgentLoopLabels;
  onOpen: (loop: LoopBack, element: HTMLElement) => void;
}) {
  const width = arcLane(props.items.length - 1) + 15;
  return (
    <div data-slot="agent-loop-arcs" className="relative shrink-0" style={{ width }}>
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
          labels={props.labels}
          onOpen={props.onOpen}
        />
      ))}
    </div>
  );
}

function LoopArcs({
  steps,
  loops,
  board,
  stacked,
  activeLoop,
  selectedId,
  labels,
  onOpen,
}: LoopsProps) {
  const metrics = useStepMetrics(board, steps, stacked);
  if (loops.length === 0) return null;
  const items = buildItems(steps, loops, metrics, stacked, activeLoop);
  return stacked ? (
    <LoopVertical
      steps={steps}
      items={items}
      selectedId={selectedId}
      labels={labels}
      onOpen={onOpen}
    />
  ) : (
    <LoopDesktop
      steps={steps}
      items={items}
      selectedId={selectedId}
      labels={labels}
      onOpen={onOpen}
    />
  );
}
const statusOrder: LoopStatus[] = ["failed", "running", "done", "queued"];
const exactNumber = new Intl.NumberFormat();

export const DEFAULT_AGENT_LOOP_LABELS: AgentLoopLabels = {
  ...DEFAULT_DATA_STATE_LABELS,
  defaultTitle: "Agent loop",
  iteration: (count) => `Iteration ${count}`,
  tokens: (value) => `${value} tokens`,
  statusQueued: "排队中",
  statusRunning: "运行中",
  statusDone: "已完成",
  statusFailed: "失败",
  stepsRegion: "循环步骤",
  waitingSummary: "等待轮次",
  stepProgress: (label) => `${label} 进度`,
  stepPosition: (index, total) => `第 ${index} / ${total} 步`,
  stepRuns: (count) => `执行 ${count} 次`,
  loopRoute: (from, to) => `${from} 回到 ${to}`,
  loopCount: (count) => (count === 0 ? "未触发" : `${count} 次`),
  loopBadge: "回退",
  loopFallbackTitle: "回环",
  artifactsTitle: "产物",
  artifactScreenshot: "截图",
  artifactLog: "日志",
  artifactPending: "待处理",
  artifactPass: "通过",
  artifactFail: "失败",
  detailClose: "关闭详情",
  detailTitle: (name) => `${name} 详情`,
  metricTime: "耗时",
  metricTokens: "Token",
  metricRuns: "执行",
};

export function loopTime(ms: number): string {
  if (!Number.isFinite(ms) || ms <= 0) return "";
  if (ms < 60_000) return `${Math.round(ms / 1000)}s`;
  const minutes = Math.floor(ms / 60_000);
  const seconds = Math.round((ms % 60_000) / 1000);
  return `${minutes}m ${String(seconds).padStart(2, "0")}s`;
}

function trim(value: number): string {
  if (value >= 10) return String(Math.round(value));
  return String(Math.round(value * 10) / 10);
}

export function loopTokens(tokens: number | undefined): string {
  if (tokens === undefined || !Number.isFinite(tokens) || tokens <= 0) return "";
  if (tokens < 1000) return String(Math.round(tokens));
  if (tokens < 1_000_000) return `${trim(tokens / 1000)}K`;
  return `${trim(tokens / 1_000_000)}M`;
}

function loopTokensExact(
  tokens: number | undefined,
  formatValue?: (value: number) => string,
): string {
  if (tokens === undefined || !Number.isFinite(tokens) || tokens <= 0) return "";
  const rounded = Math.round(tokens);
  return formatValue ? formatValue(rounded) : exactNumber.format(rounded);
}

function loopTotals(steps: LoopStep[]): { time: number; tokens: number } {
  return steps.reduce(
    (sum, step) => ({
      time: sum.time + (step.time ?? 0),
      tokens: sum.tokens + (step.tokens ?? 0),
    }),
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
  return loop.id ?? `${loop.from}>${loop.to}`;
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

function loopRoute(
  steps: LoopStep[],
  loop: LoopBack,
  labels: AgentLoopLabels = DEFAULT_AGENT_LOOP_LABELS,
): string {
  const from = steps.find((step) => step.id === loop.from)?.label ?? loop.from;
  const to = steps.find((step) => step.id === loop.to)?.label ?? loop.to;
  return labels.loopRoute(from, to);
}

function loopArrowRoute(steps: LoopStep[], loop: LoopBack): string {
  const from = steps.find((step) => step.id === loop.from)?.label ?? loop.from;
  const to = steps.find((step) => step.id === loop.to)?.label ?? loop.to;
  return `${from} → ${to}`;
}

function loopStatusText(
  status: LoopStatus,
  labels: AgentLoopLabels = DEFAULT_AGENT_LOOP_LABELS,
): string {
  return {
    queued: labels.statusQueued,
    running: labels.statusRunning,
    done: labels.statusDone,
    failed: labels.statusFailed,
  }[status];
}

function loopStepExtra(
  step: LoopStep,
  at: number,
  total: number,
  runs: number,
  labels: AgentLoopLabels = DEFAULT_AGENT_LOOP_LABELS,
  formatTime: (ms: number) => string = loopTime,
): string {
  return [
    labels.stepPosition(at + 1, total),
    loopStatusText(step.status, labels),
    step.model,
    step.time ? formatTime(step.time) : undefined,
    runs > 0 ? labels.stepRuns(runs) : undefined,
  ]
    .filter(Boolean)
    .join("，");
}
interface Opened {
  selection: Exclude<LoopSelection, null>;
  anchor: LoopAnchor;
  trigger: HTMLElement | null;
}

const DEFAULT_ANCHOR: LoopAnchor = { top: 56, left: 16 };

function useStacked(root: RefObject<HTMLElement | null>): boolean {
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
  root: RefObject<HTMLElement | null>,
  opened: Opened | null,
  clear: (restore: boolean) => void,
) {
  useEffect(() => {
    if (!opened) return;
    const dismiss = (event: PointerEvent) => {
      const target = event.target as Node;
      if (root.current?.querySelector("dialog")?.contains(target)) return;
      if (opened.trigger?.contains(target)) return;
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

function computeAnchor(
  root: RefObject<HTMLElement | null>,
  selection: Exclude<LoopSelection, null>,
  element: HTMLElement,
): LoopAnchor {
  const host = root.current?.getBoundingClientRect();
  if (!host) return DEFAULT_ANCHOR;
  const rect = element.getBoundingClientRect();
  const below = rect.bottom - host.top + 8;
  const top = "artifact" in selection ? Math.max(8, rect.top - host.top - 220) : below;
  const left = Math.max(8, Math.min(rect.left - host.left, Math.max(8, host.width - 296)));
  return { top, left };
}

interface UseLoopSelectionOptions {
  root: RefObject<HTMLElement | null>;
  selected?: LoopSelection;
  defaultSelected?: LoopSelection;
  onSelectedChange?: (selection: LoopSelection) => void;
  onSelect?: (selection: LoopSelection) => void;
}

function useLoopSelection({
  root,
  selected,
  defaultSelected,
  onSelectedChange,
  onSelect,
}: UseLoopSelectionOptions) {
  const controlled = selected !== undefined;
  const [innerSelection, setInnerSelection] = useState<LoopSelection>(defaultSelected ?? null);
  const [anchor, setAnchor] = useState<LoopAnchor>(DEFAULT_ANCHOR);
  const [trigger, setTrigger] = useState<HTMLElement | null>(null);

  const currentSelection = controlled ? selected : innerSelection;
  const opened: Opened | null = currentSelection
    ? { selection: currentSelection, anchor, trigger }
    : null;

  const emit = useCallback(
    (next: LoopSelection) => {
      onSelectedChange?.(next);
      onSelect?.(next);
    },
    [onSelectedChange, onSelect],
  );

  const open = useCallback(
    (selection: Exclude<LoopSelection, null>, element: HTMLElement) => {
      setAnchor(computeAnchor(root, selection, element));
      setTrigger(element);
      if (!controlled) setInnerSelection(selection);
      emit(selection);
    },
    [controlled, emit, root],
  );

  const clear = useCallback(
    (restore: boolean) => {
      if (restore) trigger?.focus();
      if (!controlled) setInnerSelection(null);
      emit(null);
    },
    [controlled, emit, trigger],
  );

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
  labels: AgentLoopLabels;
  formatTime: (ms: number) => string;
  formatValue?: (value: number) => string;
  onOpen: (step: LoopStep, element: HTMLElement) => void;
}

function StepMeta({
  step,
  labels,
  formatValue,
}: {
  step: LoopStep;
  labels: AgentLoopLabels;
  formatValue?: (value: number) => string;
}) {
  const tokens =
    step.tokens !== undefined && formatValue ? formatValue(step.tokens) : loopTokens(step.tokens);
  return (
    <span className={loopStates.meta}>
      {tokens ? (
        <span className="truncate">{labels.tokens(tokens)}</span>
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

function Progress({ step, labels }: { step: LoopStep; labels: AgentLoopLabels }) {
  const percent = step.progress === undefined ? undefined : Math.round(step.progress * 100);
  return (
    <span
      // oxlint-disable-next-line jsx-a11y/prefer-tag-over-role
      role="progressbar"
      aria-label={labels.stepProgress(step.label)}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={percent}
      className={loopStates.progress}
    >
      <span
        className={cn(loopStates.progressBar, percent === undefined && "w-1/3 animate-pulse")}
        style={percent === undefined ? undefined : { width: `${percent}%` }}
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
  labels: AgentLoopLabels;
  formatTime: (ms: number) => string;
  formatValue?: (value: number) => string;
  onOpen: (step: LoopStep, element: HTMLElement) => void;
}) {
  const { step, stacked, labels } = props;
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
        data-slot="agent-loop-step"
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
        <span className={loopStates.summary}>{step.summary ?? labels.waitingSummary}</span>
        <StepMeta step={step} labels={labels} formatValue={props.formatValue} />
        <span className="sr-only">
          ，{loopStepExtra(step, props.index, props.total, props.runs, labels, props.formatTime)}
        </span>
        {step.status === "running" ? <Progress step={step} labels={labels} /> : null}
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

function LoopSteps(props: StepsProps) {
  const { steps, runs, stacked, selectedId, labels, formatTime, formatValue, onOpen } = props;
  return (
    <div
      data-slot="agent-loop-steps"
      role="toolbar"
      tabIndex={-1}
      aria-label={labels.stepsRegion}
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
          labels={labels}
          formatTime={formatTime}
          formatValue={formatValue}
          onOpen={onOpen}
        />
      ))}
    </div>
  );
}
function nativeSectionProps<TSource>(props: AgentLoopProps<TSource>) {
  const {
    data: _data,
    adapter: _adapter,
    status: _status,
    error: _error,
    onRetry: _onRetry,
    loadingState: _loadingState,
    emptyState: _emptyState,
    errorState: _errorState,
    title: _title,
    subtitle: _subtitle,
    logo: _logo,
    selected: _selected,
    defaultSelected: _defaultSelected,
    onSelectedChange: _onSelectedChange,
    onSelect: _onSelect,
    children: _children,
    formatTime: _formatTime,
    formatValue: _formatValue,
    labels: _labels,
    className: _className,
    ...rest
  } = props;
  return rest;
}

const EMPTY_STEPS: LoopStep[] = [];
const EMPTY_LOOPS: LoopBack[] = [];

function useLoopState(data: AgentLoopData | undefined) {
  const steps = data?.steps ?? EMPTY_STEPS;
  const loops = data?.loops ?? EMPTY_LOOPS;
  const valid = useMemo(() => validLoops(steps, loops), [steps, loops]);
  const runs = useMemo(() => {
    const map = new Map(steps.map((step) => [step.id, 1]));
    for (const loop of valid) map.set(loop.to, (map.get(loop.to) ?? 1) + loopCount(loop));
    return map;
  }, [steps, valid]);
  return { valid, runs, ...loopSummary(steps) };
}

function resolveSelectedId(opened: Opened | null): string | undefined {
  if (!opened) return undefined;
  if ("step" in opened.selection) return opened.selection.step.id;
  if ("loop" in opened.selection) return loopId(opened.selection.loop);
  return opened.selection.artifact.id;
}

function formatTotalTokens(tokens: number, formatValue?: (value: number) => string): string {
  if (tokens <= 0) return "";
  return formatValue ? formatValue(tokens) : loopTokens(tokens);
}

interface BoardProps {
  steps: LoopStep[];
  runs: Map<string, number>;
  loops: LoopBack[];
  stacked: boolean;
  activeLoop?: string;
  active?: string;
  labels: AgentLoopLabels;
  formatTime: (ms: number) => string;
  formatValue?: (value: number) => string;
  open: ReturnType<typeof useLoopSelection>["open"];
}

function LoopBoard(props: BoardProps) {
  const board = useRef<HTMLDivElement>(null);
  return (
    <div
      ref={board}
      data-slot="agent-loop-board"
      className={cn("flex", props.stacked ? "items-stretch gap-2" : "flex-col")}
    >
      <LoopSteps
        steps={props.steps}
        runs={props.runs}
        stacked={props.stacked}
        selectedId={props.active}
        labels={props.labels}
        formatTime={props.formatTime}
        formatValue={props.formatValue}
        onOpen={(step, element) => props.open({ step }, element)}
      />
      <LoopArcs
        steps={props.steps}
        loops={props.loops}
        board={board}
        stacked={props.stacked}
        activeLoop={props.activeLoop}
        selectedId={props.active}
        labels={props.labels}
        onOpen={(loop, element) => props.open({ loop }, element)}
      />
    </div>
  );
}

interface ContentProps {
  data: AgentLoopData;
  props: AgentLoopBaseProps;
  root: RefObject<HTMLElement | null>;
  labels: AgentLoopLabels;
  valid: LoopBack[];
  runs: Map<string, number>;
}

function LoopBodyContent({ data, props, root, labels, valid, runs }: ContentProps) {
  const formatTime = props.formatTime ?? loopTime;
  const stacked = useStacked(root);
  const { opened, open, close } = useLoopSelection({
    root,
    selected: props.selected,
    defaultSelected: props.defaultSelected,
    onSelectedChange: props.onSelectedChange,
    onSelect: props.onSelect,
  });
  const active = resolveSelectedId(opened);

  return (
    <>
      <LoopBoard
        steps={data.steps}
        runs={runs}
        loops={valid}
        stacked={stacked}
        activeLoop={data.activeLoop}
        active={active}
        labels={labels}
        formatTime={formatTime}
        formatValue={props.formatValue}
        open={open}
      />
      <LoopArtifacts
        artifacts={data.artifacts ?? []}
        steps={data.steps}
        selectedId={active}
        labels={labels}
        onOpen={(artifact, element) => open({ artifact }, element)}
      />
      {props.children}
      {opened ? (
        <LoopDetail
          selection={opened.selection}
          anchor={opened.anchor}
          steps={data.steps}
          loops={valid}
          runs={runs}
          labels={labels}
          formatTime={formatTime}
          formatValue={props.formatValue}
          onClose={close}
        />
      ) : null}
    </>
  );
}

interface RegionProps extends Omit<ContentProps, "data"> {
  data: AgentLoopData | undefined;
  status: DataStatus;
}

function LoopDataRegion({ props, data, status, root, labels, valid, runs }: RegionProps) {
  return (
    <DataState
      status={status}
      error={props.error}
      onRetry={props.onRetry}
      loadingState={props.loadingState}
      emptyState={props.emptyState}
      errorState={props.errorState}
      labels={labels}
      skeletonRows={3}
    >
      {data ? (
        <LoopBodyContent
          data={data}
          props={props}
          root={root}
          labels={labels}
          valid={valid}
          runs={runs}
        />
      ) : null}
    </DataState>
  );
}

export function AgentLoop<TSource = AgentLoopData>(props: AgentLoopProps<TSource>) {
  const data = useAdaptedData(props);
  const status = resolveDataStatus(props.status, !data?.steps.length);
  const labels = useMemo(() => ({ ...DEFAULT_AGENT_LOOP_LABELS, ...props.labels }), [props.labels]);
  const formatTime = props.formatTime ?? loopTime;
  const { valid, runs, totals, status: runStatus, running } = useLoopState(data);
  const root = useRef<HTMLElement>(null);
  const titleId = useId();

  return (
    <article
      ref={root}
      aria-labelledby={titleId}
      aria-busy={status === "loading" || undefined}
      data-slot="agent-loop"
      data-status={status}
      className={cn(loopStates.shell, props.className)}
      {...nativeSectionProps(props)}
    >
      <LoopHeader
        titleId={titleId}
        title={props.title ?? labels.defaultTitle}
        subtitle={props.subtitle}
        logo={props.logo}
        showStats={status === "success"}
        iteration={data?.iteration ?? loopIteration(valid)}
        time={formatTime(totals.time)}
        tokens={formatTotalTokens(totals.tokens, props.formatValue)}
        status={runStatus}
        running={running?.label}
        labels={labels}
      />
      <LoopDataRegion
        props={props}
        data={data}
        status={status}
        root={root}
        labels={labels}
        valid={valid}
        runs={runs}
      />
    </article>
  );
}
