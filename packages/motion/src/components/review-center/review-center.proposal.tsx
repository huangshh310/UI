import { cn } from "@matt-ui/utils";
import { AlertTriangle, Link2 } from "lucide-react";
import { DiffLines, FilesView } from "./review-center.diff.js";
import { FlaggedText } from "./review-center.flagged.js";
import { fieldId, flattenReviewText } from "./review-center.model.js";
import type {
  ReviewCenterField,
  ReviewCenterSource,
  ReviewDraft,
  ReviewFlaggedSpan,
  ReviewItem,
  ReviewStep,
} from "./review-center.types.js";
import { rvcProposalBox } from "./review-center.variants.js";

function StepTitle({
  step,
  activeFlag,
  onSelectFlag,
}: {
  step: ReviewStep;
  activeFlag: ReviewFlaggedSpan | null;
  onSelectFlag: (flag: ReviewFlaggedSpan) => void;
}) {
  if (!step.note) {
    return <span className="text-xs leading-5 font-medium text-card-foreground">{step.title}</span>;
  }
  return (
    <button
      type="button"
      onClick={() => onSelectFlag({ text: step.title, note: step.note! })}
      aria-pressed={activeFlag?.text === step.title}
      className="cursor-pointer rounded-sm border-0 border-b border-dashed border-warning bg-warning/15 px-1 py-0 text-start font-sans text-xs leading-5 font-medium text-card-foreground focus-visible:outline-2 focus-visible:outline-ring"
    >
      {step.title}
    </button>
  );
}

function StepRow({
  step,
  index,
  activeFlag,
  onSelectFlag,
}: {
  step: ReviewStep;
  index: number;
  activeFlag: ReviewFlaggedSpan | null;
  onSelectFlag: (flag: ReviewFlaggedSpan) => void;
}) {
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
            <FlaggedText value={step.detail} activeFlag={activeFlag} onSelectFlag={onSelectFlag} />
          </p>
        )}
      </div>
    </li>
  );
}

function StepsView({
  steps,
  activeFlag,
  onSelectFlag,
}: {
  steps: readonly ReviewStep[];
  activeFlag: ReviewFlaggedSpan | null;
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
          onSelectFlag={onSelectFlag}
        />
      ))}
    </ol>
  );
}

function FieldsView({
  fields,
  editing,
  draft,
  activeFlag,
  onSelectFlag,
  onFieldChange,
}: {
  fields: readonly ReviewCenterField[];
  editing: boolean;
  draft: ReviewDraft;
  activeFlag: ReviewFlaggedSpan | null;
  onSelectFlag: (flag: ReviewFlaggedSpan) => void;
  onFieldChange: (id: string, value: string) => void;
}) {
  return (
    <dl className="m-0 grid grid-cols-1 gap-x-4 gap-y-2.5 @min-[26rem]/review:grid-cols-2">
      {fields.map((field, index) => {
        const key = fieldId(field, index);
        return (
          <div key={key} className="flex min-w-0 flex-col gap-1">
            <dt className="text-xs leading-4 text-muted-foreground">{field.label}</dt>
            <dd className="m-0 text-sm leading-5 font-medium text-card-foreground">
              {editing ? (
                <input
                  type="text"
                  aria-label={field.label}
                  value={draft.fields?.[key] ?? flattenReviewText(field.value)}
                  onChange={(event) => onFieldChange(key, event.target.value)}
                  className="h-8 w-full rounded-md border-0 bg-card px-2.5 font-sans text-xs text-card-foreground shadow-xs ring-1 ring-border focus-visible:outline-2 focus-visible:outline-ring dark:bg-muted/60"
                />
              ) : (
                <FlaggedText
                  value={field.value}
                  activeFlag={activeFlag}
                  onSelectFlag={onSelectFlag}
                />
              )}
            </dd>
          </div>
        );
      })}
    </dl>
  );
}

function BodyView({
  item,
  editing,
  draft,
  activeFlag,
  onSelectFlag,
  onTextChange,
}: {
  item: ReviewItem;
  editing: boolean;
  draft: ReviewDraft;
  activeFlag: ReviewFlaggedSpan | null;
  onSelectFlag: (flag: ReviewFlaggedSpan) => void;
  onTextChange: (value: string) => void;
}) {
  if (editing) {
    return (
      <label className="flex flex-col gap-1">
        <span className="text-xs leading-4 text-muted-foreground">{item.bodyLabel ?? "内容"}</span>
        <textarea
          rows={4}
          aria-label={item.bodyLabel ?? "编辑内容"}
          value={draft.text ?? flattenReviewText(item.body)}
          onChange={(event) => onTextChange(event.target.value)}
          className="w-full resize-y rounded-lg border-0 bg-card p-2.5 font-sans text-xs leading-5 text-card-foreground shadow-xs ring-1 ring-border focus-visible:outline-2 focus-visible:outline-ring dark:bg-muted/60"
        />
      </label>
    );
  }
  if (item.format === "code") {
    return (
      <div className={rvcProposalBox}>
        <DiffLines
          file={{ path: item.bodyLabel ?? "snippet", diff: flattenReviewText(item.body) }}
          activeFlag={activeFlag}
          onSelectFlag={onSelectFlag}
        />
      </div>
    );
  }
  return (
    <div className="rounded-lg bg-muted/45 px-3 py-2.5 text-sm leading-6 text-card-foreground ring-1 ring-border [overflow-wrap:anywhere] dark:bg-background/50">
      <FlaggedText value={item.body} activeFlag={activeFlag} onSelectFlag={onSelectFlag} />
    </div>
  );
}

export function SourcesRow({ sources }: { sources?: readonly ReviewCenterSource[] }) {
  if (!sources?.length) return null;
  return (
    <div className="flex flex-wrap items-center gap-2 pt-0.5 text-xs leading-4 text-muted-foreground">
      {sources.map((src) => (
        <span
          key={src.label}
          className="inline-flex items-center gap-1 rounded-sm bg-muted/60 px-1.5 py-0.5 dark:bg-background/50"
        >
          {src.icon ?? <Link2 size={11} aria-hidden="true" />}
          <span>{src.label}</span>
        </span>
      ))}
    </div>
  );
}

export function ProposalContent(props: {
  item: ReviewItem;
  editing: boolean;
  draft: ReviewDraft;
  activeFlag: ReviewFlaggedSpan | null;
  onSelectFlag: (flag: ReviewFlaggedSpan) => void;
  onFieldChange: (id: string, value: string) => void;
  onTextChange: (value: string) => void;
}) {
  const { item } = props;
  return (
    <div className="flex flex-col gap-3">
      {item.fields && item.fields.length > 0 && (
        <FieldsView
          fields={item.fields}
          editing={props.editing}
          draft={props.draft}
          activeFlag={props.activeFlag}
          onSelectFlag={props.onSelectFlag}
          onFieldChange={props.onFieldChange}
        />
      )}
      {item.body !== undefined && (
        <BodyView
          item={item}
          editing={props.editing}
          draft={props.draft}
          activeFlag={props.activeFlag}
          onSelectFlag={props.onSelectFlag}
          onTextChange={props.onTextChange}
        />
      )}
      {item.files && item.files.length > 0 && (
        <FilesView
          files={item.files}
          activeFlag={props.activeFlag}
          onSelectFlag={props.onSelectFlag}
        />
      )}
      {item.steps && item.steps.length > 0 && (
        <StepsView
          steps={item.steps}
          activeFlag={props.activeFlag}
          onSelectFlag={props.onSelectFlag}
        />
      )}
      <SourcesRow sources={item.sources} />
    </div>
  );
}

export function FlagCountHint({ count, onCycle }: { count: number; onCycle: () => void }) {
  if (count <= 0) return null;
  return (
    <button
      type="button"
      onClick={onCycle}
      className="ms-auto inline-flex shrink-0 cursor-pointer appearance-none items-center gap-1 rounded-sm border-0 bg-warning/15 px-1.5 py-0.5 font-sans text-xs leading-4 font-medium text-warning hover:bg-warning/25 focus-visible:outline-2 focus-visible:outline-ring"
    >
      <AlertTriangle size={11} aria-hidden="true" />
      <span>{count} 处存疑</span>
    </button>
  );
}
