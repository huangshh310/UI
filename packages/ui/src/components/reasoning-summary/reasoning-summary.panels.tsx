"use client";

import { ListTree } from "lucide-react";
import type { CSSProperties } from "react";
import { BadgeGlyph, KindGlyph } from "./reasoning-summary.icons.js";
import { type ReasoningSummaryView, useSummaryView } from "./reasoning-summary.labels.js";
import { computeStepMs, resolveKindMeta } from "./reasoning-summary.model.js";
import { SourcesPanel } from "./reasoning-summary.sources.js";
import type {
  ReasonKindConfig,
  ReasonModel,
  ReasonSource,
  ReasonStep,
  ReasoningMetricMode,
} from "./reasoning-summary.types.js";

function formatStepMetric(
  step: ReasonStep,
  ms: number,
  mode: ReasoningMetricMode,
  { labels, format }: ReasoningSummaryView,
): string {
  if (mode === "tokens" && step.tokens !== undefined)
    return `${format(step.tokens, "tokens")} ${labels.tokensShortUnit}`;
  if (mode === "cost" && step.cost !== undefined) return format(step.cost, "cost");
  return format(ms, "duration");
}

interface StepRowProps {
  step: ReasonStep;
  meta: ReasonKindConfig;
  ms: number;
  model?: ReasonModel;
  metricMode: ReasoningMetricMode;
  isOpen: boolean;
  onToggle: () => void;
}

function StepTitleCell({
  title,
  hasDetail,
  isOpen,
  onToggle,
}: {
  title: string;
  hasDetail: boolean;
  isOpen: boolean;
  onToggle: () => void;
}) {
  if (!hasDetail) {
    return (
      <span className="min-w-0 flex-1 truncate" style={{ color: "var(--rs-ink)" }}>
        {title}
      </span>
    );
  }
  return (
    <button
      type="button"
      aria-expanded={isOpen}
      onClick={onToggle}
      className="min-w-0 flex-1 cursor-pointer truncate border-0 bg-transparent p-0 text-left font-normal"
      style={{ color: "var(--rs-ink)" }}
    >
      {title}
    </button>
  );
}

function StepRow({ step, meta, ms, model, metricMode, isOpen, onToggle }: StepRowProps) {
  const view = useSummaryView();
  return (
    <li className="grid gap-1">
      <div className="flex min-h-[30px] items-center gap-2">
        <span
          data-slot="reasoning-summary-kind-icon"
          style={{ "--rs-k": meta.color } as CSSProperties}
        >
          <KindGlyph kindKey={step.kind} config={meta} />
        </span>
        <StepTitleCell
          title={step.label ?? meta.label}
          hasDetail={Boolean(step.detail)}
          isOpen={isOpen}
          onToggle={onToggle}
        />
        {step.confidence !== undefined && (
          <span className="shrink-0 text-[11px]" style={{ color: "var(--rs-muted)" }}>
            {Math.round(step.confidence * 100)}%
          </span>
        )}
        {model && <BadgeGlyph name={model.name} icon={model.icon} />}
        <span className="shrink-0 font-medium" style={{ color: "var(--rs-strong)" }}>
          {formatStepMetric(step, ms, metricMode, view)}
        </span>
      </div>
      {step.detail && isOpen && (
        <p
          className="m-0 pb-1 pl-7 text-[11.5px] leading-[17px]"
          style={{ color: "var(--rs-muted)" }}
        >
          {step.detail}
        </p>
      )}
    </li>
  );
}

interface StepsPanelProps {
  id: string;
  open: boolean;
  steps: readonly ReasonStep[];
  models: readonly ReasonModel[];
  customKinds?: Record<string, ReasonKindConfig>;
  liveElapsedMs: number;
  lockedKind: string | null;
  metricMode: ReasoningMetricMode;
  expandedStepId: string | null;
  onToggleStep: (id: string) => void;
}

function StepsPanel({
  id,
  open,
  steps,
  models,
  customKinds,
  liveElapsedMs,
  lockedKind,
  metricMode,
  expandedStepId,
  onToggleStep,
}: StepsPanelProps) {
  const modelMap = new Map(models.map((m) => [m.id, m]));
  const visible = lockedKind ? steps.filter((s) => s.kind === lockedKind) : steps;
  const { labels } = useSummaryView();
  return (
    <div id={id} data-slot="reasoning-summary-more" data-open={open ? "true" : undefined}>
      <div>
        <ol
          aria-label={labels.stepsList}
          className="m-0 grid list-none gap-1 pt-2 pl-0 text-[12px]"
        >
          {visible.map((step) => (
            <StepRow
              key={step.id}
              step={step}
              meta={resolveKindMeta(step.kind, customKinds)}
              ms={computeStepMs(step, liveElapsedMs)}
              model={step.model ? modelMap.get(step.model) : undefined}
              metricMode={metricMode}
              isOpen={expandedStepId === step.id}
              onToggle={() => onToggleStep(step.id)}
            />
          ))}
        </ol>
      </div>
    </div>
  );
}

interface FooterTriggerRowProps {
  sources: readonly ReasonSource[];
  totalSourceCount: number;
  stepCount: number;
  sourcesId: string;
  stepsId: string;
  openPanel: "none" | "sources" | "steps";
  onTogglePanel: (panel: "sources" | "steps") => void;
}

function FooterTriggerRow({
  sources,
  totalSourceCount,
  stepCount,
  sourcesId,
  stepsId,
  openPanel,
  onTogglePanel,
}: FooterTriggerRowProps) {
  const stackSources = sources.slice(0, 4);
  const { labels, format } = useSummaryView();
  return (
    <div className="flex items-center justify-between gap-2">
      {totalSourceCount > 0 ? (
        <button
          type="button"
          data-slot="reasoning-summary-foot-btn"
          aria-expanded={openPanel === "sources"}
          aria-controls={sourcesId}
          onClick={() => onTogglePanel("sources")}
        >
          {stackSources.length > 0 && (
            <span data-slot="reasoning-summary-stack" aria-hidden="true">
              {stackSources.map((src, i) => (
                <BadgeGlyph key={src.id ?? i} name={src.name} icon={src.icon} />
              ))}
            </span>
          )}
          <span>{labels.sourcesSummary(format(totalSourceCount, "count"))}</span>
        </button>
      ) : (
        <span className="text-[12px]" style={{ color: "var(--rs-muted)" }}>
          {labels.stepsSummary(stepCount)}
        </span>
      )}
      <button
        type="button"
        data-slot="reasoning-summary-foot-btn"
        aria-label={labels.expandSteps}
        aria-expanded={openPanel === "steps"}
        aria-controls={stepsId}
        onClick={() => onTogglePanel("steps")}
      >
        <ListTree className="size-4" aria-hidden="true" />
      </button>
    </div>
  );
}

interface ReasoningFooterPanelsProps {
  baseId: string;
  sources: readonly ReasonSource[];
  totalSourceCount: number;
  steps: readonly ReasonStep[];
  models: readonly ReasonModel[];
  customKinds?: Record<string, ReasonKindConfig>;
  liveElapsedMs: number;
  lockedKind: string | null;
  metricMode: ReasoningMetricMode;
  openPanel: "none" | "sources" | "steps";
  expandedStepId: string | null;
  onTogglePanel: (panel: "sources" | "steps") => void;
  onToggleStep: (id: string) => void;
}

export function ReasoningFooterPanels(props: ReasoningFooterPanelsProps) {
  const sourcesId = `${props.baseId}-sources`;
  const stepsId = `${props.baseId}-steps`;
  const extraCount = Math.max(0, props.totalSourceCount - props.sources.length);
  return (
    <div data-slot="reasoning-summary-block" style={{ gap: 0 }}>
      <FooterTriggerRow
        sources={props.sources}
        totalSourceCount={props.totalSourceCount}
        stepCount={props.steps.length}
        sourcesId={sourcesId}
        stepsId={stepsId}
        openPanel={props.openPanel}
        onTogglePanel={props.onTogglePanel}
      />
      {props.totalSourceCount > 0 && (
        <SourcesPanel
          id={sourcesId}
          open={props.openPanel === "sources"}
          sources={props.sources}
          extraCount={extraCount}
        />
      )}
      <StepsPanel
        id={stepsId}
        open={props.openPanel === "steps"}
        steps={props.steps}
        models={props.models}
        customKinds={props.customKinds}
        liveElapsedMs={props.liveElapsedMs}
        lockedKind={props.lockedKind}
        metricMode={props.metricMode}
        expandedStepId={props.expandedStepId}
        onToggleStep={props.onToggleStep}
      />
    </div>
  );
}
