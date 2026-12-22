/**
 * ProgressTracker 的步骤行：描边动画勾选、标题删除线与行尾提示。
 */
import { cn } from "@matt-ui/utils";
import type { ProgressTrackerItem } from "./progress-tracker.types.js";
import { PROGRESS_TRACKER_FOCUS_RING } from "./progress-tracker.variants.js";

const StepCheck = ({ done, complete }: { done: boolean; complete: boolean }) => (
  <span
    aria-hidden="true"
    className={cn(
      "inline-flex size-5 shrink-0 items-center justify-center rounded-full border border-solid transition-colors duration-(--ui-duration-normal) motion-reduce:transition-none",
      done
        ? cn("text-white", complete ? "border-success bg-success" : "border-info bg-info")
        : "border-transparent bg-card shadow-xs text-transparent dark:border-white/20",
    )}
  >
    <svg viewBox="0 0 24 24" fill="none" className="size-3">
      <path
        d="M5 12.5l4.2 4.2L19 7"
        stroke="currentColor"
        strokeWidth={2.6}
        strokeLinecap="round"
        strokeLinejoin="round"
        pathLength={1}
        strokeDasharray={1}
        strokeDashoffset={done ? 0 : 1}
        className="transition-[stroke-dashoffset] duration-(--ui-duration-slow) ease-out motion-reduce:transition-none"
      />
    </svg>
  </span>
);

export const StepRow = ({
  step,
  done,
  complete,
  onToggle,
}: {
  step: ProgressTrackerItem;
  done: boolean;
  complete: boolean;
  onToggle: () => void;
}) => (
  <li data-slot="progress-tracker-step" className="m-0 p-0">
    <button
      type="button"
      aria-pressed={done}
      onClick={onToggle}
      className={cn(
        "flex w-full cursor-pointer items-center gap-3 rounded-xl border-0 bg-transparent px-2 py-2.5 text-left transition-colors hover:bg-accent/55",
        PROGRESS_TRACKER_FOCUS_RING,
      )}
    >
      <StepCheck done={done} complete={complete} />
      <StepText step={step} done={done} />
      {step.hint && (
        <span className="shrink-0 text-[11px] text-muted-foreground tabular-nums">{step.hint}</span>
      )}
    </button>
  </li>
);

const StepText = ({ step, done }: { step: ProgressTrackerItem; done: boolean }) => (
  <span className="flex min-w-0 flex-1 flex-col gap-0.5">
    <span
      className={cn(
        "relative w-fit text-[13px] font-medium leading-snug transition-colors duration-(--ui-duration-normal) motion-reduce:transition-none",
        done ? "text-muted-foreground" : "text-foreground",
      )}
    >
      {step.label}
      <span
        aria-hidden="true"
        className={cn(
          "absolute top-1/2 left-0 h-px w-full origin-left bg-muted-foreground/70 transition-transform duration-(--ui-duration-normal) motion-reduce:transition-none",
          done ? "scale-x-100" : "scale-x-0",
        )}
      />
    </span>
    {step.description && (
      <span className="text-xs leading-relaxed text-muted-foreground">{step.description}</span>
    )}
  </span>
);
