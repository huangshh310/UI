import { cn } from "@matt-ui/utils";
import { Check } from "lucide-react";
import {
  formatGuardrailCount,
  formatGuardrailPercent,
  splitExampleSegments,
  type GuardrailStageGeometry,
} from "./guardrail-funnel.model.js";
import type {
  GuardrailExample,
  GuardrailPart,
  GuardrailSurface,
  GuardrailTone,
} from "./guardrail-funnel.types.js";
import { guardrailSurfaceClasses, guardrailToneClasses } from "./guardrail-funnel.variants.js";

function GuardrailExampleContent({
  example,
  tone,
}: {
  example: GuardrailExample;
  tone: GuardrailTone;
}) {
  const palette = guardrailToneClasses[tone];
  const segments = splitExampleSegments(example);

  return (
    <div className="flex min-w-0 flex-1 flex-col gap-0.5">
      <p
        className={cn(
          "m-0 truncate text-[12.5px] leading-5 text-foreground",
          example.code && "font-mono text-[12px]",
        )}
      >
        {segments.map((seg, idx) =>
          seg.highlighted ? (
            <mark
              key={idx}
              data-slot="guardrail-highlight"
              className={cn(
                "mx-0.5 inline-block rounded px-1.5 py-px font-medium ring-1 ring-inset",
                palette.chip,
              )}
            >
              {seg.text}
            </mark>
          ) : (
            <span key={idx}>{seg.text}</span>
          ),
        )}
      </p>
      {(example.rule || example.at) && (
        <div className="flex min-w-0 items-center gap-2 text-[11.5px] leading-4 text-muted-foreground">
          {example.rule && <span className="truncate">{example.rule}</span>}
          {example.at && (
            <span className="shrink-0 tabular-nums @max-[430px]:hidden">{example.at}</span>
          )}
        </div>
      )}
    </div>
  );
}

function GuardrailExampleAction({
  action,
  resolved,
  doneLabel,
  surface,
  onTrigger,
}: {
  action?: string;
  resolved: boolean;
  doneLabel: string;
  surface: GuardrailSurface;
  onTrigger: () => void;
}) {
  if (!action) return null;
  if (resolved) {
    return (
      <span
        data-slot="guardrail-resolved"
        className="inline-flex shrink-0 items-center gap-1 text-[12px] font-medium text-success"
      >
        <Check aria-hidden="true" className="size-3.5 stroke-[2.25]" />
        <span>{doneLabel}</span>
      </span>
    );
  }
  return (
    <button
      type="button"
      onClick={onTrigger}
      className={guardrailSurfaceClasses[surface].actionBtn}
    >
      {action}
    </button>
  );
}

function GuardrailExampleRow({
  stageId,
  example,
  tone,
  surface,
  resolved,
  defaultResolvedLabel,
  onTriggerAction,
}: {
  stageId: string;
  example: GuardrailExample;
  tone: GuardrailTone;
  surface: GuardrailSurface;
  resolved: boolean;
  defaultResolvedLabel: string;
  onTriggerAction: (stageId: string, exampleId: string, label: string) => void;
}) {
  const doneLabel = example.resolvedLabel ?? defaultResolvedLabel;

  return (
    <div
      data-slot="guardrail-detail-slot"
      className={cn(
        "flex min-h-[58px] min-w-0 items-center justify-between gap-2.5 overflow-hidden px-3 py-2",
        guardrailSurfaceClasses[surface].detailCard,
      )}
    >
      <div className="flex min-w-0 flex-1 items-center gap-2.5">
        {example.icon && (
          <span
            aria-hidden="true"
            className="inline-flex size-7 shrink-0 items-center justify-center rounded-lg bg-muted/80 text-muted-foreground ring-1 ring-border/80"
          >
            {example.icon}
          </span>
        )}
        <GuardrailExampleContent example={example} tone={tone} />
      </div>
      <GuardrailExampleAction
        action={example.action}
        resolved={resolved}
        doneLabel={doneLabel}
        surface={surface}
        onTrigger={() => onTriggerAction(stageId, example.id, doneLabel)}
      />
    </div>
  );
}

function GuardrailPartRow({
  part,
  stagePassed,
  tone,
  surface,
}: {
  part: GuardrailPart;
  stagePassed: number;
  tone: GuardrailTone;
  surface: GuardrailSurface;
}) {
  const ratio = stagePassed > 0 ? Math.max(0, Math.min(1, part.value / stagePassed)) : 0;

  return (
    <div
      data-slot="guardrail-detail-slot"
      className={cn(
        "flex min-h-[58px] flex-col justify-center gap-2 px-3 py-2",
        guardrailSurfaceClasses[surface].detailCard,
      )}
    >
      <div className="flex min-w-0 items-baseline justify-between gap-2">
        <div className="flex min-w-0 items-baseline gap-2">
          <span className="truncate text-[13px] font-medium text-foreground">{part.label}</span>
          {part.note && (
            <span className="truncate text-[11.5px] text-muted-foreground @max-[430px]:hidden">
              {part.note}
            </span>
          )}
        </div>
        <div className="flex shrink-0 items-baseline gap-2 tabular-nums">
          <span className="text-[12.5px] font-semibold text-foreground">
            {formatGuardrailCount(part.value)}
          </span>
          <span className="w-10 text-right text-[11.5px] text-muted-foreground">
            {formatGuardrailPercent(ratio)}
          </span>
        </div>
      </div>
      <div aria-hidden="true" className="h-[3px] w-full overflow-hidden rounded-full bg-muted">
        <div
          className={cn(
            "h-full rounded-full transition-[width] duration-(--ui-duration-normal) ease-out motion-reduce:transition-none",
            guardrailToneClasses[tone].bar,
          )}
          style={{ width: `${(ratio * 100).toFixed(2)}%` }}
        />
      </div>
    </div>
  );
}

export interface GuardrailDetailPanelProps {
  active: GuardrailStageGeometry | undefined;
  surface: GuardrailSurface;
  detailSlots: number;
  defaultResolvedLabel: string;
  isExampleResolved: (stageId: string, exampleId: string, controlled?: boolean) => boolean;
  onTriggerAction: (stageId: string, exampleId: string, label: string) => void;
}

function GuardrailEmptySlots({ count }: { count: number }) {
  if (count <= 0) return null;
  return (
    <>
      {Array.from({ length: count }).map((_, idx) => (
        <div
          key={`empty-${idx}`}
          data-slot="guardrail-detail-slot"
          aria-hidden="true"
          className="min-h-[58px] rounded-xl border border-dashed border-border/55 bg-muted/20"
        />
      ))}
    </>
  );
}

export function GuardrailDetailPanel(props: GuardrailDetailPanelProps) {
  const { active, surface, detailSlots, defaultResolvedLabel, isExampleResolved, onTriggerAction } =
    props;
  if (!active) return null;

  const { stage, tone, passed } = active;
  const examples = stage.examples?.slice(0, detailSlots) ?? [];
  const parts = examples.length === 0 ? (stage.parts?.slice(0, detailSlots) ?? []) : [];
  const emptyCount = Math.max(0, detailSlots - Math.max(examples.length, parts.length));

  return (
    <div
      data-slot="guardrail-detail"
      className="mt-3 flex min-w-0 flex-col gap-2 border-t border-border/80 pt-3.5"
    >
      <div className="flex min-w-0 items-baseline gap-2">
        <h3 className="m-0 truncate text-[13.5px] leading-5 font-semibold text-foreground">
          {stage.label}
        </h3>
        {stage.hint && (
          <span className="truncate text-[12px] leading-4 text-muted-foreground @max-[430px]:hidden">
            {stage.hint}
          </span>
        )}
      </div>

      <div className="flex min-w-0 flex-col gap-2">
        {examples.map((example) => (
          <GuardrailExampleRow
            key={example.id}
            stageId={stage.id}
            example={example}
            tone={tone}
            surface={surface}
            resolved={isExampleResolved(stage.id, example.id, example.resolved)}
            defaultResolvedLabel={defaultResolvedLabel}
            onTriggerAction={onTriggerAction}
          />
        ))}
        {parts.map((part) => (
          <GuardrailPartRow
            key={part.id}
            part={part}
            stagePassed={passed}
            tone={tone}
            surface={surface}
          />
        ))}
        <GuardrailEmptySlots count={emptyCount} />
      </div>
    </div>
  );
}
