"use client";

/**
 * AgentScreen 底部步骤时间轴与状态切换底栏。
 */
import { cn } from "@matt-ui/utils";
import { ChevronLeft, ChevronRight, Radio } from "lucide-react";
import type {
  AgentScreenLabels,
  AgentScreenStatus,
  AgentScreenStep,
} from "./agent-screen.types.js";
import {
  AGENT_SCREEN_FOCUS_RING,
  agentScreenTabVariants,
  screenStatusLabel,
} from "./agent-screen.variants.js";

const ScrubberStepButtons = ({
  clamped,
  total,
  labels,
  onStepChange,
}: {
  clamped: number;
  total: number;
  labels: AgentScreenLabels;
  onStepChange: (index: number) => void;
}) => (
  <div className="inline-flex items-center gap-0.5">
    <button
      type="button"
      aria-label={labels.prevStep}
      disabled={clamped <= 0}
      onClick={() => onStepChange(clamped - 1)}
      className={cn(
        "inline-flex size-6 cursor-pointer items-center justify-center rounded-md border-0 bg-transparent text-muted-foreground transition-colors duration-(--ui-duration-fast) hover:bg-secondary hover:text-foreground disabled:cursor-not-allowed disabled:opacity-35",
        AGENT_SCREEN_FOCUS_RING,
      )}
    >
      <ChevronLeft aria-hidden="true" className="size-3.5" />
    </button>
    <button
      type="button"
      aria-label={labels.nextStep}
      disabled={clamped >= total - 1}
      onClick={() => onStepChange(clamped + 1)}
      className={cn(
        "inline-flex size-6 cursor-pointer items-center justify-center rounded-md border-0 bg-transparent text-muted-foreground transition-colors duration-(--ui-duration-fast) hover:bg-secondary hover:text-foreground disabled:cursor-not-allowed disabled:opacity-35",
        AGENT_SCREEN_FOCUS_RING,
      )}
    >
      <ChevronRight aria-hidden="true" className="size-3.5" />
    </button>
  </div>
);

const ScrubberBars = ({
  steps,
  clamped,
  labels,
  onStepChange,
}: {
  steps: readonly AgentScreenStep[];
  clamped: number;
  labels: AgentScreenLabels;
  onStepChange: (index: number) => void;
}) => (
  <div className="flex min-w-24 flex-1 items-center gap-1">
    {steps.map((s, idx) => (
      <button
        key={s.id}
        type="button"
        aria-label={labels.jumpToStep(idx + 1, s.label)}
        aria-current={idx === clamped ? "step" : undefined}
        onClick={() => onStepChange(idx)}
        className={cn(
          "h-1.5 flex-1 cursor-pointer rounded-full border-0 p-0 transition-colors duration-(--ui-duration-fast)",
          idx <= clamped ? "bg-foreground" : "bg-foreground/15 hover:bg-foreground/30",
          AGENT_SCREEN_FOCUS_RING,
        )}
      />
    ))}
  </div>
);

const ScrubberTail = ({
  isLive,
  total,
  timestamp,
  labels,
  onStepChange,
}: {
  isLive: boolean;
  total: number;
  timestamp?: string;
  labels: AgentScreenLabels;
  onStepChange: (index: number) => void;
}) => {
  if (!isLive) {
    return (
      <button
        type="button"
        onClick={() => onStepChange(total - 1)}
        className={cn(
          "inline-flex h-5 cursor-pointer items-center gap-1 rounded-full border border-solid border-success/30 bg-success/12 px-2 font-sans text-[10px] font-medium text-success hover:bg-success/20",
          AGENT_SCREEN_FOCUS_RING,
        )}
      >
        <Radio aria-hidden="true" className="size-2.5" />
        <span>{labels.backToLive}</span>
      </button>
    );
  }
  if (!timestamp) return null;
  return (
    <span className="hidden font-mono text-[10.5px] text-muted-foreground sm:inline">
      {timestamp}
    </span>
  );
};

const AgentScreenScrubber = ({
  steps,
  currentStep,
  labels,
  onStepChange,
}: {
  steps: readonly AgentScreenStep[];
  currentStep: number;
  labels: AgentScreenLabels;
  onStepChange: (index: number) => void;
}) => {
  const total = steps.length;
  const clamped = Math.max(0, Math.min(total - 1, currentStep));
  return (
    <div data-slot="agent-screen-scrubber" className="flex flex-1 flex-wrap items-center gap-2">
      <ScrubberStepButtons
        clamped={clamped}
        total={total}
        labels={labels}
        onStepChange={onStepChange}
      />
      <ScrubberBars steps={steps} clamped={clamped} labels={labels} onStepChange={onStepChange} />
      <span className="font-mono text-[10.5px] text-muted-foreground tabular-nums">
        {clamped + 1}/{total}
      </span>
      <ScrubberTail
        isLive={clamped === total - 1}
        total={total}
        timestamp={steps[clamped]?.timestamp}
        labels={labels}
        onStepChange={onStepChange}
      />
    </div>
  );
};

export interface FooterBarProps {
  status: AgentScreenStatus;
  steps?: readonly AgentScreenStep[];
  currentStep?: number;
  labels: AgentScreenLabels;
  onStepSelect: (index: number) => void;
  showStatusSwitch: boolean;
  onStatusSelect: (status: AgentScreenStatus) => void;
}

export const AgentScreenFooterDock = (p: FooterBarProps) => {
  const hasScrubber = Boolean(p.steps && p.steps.length > 1);
  if (!hasScrubber && !p.showStatusSwitch) return null;
  const switchItems: { id: "working" | "loading"; label: string }[] = [
    { id: "working", label: p.labels.switchWorking },
    { id: "loading", label: p.labels.switchLoading },
  ];

  return (
    <div
      data-slot="agent-screen-footer"
      className="flex flex-wrap items-center justify-between gap-2.5 border-t border-solid border-border bg-muted/30 px-3 py-2"
    >
      {hasScrubber ? (
        <AgentScreenScrubber
          steps={p.steps!}
          currentStep={p.currentStep ?? p.steps!.length - 1}
          labels={p.labels}
          onStepChange={p.onStepSelect}
        />
      ) : (
        <span className="font-mono text-[11px] text-muted-foreground">
          {screenStatusLabel(p.status, p.labels)}
        </span>
      )}
      {p.showStatusSwitch && (
        <div className="inline-flex shrink-0 items-center gap-0.5 rounded-full border border-solid border-border bg-muted p-0.5">
          {switchItems.map((item) => (
            <button
              key={item.id}
              type="button"
              aria-pressed={p.status === item.id}
              onClick={() => p.onStatusSelect(item.id)}
              className={cn(
                agentScreenTabVariants({ active: p.status === item.id }),
                AGENT_SCREEN_FOCUS_RING,
              )}
            >
              {item.label}
            </button>
          ))}
        </div>
      )}
    </div>
  );
};
