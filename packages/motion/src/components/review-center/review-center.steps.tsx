import { cn } from "@matt-ui/utils";
import { FlaggedText } from "./review-center.flagged.js";
import type { ReviewCenterLabels, ReviewFlaggedSpan, ReviewStep } from "./review-center.types.js";

interface StepRowProps {
  step: ReviewStep;
  index: number;
  activeFlag: ReviewFlaggedSpan | null;
  labels: ReviewCenterLabels;
  onSelectFlag: (flag: ReviewFlaggedSpan) => void;
}

function StepTitle({
  step,
  activeFlag,
  onSelectFlag,
}: Pick<StepRowProps, "step" | "activeFlag" | "onSelectFlag">) {
  if (!step.note) {
    return <span className="text-xs leading-5 font-medium text-card-foreground">{step.title}</span>;
  }
  return (
    <button
      type="button"
      onClick={() => onSelectFlag({ text: step.title, note: step.note! })}
      aria-pressed={activeFlag?.text === step.title}
      className="cursor-pointer rounded-sm border-0 border-b border-dashed border-warning bg-warning/15 px-1 py-0 text-start font-sans text-xs leading-5 font-medium text-card-foreground focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-ring"
    >
      {step.title}
    </button>
  );
}

function StepRow({ step, index, activeFlag, labels, onSelectFlag }: StepRowProps) {
  const warn = Boolean(step.flagged || step.note);
  const badgeClass = warn
    ? "bg-warning/15 text-warning ring-warning/40"
    : "bg-muted text-muted-foreground ring-border";
  return (
    <li className="flex items-start gap-2.5">
      <span
        className={cn(
          "mt-0.5 inline-flex size-5 shrink-0 items-center justify-center rounded-full text-xs font-medium tabular-nums ring-1",
          badgeClass,
        )}
      >
        {index + 1}
      </span>
      <div className="flex min-w-0 flex-1 flex-col gap-0.5">
        <div className="flex flex-wrap items-center gap-1.5">
          <StepTitle step={step} activeFlag={activeFlag} onSelectFlag={onSelectFlag} />
          {step.tool && (
            <span className="inline-flex items-center gap-1 rounded-sm bg-muted px-1.5 py-0.5 text-xs leading-4 text-muted-foreground">
              {step.icon}
              {step.tool}
            </span>
          )}
        </div>
        {step.detail && (
          <p className="m-0 text-xs leading-5 text-muted-foreground">
            <FlaggedText
              value={step.detail}
              activeFlag={activeFlag}
              labels={labels}
              onSelectFlag={onSelectFlag}
            />
          </p>
        )}
      </div>
    </li>
  );
}

export function StepsView({
  steps,
  activeFlag,
  labels,
  onSelectFlag,
}: {
  steps: readonly ReviewStep[];
  activeFlag: ReviewFlaggedSpan | null;
  labels: ReviewCenterLabels;
  onSelectFlag: (flag: ReviewFlaggedSpan) => void;
}) {
  return (
    <ol className="m-0 flex list-none flex-col gap-2 p-0">
      {steps.map((step, index) => (
        <StepRow
          key={step.title}
          step={step}
          index={index}
          activeFlag={activeFlag}
          labels={labels}
          onSelectFlag={onSelectFlag}
        />
      ))}
    </ol>
  );
}
