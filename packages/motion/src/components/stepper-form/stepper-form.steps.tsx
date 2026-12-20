"use client";

import { cn } from "@matt-ui/utils";
import { Check, LoaderCircle } from "lucide-react";
import { motion, useReducedMotion } from "motion/react";
import type { ReactNode } from "react";
import type {
  StepperFormLabels,
  StepperStepConfig,
  StepperSuccessProps,
} from "./stepper-form.types.js";
import { sfPrimaryBtn, sfStepBar } from "./stepper-form.variants.js";

interface StepItemProps {
  title: string;
  idx: number;
  activeStep: number;
  allDone: boolean;
  disabled?: boolean;
  onJump: (idx: number) => void;
}

const StepperStepItem = ({ title, idx, activeStep, allDone, disabled, onJump }: StepItemProps) => {
  const done = idx < activeStep;
  const current = idx === activeStep;
  const barTone = allDone ? "bg-success" : done || current ? "bg-(--ui-trail)" : "bg-border";
  const checkTone = allDone ? "text-success" : "text-(--ui-trail)";
  return (
    <li aria-current={current ? "step" : undefined} className="grid min-w-0 gap-1.5">
      <span
        aria-hidden="true"
        className={cn(
          "h-0.5 w-full rounded-full transition-colors group-data-[surface=classic]/sf:hidden",
          barTone,
        )}
      />
      {done ? (
        <button
          type="button"
          disabled={disabled}
          onClick={() => onJump(idx)}
          className="flex min-w-0 cursor-pointer items-center gap-1 border-0 bg-transparent p-0 text-left text-[11px] font-medium text-foreground hover:text-(--ui-trail)"
        >
          <Check
            className={cn("size-3 shrink-0", checkTone)}
            strokeWidth={2.5}
            aria-hidden="true"
          />
          <span className="truncate">{title}</span>
        </button>
      ) : (
        <span
          className={cn(
            "flex min-w-0 items-center gap-1 text-[11px] font-medium",
            current ? "text-foreground" : "text-muted-foreground",
          )}
        >
          <span className={cn(current ? "font-semibold text-foreground" : "text-muted-foreground")}>
            {idx + 1}
          </span>
          <span className="truncate">{title}</span>
        </span>
      )}
    </li>
  );
};

export const StepperHeaderBar = <V,>({
  steps,
  activeStep,
  disabled,
  stepProgress,
  onJump,
}: {
  steps: readonly StepperStepConfig<V>[];
  activeStep: number;
  disabled?: boolean;
  stepProgress: StepperFormLabels["stepProgress"];
  onJump: (idx: number) => void;
}) => {
  const allDone = activeStep >= steps.length;
  return (
    <div data-slot="stepper-form-steps" className={sfStepBar}>
      <ol
        style={{ gridTemplateColumns: `repeat(${steps.length}, minmax(0, 1fr))` }}
        className="m-0 hidden list-none gap-2.5 p-0 @min-[26rem]/sf:grid"
      >
        {steps.map((item, idx) => (
          <StepperStepItem
            key={item.id}
            title={item.title}
            idx={idx}
            activeStep={activeStep}
            allDone={allDone}
            disabled={disabled}
            onJump={onJump}
          />
        ))}
      </ol>
      <p className="m-0 text-xs font-medium text-foreground @min-[26rem]/sf:hidden">
        {stepProgress(
          Math.min(activeStep + 1, steps.length),
          steps.length,
          steps[Math.min(activeStep, steps.length - 1)]?.title ?? "",
        )}
      </p>
    </div>
  );
};

interface StepperFooterProps {
  canGoBack: boolean;
  backLabel: string;
  submitError: string | null;
  submitting: boolean;
  disabled?: boolean;
  primaryLabel: string;
  onBack: () => void;
  onNext: () => void;
}

const StepperBackButton = ({
  label,
  disabled,
  onBack,
}: {
  label: string;
  disabled?: boolean;
  onBack: () => void;
}) => (
  <button
    type="button"
    disabled={disabled}
    onClick={onBack}
    className="inline-flex h-8 cursor-pointer items-center rounded-lg border border-border bg-card px-3 text-xs font-medium text-foreground hover:bg-accent disabled:cursor-not-allowed disabled:opacity-45 group-data-[surface=classic]/sf:rounded-full"
  >
    {label}
  </button>
);

export const StepperFooter = ({
  canGoBack,
  backLabel,
  submitError,
  submitting,
  disabled,
  primaryLabel,
  onBack,
  onNext,
}: StepperFooterProps) => (
  <div
    data-slot="stepper-form-footer"
    className="flex flex-wrap items-center justify-between gap-2 border-t border-border/70 px-5 py-3"
  >
    <div>
      {canGoBack && <StepperBackButton label={backLabel} disabled={disabled} onBack={onBack} />}
    </div>
    <div className="flex items-center gap-2">
      {submitError && (
        <span role="alert" className="text-xs text-destructive">
          {submitError}
        </span>
      )}
      <button
        type="button"
        disabled={submitting || disabled}
        onClick={onNext}
        className={sfPrimaryBtn}
      >
        {submitting && (
          <LoaderCircle
            className="size-3.5 animate-spin motion-reduce:animate-none"
            aria-hidden="true"
          />
        )}
        <span>{primaryLabel}</span>
      </button>
    </div>
  </div>
);

export const StepperMotionViewport = ({
  paneKey,
  dir,
  isSuccess,
  reducedMotion,
  children,
}: {
  paneKey: string;
  dir: number;
  isSuccess: boolean;
  reducedMotion: boolean;
  children: ReactNode;
}) => {
  const initial = reducedMotion
    ? false
    : isSuccess
      ? { opacity: 0, y: 10 }
      : { opacity: 0, x: dir * 20 };
  const transition = reducedMotion
    ? { duration: 0 }
    : { duration: 0.24, ease: [0.22, 1, 0.36, 1] as const };
  return (
    <div className="overflow-hidden">
      <motion.div
        key={paneKey}
        initial={initial}
        animate={{ opacity: 1, x: 0, y: 0 }}
        transition={transition}
      >
        {children}
      </motion.div>
    </div>
  );
};

export function StepperSuccess({
  title,
  description,
  actionLabel = "重新创建",
  onAction,
}: StepperSuccessProps) {
  const reducedMotion = Boolean(useReducedMotion());
  return (
    <div className="flex flex-col items-center gap-3 px-5 py-9 text-center">
      <motion.span
        initial={reducedMotion ? false : { scale: 0.45, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={
          reducedMotion ? { duration: 0 } : { type: "spring", stiffness: 420, damping: 24 }
        }
        className="inline-flex size-10 items-center justify-center rounded-full bg-success/16 text-success group-data-[surface=classic]/sf:bg-foreground group-data-[surface=classic]/sf:text-background"
      >
        <svg viewBox="0 0 20 20" fill="none" className="size-5" aria-hidden="true">
          <motion.path
            d="M4.5 10.5 8.2 14.2 15.5 6.2"
            stroke="currentColor"
            strokeWidth="2.2"
            strokeLinecap="round"
            strokeLinejoin="round"
            initial={reducedMotion ? false : { pathLength: 0 }}
            animate={{ pathLength: 1 }}
            transition={reducedMotion ? { duration: 0 } : { duration: 0.32, delay: 0.12 }}
          />
        </svg>
      </motion.span>
      <div className="grid gap-1">
        <p className="m-0 text-base font-semibold text-foreground">{title}</p>
        {description && <p className="m-0 text-xs text-muted-foreground">{description}</p>}
      </div>
      {onAction && (
        <button
          type="button"
          onClick={onAction}
          className="inline-flex h-8 cursor-pointer items-center rounded-lg border border-border bg-card px-3.5 text-xs font-medium text-foreground transition-colors hover:bg-accent group-data-[surface=classic]/sf:rounded-full"
        >
          {actionLabel}
        </button>
      )}
    </div>
  );
}
