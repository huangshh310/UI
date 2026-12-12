"use client";

/**
 * ProgressTracker：白色圆角卡片中的引导式清单。
 * 顶部进度条随勾选推进、全部完成时变绿并出现庆祝徽章；
 * 圆形勾选框的对勾以 SVG stroke-dashoffset 描边动画画出，完成行文字变淡并画出删除线。
 * 每个步骤可点击切换完成态，也支持 autoPlay 自动逐步完成。
 */
import { cn } from "@matt-ui/utils";
import { PartyPopper } from "lucide-react";
import { useId } from "react";
import type { ProgressTrackerProps, ProgressTrackerStep } from "./progress-tracker.types.js";
import {
  PROGRESS_TRACKER_FOCUS_RING,
  progressTrackerBarVariants,
  progressTrackerVariants,
} from "./progress-tracker.variants.js";
import { useProgressTracker } from "./use-progress-tracker.js";

const StepCheck = ({ done, complete }: { done: boolean; complete: boolean }) => (
  <span
    aria-hidden="true"
    className={cn(
      "inline-flex size-5 shrink-0 items-center justify-center rounded-full border border-solid transition-colors duration-(--ui-duration-normal) motion-reduce:transition-none",
      done
        ? cn("text-white", complete ? "border-success bg-success" : "border-info bg-info")
        : "border-input bg-card text-transparent dark:border-white/20",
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
        className="transition-[stroke-dashoffset] duration-300 ease-out motion-reduce:transition-none"
      />
    </svg>
  </span>
);

const StepRow = ({
  step,
  done,
  complete,
  onToggle,
}: {
  step: ProgressTrackerStep;
  done: boolean;
  complete: boolean;
  onToggle: () => void;
}) => (
  <li className="m-0 p-0">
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

const StepText = ({ step, done }: { step: ProgressTrackerStep; done: boolean }) => (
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

const TrackerHeader = ({
  title,
  description,
  done,
  total,
  complete,
}: {
  title: string;
  description?: string;
  done: number;
  total: number;
  complete: boolean;
}) => {
  const pct = total === 0 ? 0 : Math.round((done / total) * 100);
  return (
    <header className="flex flex-col gap-3">
      <TrackerTitleRow
        title={title}
        description={description}
        done={done}
        total={total}
        complete={complete}
      />
      <div
        // oxlint-disable-next-line jsx-a11y/prefer-tag-over-role -- 进度轨道为定制圆角条，原生 progress 无法在各浏览器保持一致外观
        role="progressbar"
        aria-label={`${title}进度`}
        aria-valuemin={0}
        aria-valuemax={total}
        aria-valuenow={done}
        aria-valuetext={`${done} / ${total} 已完成`}
        className="h-1.5 w-full overflow-hidden rounded-full bg-muted dark:bg-white/10"
      >
        <div
          data-slot="progress-tracker-bar"
          className={progressTrackerBarVariants({ complete })}
          style={{ width: `${pct}%` }}
        />
      </div>
    </header>
  );
};

const TrackerTitleRow = ({
  title,
  description,
  done,
  total,
  complete,
}: {
  title: string;
  description?: string;
  done: number;
  total: number;
  complete: boolean;
}) => (
  <div className="flex items-start justify-between gap-3">
    <div className="min-w-0">
      <div className="flex items-center gap-2">
        <h2 className="m-0 truncate text-sm font-semibold tracking-tight text-foreground">
          {title}
        </h2>
        {complete && (
          <span className="inline-flex shrink-0 items-center gap-1 rounded-full border border-solid border-success/30 bg-success/10 px-2 py-0.5 text-[10px] font-medium text-success dark:border-success/25 dark:bg-success/12">
            <PartyPopper aria-hidden="true" className="size-2.5" />
            全部完成
          </span>
        )}
      </div>
      {description && (
        <p className="m-0 mt-1 text-xs leading-relaxed text-muted-foreground">{description}</p>
      )}
    </div>
    <span className="shrink-0 text-xs text-muted-foreground tabular-nums">
      {done}/{total}
    </span>
  </div>
);

export const ProgressTracker = ({
  steps,
  title = "上手进度",
  description,
  autoPlay = false,
  intervalMs = 900,
  onToggle,
  onComplete,
  className,
  ...props
}: ProgressTrackerProps) => {
  const landmarkId = useId();
  const state = useProgressTracker({ steps, autoPlay, intervalMs, onToggle, onComplete });

  return (
    <section
      data-slot="progress-tracker"
      aria-label={`${title} ${landmarkId}`}
      className={cn(progressTrackerVariants(), className)}
      {...props}
    >
      <TrackerHeader
        title={title}
        description={description}
        done={state.doneIds.length}
        total={steps.length}
        complete={state.complete}
      />
      <ul className="m-0 mt-2 flex list-none flex-col p-0">
        {steps.map((step) => (
          <StepRow
            key={step.id}
            step={step}
            done={state.doneIds.includes(step.id)}
            complete={state.complete}
            onToggle={() => state.toggle(step.id)}
          />
        ))}
      </ul>
    </section>
  );
};
