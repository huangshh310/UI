import { cn } from "@matt-ui/utils";
import { motion } from "motion/react";
import type { KeyboardEvent as ReactKeyboardEvent } from "react";
import {
  buildWmTicks,
  collectUsedPhaseKinds,
  formatWmClock,
  wmPercent,
} from "./workflow-monitor.a-model.js";
import { WmTimeAxis, WmTimelineFooter, WmTimelineGrid } from "./workflow-monitor.b-axis.js";
import { WmRunPopoverCard } from "./workflow-monitor.d-popover.js";
import type {
  MonitorControlMode,
  MonitorPageRun,
  WorkflowMonitorLabels,
} from "./workflow-monitor.types.js";
import { wmPhaseDotColorClass } from "./workflow-monitor.variants.js";

interface WmTrackPillProps {
  run: MonitorPageRun;
  leftPct: number;
  widthPct: number;
  lineColor: string;
  isLive: boolean;
  selected: boolean;
  reducedMotion: boolean;
  onSelect: () => void;
  onClose: () => void;
}

function WmPhaseDot({
  dotPct,
  kind,
  reducedMotion,
}: {
  dotPct: number;
  kind: MonitorPageRun["phases"][number]["kind"];
  reducedMotion: boolean;
}) {
  return (
    <motion.span
      aria-hidden="true"
      initial={reducedMotion ? false : { scale: 0 }}
      animate={{ scale: 1 }}
      transition={{ type: "spring", stiffness: 420, damping: 22 }}
      style={{ left: `${dotPct}%` }}
      className={cn(
        "pointer-events-none absolute top-1/2 size-[5px] -translate-x-1/2 -translate-y-1/2 rounded-full ring-[1.5px] ring-card",
        wmPhaseDotColorClass(kind),
      )}
    />
  );
}

function WmTrackPillButton(p: WmTrackPillProps) {
  const span = Math.max(1, p.run.end - p.run.start);
  const onKeyDown = (event: ReactKeyboardEvent<HTMLButtonElement>) => {
    if (event.key === "Escape" && p.selected) {
      event.preventDefault();
      p.onClose();
    }
  };

  return (
    <div className="relative h-5 w-full">
      <button
        type="button"
        aria-expanded={p.selected}
        aria-label={`${p.run.title} ${p.run.path}，${formatWmClock(p.run.start)} 至 ${formatWmClock(p.run.end)}`}
        onClick={p.onSelect}
        onKeyDown={onKeyDown}
        style={{ left: `${p.leftPct}%`, width: `${Math.min(100 - p.leftPct, p.widthPct)}%` }}
        className={cn(
          "absolute top-0 flex h-[18px] min-w-5 cursor-pointer items-center rounded-full border-0 bg-card px-2 shadow-[0_0_0_0.5px_var(--ui-border),0_1px_2px_rgba(0,0,0,0.06)] transition-[width,box-shadow] duration-150 ease-linear motion-reduce:transition-none",
          "hover:shadow-[0_0_0_1px_var(--ui-border-strong),0_2px_4px_rgba(0,0,0,0.08)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring",
          p.selected && "ring-1 ring-signal",
        )}
      >
        <span aria-hidden="true" className={cn("h-[1.5px] w-full rounded-full", p.lineColor)} />
        {p.run.phases.map((ph) => (
          <WmPhaseDot
            key={ph.id}
            kind={ph.kind}
            reducedMotion={p.reducedMotion}
            dotPct={Math.min(96, Math.max(4, ((ph.start - p.run.start) / span) * 100))}
          />
        ))}
        {p.isLive && !p.reducedMotion ? (
          <span
            aria-hidden="true"
            className="pointer-events-none absolute top-1/2 right-1 size-1.5 -translate-y-1/2 animate-pulse rounded-full bg-palette-pink"
          />
        ) : null}
      </button>
    </div>
  );
}

interface WmRunTrackRowProps {
  run: MonitorPageRun;
  from: number;
  to: number;
  control: MonitorControlMode;
  selected: boolean;
  reducedMotion: boolean;
  labels: WorkflowMonitorLabels;
  onSelect: () => void;
  onClose: () => void;
}

const resolveTrackTone = (run: MonitorPageRun, control: MonitorControlMode) => {
  const isNeedsYou = run.status === "needs-you" || (run.status === "working" && control === "you");
  const isLive = run.status === "working" && control === "working";
  return {
    isNeedsYou,
    isLive,
    lineColor: isNeedsYou ? "bg-palette-orange" : isLive ? "bg-palette-pink" : "bg-foreground/45",
  };
};

function WmRunRowHeader({
  run,
  leftPct,
  isNeedsYou,
  needsYouLabel,
}: {
  run: MonitorPageRun;
  leftPct: number;
  isNeedsYou: boolean;
  needsYouLabel: string;
}) {
  return (
    <div
      style={{ paddingLeft: `${Math.min(72, leftPct)}%` }}
      className="mb-1 flex items-center gap-1.5 text-xs leading-4"
    >
      <span className="font-medium text-foreground">{run.title}</span>
      <span className="truncate text-muted-foreground">{run.path}</span>
      {isNeedsYou ? (
        <span
          data-wm-needs-you=""
          className="rounded bg-warning-soft px-1.5 py-0.5 text-[10.5px] leading-none font-medium text-warning"
        >
          {needsYouLabel}
        </span>
      ) : null}
    </div>
  );
}

function WmRunSpanCaption({
  leftPct,
  widthPct,
  isNeedsYou,
  labels,
}: {
  leftPct: number;
  widthPct: number;
  isNeedsYou: boolean;
  labels: WorkflowMonitorLabels;
}) {
  return (
    <div style={{ paddingLeft: `${Math.min(72, leftPct + widthPct / 2 - 4)}%` }}>
      <span
        className={cn(
          "text-[10.5px] leading-4",
          isNeedsYou ? "font-medium text-warning" : "text-muted-foreground",
        )}
      >
        {isNeedsYou ? labels.youSpanLabel : labels.agentSpanLabel}
      </span>
    </div>
  );
}

function WmRunTrackRow(p: WmRunTrackRowProps) {
  const leftPct = wmPercent(p.run.start, p.from, p.to);
  const widthPct = Math.max(6, wmPercent(p.run.end, p.from, p.to) - leftPct);
  const { isNeedsYou, isLive, lineColor } = resolveTrackTone(p.run, p.control);

  return (
    <motion.div
      data-wm-run={p.run.id}
      data-status={isNeedsYou ? "needs-you" : p.run.status}
      initial={p.reducedMotion ? false : { opacity: 0, y: 5 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
      className="relative flex flex-col"
    >
      <WmRunRowHeader
        run={p.run}
        leftPct={leftPct}
        isNeedsYou={isNeedsYou}
        needsYouLabel={p.labels.needsYou}
      />
      <WmTrackPillButton
        run={p.run}
        leftPct={leftPct}
        widthPct={widthPct}
        lineColor={lineColor}
        isLive={isLive}
        selected={p.selected}
        reducedMotion={p.reducedMotion}
        onSelect={p.onSelect}
        onClose={p.onClose}
      />
      <WmRunSpanCaption
        leftPct={leftPct}
        widthPct={widthPct}
        isNeedsYou={isNeedsYou}
        labels={p.labels}
      />
      {p.selected ? (
        <WmRunPopoverCard
          run={p.run}
          control={p.control}
          reducedMotion={p.reducedMotion}
          labels={p.labels}
          onClose={p.onClose}
        />
      ) : null}
    </motion.div>
  );
}

export interface WmTimelineSectionProps {
  runs: readonly MonitorPageRun[];
  from: number;
  to: number;
  now: number;
  control: MonitorControlMode;
  selectedRunId: string | null;
  reducedMotion: boolean;
  labels: WorkflowMonitorLabels;
  onSelectRun: (id: string) => void;
  onCloseRun: () => void;
  onShift?: (dir: -1 | 1) => void;
}

export function WmTimelineSection(p: WmTimelineSectionProps) {
  const ticks = buildWmTicks(p.from, p.to, 7);
  const nowPct = wmPercent(p.now, p.from, p.to);
  const usedKinds = collectUsedPhaseKinds(p.runs, p.control);

  return (
    <div className="flex flex-col">
      <div className="mx-1.5 overflow-x-auto rounded-[10px] bg-secondary/45 px-6 py-3">
        <div className="relative min-w-[540px]">
          <WmTimeAxis ticks={ticks} from={p.from} to={p.to} now={p.now} />
          <div className="relative flex flex-col gap-3 pb-1">
            <WmTimelineGrid nowPct={nowPct} />
            {p.runs.map((run) => (
              <WmRunTrackRow
                key={run.id}
                run={run}
                from={p.from}
                to={p.to}
                control={p.control}
                selected={p.selectedRunId === run.id}
                reducedMotion={p.reducedMotion}
                labels={p.labels}
                onSelect={() => p.onSelectRun(run.id)}
                onClose={p.onCloseRun}
              />
            ))}
          </div>
        </div>
      </div>
      <WmTimelineFooter
        usedKinds={usedKinds}
        from={p.from}
        to={p.to}
        labels={p.labels}
        onShift={p.onShift}
      />
    </div>
  );
}
