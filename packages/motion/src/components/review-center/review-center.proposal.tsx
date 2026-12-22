import { AlertTriangle, Link2 } from "lucide-react";
import { DiffLines, FilesView } from "./review-center.diff.js";
import { FlaggedText } from "./review-center.flagged.js";
import { fieldId, flattenReviewText } from "./review-center.model.js";
import { StepsView } from "./review-center.steps.js";
import type {
  ReviewCenterField,
  ReviewCenterLabels,
  ReviewCenterSource,
  ReviewDraft,
  ReviewFlaggedSpan,
  ReviewItem,
} from "./review-center.types.js";
import { rvcProposalBox } from "./review-center.variants.js";

interface FieldsViewProps {
  fields: readonly ReviewCenterField[];
  editing: boolean;
  draft: ReviewDraft;
  activeFlag: ReviewFlaggedSpan | null;
  labels: ReviewCenterLabels;
  onSelectFlag: (flag: ReviewFlaggedSpan) => void;
  onFieldChange: (id: string, value: string) => void;
}

function FieldsView(p: FieldsViewProps) {
  return (
    <dl className="m-0 grid grid-cols-1 gap-x-4 gap-y-2.5 @min-[26rem]/review:grid-cols-2">
      {p.fields.map((field, index) => {
        const key = fieldId(field, index);
        return (
          <div key={key} className="flex min-w-0 flex-col gap-1">
            <dt className="text-xs leading-4 text-muted-foreground">{field.label}</dt>
            <dd className="m-0 text-sm leading-5 font-medium text-card-foreground">
              {p.editing ? (
                <input
                  type="text"
                  aria-label={field.label}
                  value={p.draft.fields?.[key] ?? flattenReviewText(field.value)}
                  onChange={(event) => p.onFieldChange(key, event.target.value)}
                  className="h-8 w-full rounded-md border-0 bg-card px-2.5 font-sans text-xs text-card-foreground shadow-xs ring-1 ring-border focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-ring dark:bg-muted/60"
                />
              ) : (
                <FlaggedText
                  value={field.value}
                  activeFlag={p.activeFlag}
                  labels={p.labels}
                  onSelectFlag={p.onSelectFlag}
                />
              )}
            </dd>
          </div>
        );
      })}
    </dl>
  );
}

interface BodyViewProps {
  item: ReviewItem;
  editing: boolean;
  draft: ReviewDraft;
  activeFlag: ReviewFlaggedSpan | null;
  labels: ReviewCenterLabels;
  onSelectFlag: (flag: ReviewFlaggedSpan) => void;
  onTextChange: (value: string) => void;
}

function BodyView({
  item,
  editing,
  draft,
  activeFlag,
  labels,
  onSelectFlag,
  onTextChange,
}: BodyViewProps) {
  if (editing) {
    return (
      <label className="flex flex-col gap-1">
        <span className="text-xs leading-4 text-muted-foreground">
          {item.bodyLabel ?? labels.bodyLabel}
        </span>
        <textarea
          rows={4}
          aria-label={item.bodyLabel ?? labels.editBodyAriaLabel}
          value={draft.text ?? flattenReviewText(item.body)}
          onChange={(event) => onTextChange(event.target.value)}
          className="w-full resize-y rounded-lg border-0 bg-card p-2.5 font-sans text-xs leading-5 text-card-foreground shadow-xs ring-1 ring-border focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-ring dark:bg-muted/60"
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
      <FlaggedText
        value={item.body}
        activeFlag={activeFlag}
        labels={labels}
        onSelectFlag={onSelectFlag}
      />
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

export interface ProposalContentProps {
  item: ReviewItem;
  editing: boolean;
  draft: ReviewDraft;
  activeFlag: ReviewFlaggedSpan | null;
  labels: ReviewCenterLabels;
  onSelectFlag: (flag: ReviewFlaggedSpan) => void;
  onFieldChange: (id: string, value: string) => void;
  onTextChange: (value: string) => void;
}

export function ProposalContent(props: ProposalContentProps) {
  const { item } = props;
  return (
    <div className="flex flex-col gap-3">
      {item.fields && item.fields.length > 0 && <FieldsView {...props} fields={item.fields} />}
      {item.body !== undefined && <BodyView {...props} />}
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
          labels={props.labels}
          onSelectFlag={props.onSelectFlag}
        />
      )}
      <SourcesRow sources={item.sources} />
    </div>
  );
}

export function FlagCountHint({
  count,
  labels,
  onCycle,
}: {
  count: number;
  labels: ReviewCenterLabels;
  onCycle: () => void;
}) {
  if (count <= 0) return null;
  return (
    <button
      type="button"
      onClick={onCycle}
      className="ms-auto inline-flex shrink-0 cursor-pointer appearance-none items-center gap-1 rounded-sm border-0 bg-warning/15 px-1.5 py-0.5 font-sans text-xs leading-4 font-medium text-warning hover:bg-warning/25 focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-ring"
    >
      <AlertTriangle size={11} aria-hidden="true" />
      <span>{labels.flagCount(count)}</span>
    </button>
  );
}
