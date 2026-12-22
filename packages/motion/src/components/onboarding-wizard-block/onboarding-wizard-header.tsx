"use client";

/**
 * OnboardingWizardBlock 的头部：标题、完成度、进度条与步骤指示器。
 */
import { cn } from "@matt-ui/utils";
import { Check } from "lucide-react";
import { motion } from "motion/react";
import type { ReactNode } from "react";
import { NumberFlow } from "../number-flow/index.js";
import type { OnboardingWizardLabels } from "./onboarding-wizard-block.types.js";

interface StepMeta {
  id: number;
  title: string;
  hint: string;
}

const stepMetas = (labels: OnboardingWizardLabels): StepMeta[] => [
  { id: 0, title: labels.profileStep, hint: labels.profileStepHint },
  { id: 1, title: labels.securityStep, hint: labels.securityStepHint },
  { id: 2, title: labels.confirmStep, hint: labels.confirmStepHint },
];

const badgeTone = (done: boolean, active: boolean) => {
  if (active) return "bg-secondary text-foreground";
  return done ? "bg-muted/75 text-foreground" : "bg-muted/40 text-muted-foreground";
};

const dotTone = (done: boolean, active: boolean) => {
  if (done) return "bg-success text-success-foreground";
  return active ? "bg-primary text-primary-foreground" : "bg-background text-muted-foreground";
};

const StepBadgeItem = ({
  item,
  done,
  active,
  canJump,
  onSelect,
}: {
  item: StepMeta;
  done: boolean;
  active: boolean;
  canJump: boolean;
  onSelect: () => void;
}) => (
  <button
    type="button"
    disabled={!canJump}
    aria-current={active ? "step" : undefined}
    data-slot="onboarding-wizard-step"
    onClick={onSelect}
    className={cn(
      "flex items-center gap-2.5 rounded-xl px-3 py-2.5 text-left text-xs transition-colors outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring disabled:cursor-default",
      canJump && "cursor-pointer hover:bg-accent",
      badgeTone(done, active),
    )}
  >
    <span
      className={cn(
        "inline-flex size-6 shrink-0 items-center justify-center rounded-full font-mono text-[11px] font-semibold",
        dotTone(done, active),
      )}
    >
      {done ? <Check aria-hidden="true" className="size-3.5" /> : item.id + 1}
    </span>
    <div className="min-w-0">
      <p className="m-0 truncate font-medium">{item.title}</p>
      <p className="m-0 hidden truncate text-[11px] text-muted-foreground sm:block">{item.hint}</p>
    </div>
  </button>
);

const StepProgressTrack = ({ pct, reduced }: { pct: number; reduced: boolean | null }) => (
  <div
    data-slot="onboarding-wizard-progress"
    className="h-1 w-full overflow-hidden rounded-full bg-secondary"
  >
    <motion.div
      className="h-full rounded-full bg-primary"
      initial={false}
      animate={{ width: `${pct}%` }}
      transition={reduced ? { duration: 0 } : { type: "spring", stiffness: 320, damping: 32 }}
    />
  </div>
);

interface StepHeaderProps {
  title: ReactNode;
  description?: ReactNode;
  step: number;
  pct: number;
  reduced: boolean | null;
  canJump: boolean;
  labels: OnboardingWizardLabels;
  onSelectStep: (idx: number) => void;
}

export const StepHeader = (p: StepHeaderProps) => (
  <div data-slot="onboarding-wizard-header" className="flex flex-col gap-4">
    <div className="flex flex-wrap items-center justify-between gap-2">
      <div>
        <p className="m-0 text-base font-semibold tracking-tight text-foreground">{p.title}</p>
        {p.description && (
          <p className="m-0 mt-0.5 text-xs text-muted-foreground">{p.description}</p>
        )}
      </div>
      <div className="flex items-center gap-1.5 rounded-full bg-secondary px-3 py-1">
        <span className="text-xs text-muted-foreground">{p.labels.progress}</span>
        <NumberFlow value={p.pct} suffix="%" className="text-xs font-semibold text-foreground" />
      </div>
    </div>
    <StepProgressTrack pct={p.pct} reduced={p.reduced} />
    <div className="grid grid-cols-3 gap-2">
      {stepMetas(p.labels).map((item) => {
        const done = p.step > item.id;
        return (
          <StepBadgeItem
            key={item.id}
            item={item}
            done={done}
            active={p.step === item.id}
            canJump={p.canJump && done}
            onSelect={() => p.onSelectStep(item.id)}
          />
        );
      })}
    </div>
  </div>
);
