import { cn } from "@matt-ui/utils";
import { motion } from "motion/react";
import { formatWmSec } from "./workflow-monitor.a-model.js";
import type {
  MonitorControlMode,
  MonitorPageRun,
  WorkflowMonitorLabels,
} from "./workflow-monitor.types.js";
import { wmPhaseDotColorClass } from "./workflow-monitor.variants.js";

function WmPopoverHeader({
  run,
  isNeedsYou,
  statusText,
  onClose,
}: {
  run: MonitorPageRun;
  isNeedsYou: boolean;
  statusText: string;
  onClose: () => void;
}) {
  return (
    <div className="mb-2 flex items-center justify-between gap-2 border-b border-border/70 pb-1.5">
      <div className="min-w-0">
        <p className="m-0 truncate font-medium text-foreground">{run.title}</p>
        <p className="m-0 truncate text-[11px] text-muted-foreground">{run.path}</p>
      </div>
      <div className="flex shrink-0 items-center gap-1.5">
        <span
          className={cn(
            "rounded px-1.5 py-0.5 text-[10.5px] font-medium",
            isNeedsYou
              ? "bg-warning-soft text-warning"
              : run.status === "done"
                ? "bg-success-soft text-success"
                : "bg-info-soft text-info",
          )}
        >
          {statusText}
        </span>
        <button
          type="button"
          aria-label="关闭明细"
          onClick={onClose}
          className="inline-flex size-5 cursor-pointer items-center justify-center rounded border-0 bg-transparent text-muted-foreground hover:bg-accent hover:text-foreground"
        >
          ×
        </button>
      </div>
    </div>
  );
}

function WmPopoverPhaseItem({
  phase,
  labels,
}: {
  phase: MonitorPageRun["phases"][number];
  labels: WorkflowMonitorLabels;
}) {
  return (
    <li className="flex items-center gap-2 text-[11.5px] leading-4">
      <span
        aria-hidden="true"
        className={cn("size-1.5 shrink-0 rounded-full", wmPhaseDotColorClass(phase.kind))}
      />
      <span className="shrink-0 font-medium text-foreground">{labels.phaseLabels[phase.kind]}</span>
      <span className="min-w-0 flex-1 truncate text-muted-foreground">
        {phase.detail ?? phase.label}
      </span>
      <span className="shrink-0 text-[11px] text-muted-foreground tabular-nums">
        {formatWmSec(phase.end - phase.start)}
      </span>
    </li>
  );
}

export function WmRunPopoverCard({
  run,
  control,
  reducedMotion,
  labels,
  onClose,
}: {
  run: MonitorPageRun;
  control: MonitorControlMode;
  reducedMotion: boolean;
  labels: WorkflowMonitorLabels;
  onClose: () => void;
}) {
  const isNeedsYou = run.status === "needs-you" || (run.status === "working" && control === "you");
  const statusText = isNeedsYou
    ? labels.needsYou
    : run.status === "done"
      ? labels.statusDone
      : labels.statusWorking;

  return (
    <motion.section
      aria-label={`${run.title} 相位明细`}
      data-wm-popover={run.id}
      initial={reducedMotion ? false : { opacity: 0, y: -5, scale: 0.98 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
      className="mt-2 w-full max-w-[268px] rounded-[10px] bg-popover p-2.5 text-xs text-popover-foreground shadow-md ring-1 ring-border"
    >
      <WmPopoverHeader
        run={run}
        isNeedsYou={isNeedsYou}
        statusText={statusText}
        onClose={onClose}
      />
      <ul className="m-0 flex list-none flex-col gap-1 p-0">
        {run.phases.map((ph) => (
          <WmPopoverPhaseItem key={ph.id} phase={ph} labels={labels} />
        ))}
      </ul>
    </motion.section>
  );
}
