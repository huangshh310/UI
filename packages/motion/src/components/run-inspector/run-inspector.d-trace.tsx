import { cn } from "@matt-ui/utils";
import { motion } from "motion/react";
import type { KeyboardEvent as ReactKeyboardEvent } from "react";
import { computeBarRect, formatRiDuration } from "./run-inspector.a-model.js";
import { RiSpanGlyph } from "./run-inspector.b-icons.js";
import type { RunInspectorLabels, RunSpan } from "./run-inspector.types.js";
import { riCallBarClass } from "./run-inspector.variants.js";

function callStatusText(status: RunSpan["status"], labels: RunInspectorLabels): string {
  if (status === "failed") return labels.statusFailed;
  if (status === "running") return labels.statusRunning;
  if (status === "waiting") return labels.statusWaiting;
  return labels.statusDone;
}

function RunCallDetailBody({ call, labels }: { call: RunSpan; labels: RunInspectorLabels }) {
  const prefix = call.kind === "llm" ? labels.promptPrefix : labels.argsPrefix;
  const rawInput = call.input ?? call.args;
  const outputText = call.output ?? call.result;
  return (
    <>
      {call.error ? (
        <p className="m-0 text-xs font-medium text-destructive">{call.error}</p>
      ) : outputText ? (
        <p className="m-0 line-clamp-3 text-xs text-foreground/85">{outputText}</p>
      ) : null}
      {rawInput ? (
        <p className="m-0 truncate font-mono text-[11px] text-muted-foreground">
          <span className="mr-1.5 font-sans font-medium text-muted-foreground/80">{prefix}</span>
          {rawInput}
        </p>
      ) : null}
    </>
  );
}

function RunCallDetailDrawer({
  detailId,
  call,
  reducedMotion,
  labels,
}: {
  detailId: string;
  call: RunSpan;
  reducedMotion: boolean;
  labels: RunInspectorLabels;
}) {
  const what = call.tool ?? call.model ?? call.kind;
  return (
    <motion.div
      id={detailId}
      data-ri-detail={call.id}
      initial={reducedMotion ? false : { opacity: 0, y: -4 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
      className="my-1 flex flex-col gap-1 rounded-[7px] bg-secondary/80 px-2.5 py-2 text-xs leading-[17px]"
    >
      <div className="flex items-center justify-between gap-2">
        <span className="truncate font-mono text-[11px] font-medium text-foreground">{what}</span>
        <span
          className={cn(
            "shrink-0 text-[11px] font-medium",
            call.status === "failed" ? "text-destructive" : "text-muted-foreground",
          )}
        >
          {callStatusText(call.status, labels)}
        </span>
      </div>
      <RunCallDetailBody call={call} labels={labels} />
    </motion.div>
  );
}

interface RunCallRowProps {
  call: RunSpan;
  open: boolean;
  winStart: number;
  winEnd: number;
  clock: number;
  reducedMotion: boolean;
  labels: RunInspectorLabels;
  onToggleCall: (id: string) => void;
  onCloseCall: () => void;
}

function RunCallMiniBar({
  leftPct,
  widthPct,
  call,
  reducedMotion,
}: {
  leftPct: number;
  widthPct: number;
  call: RunSpan;
  reducedMotion: boolean;
}) {
  return (
    <span
      aria-hidden="true"
      className="relative h-2 w-14 overflow-hidden rounded-[3px] bg-foreground/[0.045]"
    >
      <span
        style={{ left: `${leftPct.toFixed(1)}%`, width: `${widthPct.toFixed(1)}%` }}
        className={riCallBarClass(call.kind, call.status, reducedMotion)}
      >
        {call.status === "running" && !reducedMotion ? (
          <motion.span
            aria-hidden="true"
            animate={{ x: ["-120%", "280%"] }}
            transition={{ duration: 1.25, repeat: Infinity, ease: "linear" }}
            className="pointer-events-none absolute inset-y-0 w-5 bg-linear-to-r from-transparent via-white/75 to-transparent"
          />
        ) : null}
      </span>
    </span>
  );
}

function RunCallRowCells({
  call,
  rect,
  durationText,
  reducedMotion,
}: {
  call: RunSpan;
  rect: { leftPct: number; widthPct: number };
  durationText: string;
  reducedMotion: boolean;
}) {
  return (
    <>
      <span className="inline-flex size-4 items-center justify-center">
        <RiSpanGlyph icon={call.icon} kind={call.kind} />
      </span>
      <span className="min-w-0 truncate text-foreground">{call.name}</span>
      <RunCallMiniBar
        leftPct={rect.leftPct}
        widthPct={rect.widthPct}
        call={call}
        reducedMotion={reducedMotion}
      />
      <span
        className={cn(
          "text-right text-[11px] tabular-nums",
          call.status === "failed" ? "font-medium text-destructive" : "text-muted-foreground",
        )}
      >
        {durationText}
      </span>
    </>
  );
}

const formatRowAria = (call: RunSpan, durationText: string, labels: RunInspectorLabels) =>
  `${call.name}，${durationText}${call.status === "failed" ? `，${labels.statusFailed}` : ""}`;

function RunCallRow(p: RunCallRowProps) {
  const detailId = `ri-call-${p.call.id}`;
  const rect = computeBarRect(p.call, p.winStart, p.winEnd, p.clock);
  const durationText =
    p.call.status === "running" ? "…" : formatRiDuration((p.call.end ?? p.clock) - p.call.start);

  return (
    <motion.div
      initial={p.reducedMotion ? false : { opacity: 0, y: 4 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
      className="flex flex-col"
    >
      <button
        type="button"
        data-ri-call={p.call.id}
        data-status={p.call.status}
        aria-expanded={p.open}
        aria-controls={p.open ? detailId : undefined}
        aria-label={formatRowAria(p.call, durationText, p.labels)}
        onClick={() => p.onToggleCall(p.call.id)}
        onKeyDown={(e: ReactKeyboardEvent<HTMLButtonElement>) => {
          if (e.key === "Escape" && p.open) {
            e.preventDefault();
            p.onCloseCall();
          }
        }}
        className={cn(
          "grid h-6 w-full cursor-pointer grid-cols-[16px_minmax(0,1fr)_56px_40px] items-center gap-1.5 rounded-md border-0 px-1.5 text-left text-xs transition-colors",
          "focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring",
          p.open ? "bg-accent" : "bg-transparent hover:bg-accent/70",
        )}
      >
        <RunCallRowCells
          call={p.call}
          rect={rect}
          durationText={durationText}
          reducedMotion={p.reducedMotion}
        />
      </button>
      {p.open ? (
        <RunCallDetailDrawer
          detailId={detailId}
          call={p.call}
          reducedMotion={p.reducedMotion}
          labels={p.labels}
        />
      ) : null}
    </motion.div>
  );
}

export interface RunAgentTraceListProps {
  calls: readonly RunSpan[];
  winStart: number;
  winEnd: number;
  clock: number;
  openCallId: string | null;
  expanded: boolean;
  maxVisible: number;
  reducedMotion: boolean;
  labels: RunInspectorLabels;
  onToggleExpand: () => void;
  onToggleCall: (id: string) => void;
  onCloseCall: () => void;
}

export function RunAgentTraceList(p: RunAgentTraceListProps) {
  if (p.calls.length === 0) return null;
  const hasOverflow = p.calls.length > p.maxVisible;
  const visible = hasOverflow && !p.expanded ? p.calls.slice(0, p.maxVisible) : p.calls;
  const hiddenCount = p.calls.length - p.maxVisible;

  return (
    <div className="mt-0.5 flex flex-col gap-[1px] border-t border-border/70 pt-1.5">
      {visible.map((call) => (
        <RunCallRow
          key={call.id}
          call={call}
          open={p.openCallId === call.id}
          winStart={p.winStart}
          winEnd={p.winEnd}
          clock={p.clock}
          reducedMotion={p.reducedMotion}
          labels={p.labels}
          onToggleCall={p.onToggleCall}
          onCloseCall={p.onCloseCall}
        />
      ))}
      {hasOverflow ? (
        <button
          type="button"
          data-ri-more=""
          onClick={p.onToggleExpand}
          className="mt-0.5 inline-flex h-[22px] w-fit cursor-pointer items-center rounded-md border-0 bg-transparent px-1.5 text-[11.5px] font-medium text-muted-foreground transition-colors hover:bg-accent hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-ring"
        >
          {p.expanded ? p.labels.showLess : p.labels.moreCalls(hiddenCount)}
        </button>
      ) : null}
    </div>
  );
}
