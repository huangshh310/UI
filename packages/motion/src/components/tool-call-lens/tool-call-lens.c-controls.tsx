import { cn } from "@matt-ui/utils";
import { LENS_PIXEL_CELLS } from "./tool-call-lens.a-model.js";
import type {
  ToolCallLensDerived,
  ToolCallLensLabels,
  ToolCallLensRange,
  ToolCallLensViewContext,
} from "./tool-call-lens.types.js";
import { TLN_CLS, tlnRangeBtnClass, tlnTrendBadgeClass } from "./tool-call-lens.variants.js";

export function LensPixelMark() {
  return (
    <span aria-hidden="true" className="grid size-4 shrink-0 grid-cols-3 gap-[1.5px] p-[2px]">
      {LENS_PIXEL_CELLS.map((on, idx) => (
        <span key={idx} className={cn("rounded-[0.5px]", on ? "bg-signal" : "bg-transparent")} />
      ))}
    </span>
  );
}

export interface LensHeaderProps {
  title?: string;
  subtitle?: string;
  ranges: readonly ToolCallLensRange[];
  activeRange: ToolCallLensRange;
  ctx: ToolCallLensViewContext;
  onRangeChange: (next: ToolCallLensRange) => void;
}

export function LensHeader({
  title,
  subtitle,
  ranges,
  activeRange,
  ctx,
  onRangeChange,
}: LensHeaderProps) {
  const { labels } = ctx;
  return (
    <header data-slot="tln-header" className={TLN_CLS.header}>
      <div className={TLN_CLS.titleGroup}>
        <LensPixelMark />
        <h3 className="m-0 truncate text-[13px] leading-5 font-semibold text-foreground">
          {title ?? labels.defaultTitle}
        </h3>
        <span aria-hidden="true" className={TLN_CLS.divider} />
        <span className="truncate text-[13px] leading-5 text-muted-foreground @max-[420px]/tln:hidden">
          {subtitle ?? labels.defaultSubtitle}
        </span>
      </div>
      <fieldset
        data-slot="tln-range-group"
        className={`${TLN_CLS.fieldset} flex shrink-0 items-center gap-0.5`}
      >
        <legend className="sr-only">{labels.rangeLegend}</legend>
        {ranges.map((item) => {
          const active = item === activeRange;
          return (
            <button
              key={item}
              type="button"
              data-slot="tln-range-btn"
              data-range={item}
              aria-pressed={active}
              onClick={() => onRangeChange(item)}
              className={tlnRangeBtnClass(active)}
            >
              {item}
            </button>
          );
        })}
      </fieldset>
    </header>
  );
}

const formatTrendText = (
  trend: ToolCallLensDerived["summary"]["trend"],
  deltaPct: number | null,
  labels: ToolCallLensLabels,
) => {
  if (!trend || deltaPct === null) return null;
  if (trend === "slower") return labels.slowerBadge(deltaPct);
  if (trend === "faster") return labels.fasterBadge(Math.abs(deltaPct));
  return labels.steadyBadge;
};

export interface LensHeadlineProps {
  derived: ToolCallLensDerived;
  range: ToolCallLensRange;
  ctx: ToolCallLensViewContext;
}

export function LensHeadline({ derived, range, ctx }: LensHeadlineProps) {
  const { labels } = ctx;
  const { summary, windowLabel } = derived;
  const trendText = formatTrendText(summary.trend, summary.deltaPct, labels);
  const subline = windowLabel
    ? `${labels.p95Label} · ${windowLabel}`
    : `${labels.p95Label} · ${labels.fullRangeSpan(range)}`;

  return (
    <div data-slot="tln-headline" className="flex flex-col gap-0.5">
      <div className="flex flex-wrap items-baseline gap-2">
        <output
          data-slot="tln-p95"
          className="text-[22px] leading-7 font-medium tracking-tight text-foreground tabular-nums"
        >
          {summary.p95 !== null ? (
            <>
              {summary.p95}
              <span className="ml-0.5 text-xs font-normal text-muted-foreground">
                {labels.unitMs}
              </span>
            </>
          ) : (
            "—"
          )}
        </output>
        {summary.trend && trendText ? (
          <span
            data-slot="tln-trend-badge"
            data-trend={summary.trend}
            className={tlnTrendBadgeClass(summary.trend)}
          >
            {trendText}
          </span>
        ) : null}
      </div>
      <p
        data-slot="tln-subline"
        className="m-0 text-xs leading-4 text-muted-foreground tabular-nums"
      >
        {subline}
      </p>
    </div>
  );
}

export function LensExplanationBar({ derived }: { derived: ToolCallLensDerived }) {
  return (
    <div data-slot="tln-explain-bar" className={TLN_CLS.explainBar}>
      <LensPixelMark />
      <output
        data-slot="tln-explanation"
        className={cn(
          "min-w-0 flex-1 truncate sm:whitespace-normal",
          derived.explanationMuted ? "text-muted-foreground" : "text-foreground",
        )}
      >
        {derived.explanation}
      </output>
    </div>
  );
}
