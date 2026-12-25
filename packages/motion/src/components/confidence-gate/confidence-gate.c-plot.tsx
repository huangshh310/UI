import { cn } from "@matt-ui/utils";
import type { KeyboardEvent, RefObject } from "react";
import { MODEL_PIXEL_CELLS, stepThresholdByKey } from "./confidence-gate.a-model.js";
import type {
  ConfidenceGateDerived,
  ConfidenceGateModelInfo,
  ConfidenceGateViewContext,
} from "./confidence-gate.types.js";
import { CGT_CLS, cgtCardClass, cgtDotClass } from "./confidence-gate.variants.js";

export interface GatePixelMarkProps {
  cells: readonly boolean[];
  fillClass: string;
}

export function GatePixelMark({ cells, fillClass }: GatePixelMarkProps) {
  return (
    <span aria-hidden="true" className="grid size-3.5 shrink-0 grid-cols-3 gap-[1.5px]">
      {cells.map((on, idx) => (
        <span key={idx} className={cn("rounded-[0.5px]", on ? fillClass : "bg-transparent")} />
      ))}
    </span>
  );
}

interface GateMetricsBarProps {
  derived: ConfidenceGateDerived;
  ctx: ConfidenceGateViewContext;
}

function GateMetricsBar({ derived, ctx }: GateMetricsBarProps) {
  const { metrics } = derived;
  const { labels } = ctx;
  return (
    <dl data-slot="cgt-metrics" className={CGT_CLS.metricsList}>
      <div className={CGT_CLS.metricTile}>
        <dt className={CGT_CLS.metricTerm}>{labels.automatedMetric}</dt>
        <dd className={CGT_CLS.metricValue}>
          <output data-slot="cgt-metric-auto">{metrics.autoPct}%</output>
        </dd>
      </div>
      <div className={CGT_CLS.metricTile}>
        <dt className={CGT_CLS.metricTerm}>{labels.accuracyMetric}</dt>
        <dd className={CGT_CLS.metricValue}>
          <output data-slot="cgt-metric-accuracy">{metrics.accuracyPct}%</output>
        </dd>
      </div>
      <div className={CGT_CLS.metricTile}>
        <dt className={CGT_CLS.metricTerm}>{labels.caughtMetric}</dt>
        <dd className={CGT_CLS.metricValue}>
          <output data-slot="cgt-metric-caught">
            {labels.caughtOf(metrics.caughtWrong, metrics.totalWrong)}
          </output>
        </dd>
      </div>
    </dl>
  );
}

function GateBucketsGrid({ derived }: { derived: ConfidenceGateDerived }) {
  return (
    <div data-slot="cgt-buckets" className={CGT_CLS.bucketGrid}>
      {derived.buckets.map((bucket) => (
        <div
          key={bucket.index}
          data-slot="cgt-bucket"
          data-bucket-index={bucket.index}
          className={CGT_CLS.bucketCol}
        >
          {bucket.dots.map((dot) => (
            <span
              key={dot.id}
              data-slot="cgt-dot"
              data-kind={dot.kind}
              className={cgtDotClass(dot.kind)}
            />
          ))}
        </div>
      ))}
    </div>
  );
}

const handleSliderKeyDown = (
  event: KeyboardEvent<HTMLInputElement>,
  threshold: number,
  min: number,
  onThresholdChange: (next: number) => void,
) => {
  const stepped = stepThresholdByKey(event.key, threshold, min);
  if (stepped === undefined) return;
  event.preventDefault();
  onThresholdChange(stepped);
};

function GateThresholdMarker({ pct, text }: { pct: number; text: string }) {
  const flagLeft = `clamp(20px, ${pct}%, calc(100% - 20px))`;
  return (
    <>
      <span
        aria-hidden="true"
        data-slot="cgt-threshold-line"
        style={{ left: `${pct}%` }}
        className={CGT_CLS.thresholdLine}
      />
      <span
        aria-hidden="true"
        data-slot="cgt-threshold-flag"
        style={{ left: flagLeft }}
        className={CGT_CLS.thresholdFlag}
      >
        {text}
      </span>
    </>
  );
}

interface GateHistogramPlotProps {
  derived: ConfidenceGateDerived;
  threshold: number;
  min: number;
  ctx: ConfidenceGateViewContext;
  onThresholdChange: (next: number) => void;
}

function GateHistogramPlot({
  derived,
  threshold,
  min,
  ctx,
  onThresholdChange,
}: GateHistogramPlotProps) {
  const { labels } = ctx;
  const { metrics, thresholdPct, thresholdText } = derived;

  return (
    <div data-slot="cgt-plot" className={CGT_CLS.plotShell}>
      <div className="mb-1 flex items-center justify-between text-[11px] leading-4 font-medium">
        <span className="text-commit-release">{labels.humanReviewLabel}</span>
        <span className="text-info">{labels.autoExecuteLabel}</span>
      </div>
      <div className={CGT_CLS.plotArea}>
        <input
          data-slot="cgt-slider"
          type="range"
          min={min}
          max={1}
          step={0.01}
          value={threshold}
          onChange={(event) => onThresholdChange(Number(event.target.value))}
          onKeyDown={(event) => handleSliderKeyDown(event, threshold, min, onThresholdChange)}
          aria-label={labels.sliderLabel}
          aria-valuetext={labels.sliderValueText(thresholdText, metrics.autoPct)}
          className={CGT_CLS.rangeInput}
        />
        <GateBucketsGrid derived={derived} />
        <GateThresholdMarker pct={thresholdPct} text={thresholdText} />
      </div>
      <div aria-hidden="true" className={CGT_CLS.axisRow}>
        <span>{derived.minTickText}</span>
        <span>{derived.midTickText}</span>
        <span>1.00</span>
      </div>
    </div>
  );
}

export interface GateCenterCardProps {
  cardRef: RefObject<HTMLDivElement | null>;
  model?: ConfidenceGateModelInfo;
  derived: ConfidenceGateDerived;
  threshold: number;
  min: number;
  ctx: ConfidenceGateViewContext;
  onThresholdChange: (next: number) => void;
}

export function GateCenterCard({
  cardRef,
  model,
  derived,
  threshold,
  min,
  ctx,
  onThresholdChange,
}: GateCenterCardProps) {
  const { labels, surface } = ctx;
  const modelName = model?.name ?? labels.defaultModelName;
  const modelSubtitle = model?.subtitle ?? labels.defaultModelSubtitle;

  return (
    <div ref={cardRef} data-slot="cgt-center-card" className={`${cgtCardClass(surface)} p-3.5`}>
      <div className="flex items-start justify-between gap-2">
        <div className="flex min-w-0 items-center gap-2.5">
          <span className={CGT_CLS.iconBox}>
            <GatePixelMark cells={MODEL_PIXEL_CELLS} fillClass="bg-palette-blue" />
          </span>
          <div className="min-w-0">
            <div className="truncate text-[13px] leading-4 font-semibold text-foreground">
              {modelName}
            </div>
            <div className="mt-0.5 truncate text-[11px] leading-4 text-muted-foreground">
              {modelSubtitle}
            </div>
          </div>
        </div>
        <span data-slot="cgt-total-badge" className={CGT_CLS.countBadge}>
          {labels.decisionsCount(derived.metrics.total)}
        </span>
      </div>

      <GateHistogramPlot
        derived={derived}
        threshold={threshold}
        min={min}
        ctx={ctx}
        onThresholdChange={onThresholdChange}
      />
      <GateMetricsBar derived={derived} ctx={ctx} />
    </div>
  );
}
