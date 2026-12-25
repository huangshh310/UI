import { AlertCircle, ArrowLeftRight, Ban, CheckCircle2, Clock } from "lucide-react";
import type { ReactNode } from "react";
import type {
  ToolCallLensDerived,
  ToolCallLensOutcome,
  ToolCallLensViewContext,
} from "./tool-call-lens.types.js";
import { TLN_CLS, tlnOutcomeChipClass } from "./tool-call-lens.variants.js";

interface OutcomeOption {
  kind: ToolCallLensOutcome;
  label: string;
  count: number;
}

const OutcomeIcon = ({ kind }: { kind: ToolCallLensOutcome }) => {
  if (kind === "ok") return <CheckCircle2 className="size-3.5 shrink-0" aria-hidden="true" />;
  if (kind === "slow") return <Clock className="size-3.5 shrink-0" aria-hidden="true" />;
  if (kind === "error") return <AlertCircle className="size-3.5 shrink-0" aria-hidden="true" />;
  return <Ban className="size-3.5 shrink-0" aria-hidden="true" />;
};

export interface LensOutcomeFiltersProps {
  derived: ToolCallLensDerived;
  selectedOutcome: ToolCallLensOutcome | null;
  ctx: ToolCallLensViewContext;
  onToggleOutcome: (kind: ToolCallLensOutcome) => void;
}

export function LensOutcomeFilters({
  derived,
  selectedOutcome,
  ctx,
  onToggleOutcome,
}: LensOutcomeFiltersProps) {
  const { labels } = ctx;
  const { counts } = derived.summary;
  const options: OutcomeOption[] = [
    { kind: "ok", label: labels.outcomeOk, count: counts.ok },
    { kind: "slow", label: labels.outcomeSlow, count: counts.slow },
    { kind: "error", label: labels.outcomeError, count: counts.error },
  ];
  if (derived.hasDenied) {
    options.push({ kind: "denied", label: labels.outcomeDenied, count: counts.denied });
  }

  return (
    <fieldset
      data-slot="tln-outcome-group"
      className={`${TLN_CLS.fieldset} flex flex-wrap items-center gap-2`}
    >
      <legend className="sr-only">{labels.outcomeLegend}</legend>
      {options.map((opt) => {
        const active = selectedOutcome === opt.kind;
        const dimmed = selectedOutcome !== null && !active;
        return (
          <button
            key={opt.kind}
            type="button"
            data-slot="tln-outcome-chip"
            data-outcome={opt.kind}
            aria-pressed={active}
            onClick={() => onToggleOutcome(opt.kind)}
            className={tlnOutcomeChipClass(opt.kind, active, dimmed)}
          >
            <OutcomeIcon kind={opt.kind} />
            <span>{opt.label}</span>
            <span className="opacity-80">{opt.count}</span>
          </button>
        );
      })}
    </fieldset>
  );
}

function SummaryTile({
  icon,
  label,
  valueSlot,
  value,
  suffix,
}: {
  icon: ReactNode;
  label: string;
  valueSlot: string;
  value: string | number;
  suffix?: ReactNode;
}) {
  return (
    <div className={TLN_CLS.summaryCard}>
      <dt className={TLN_CLS.summaryTerm}>
        {icon}
        <span>{label}</span>
      </dt>
      <dd className={TLN_CLS.summaryValue}>
        <output data-slot={valueSlot}>{value}</output>
        {suffix}
      </dd>
    </div>
  );
}

export function LensSummaryCards({
  derived,
  ctx,
}: {
  derived: ToolCallLensDerived;
  ctx: ToolCallLensViewContext;
}) {
  const { labels } = ctx;
  const { summary } = derived;

  return (
    <dl data-slot="tln-summary" className={TLN_CLS.summaryGrid}>
      <SummaryTile
        icon={<ArrowLeftRight className="size-3.5 shrink-0" aria-hidden="true" />}
        label={labels.callsMetric}
        valueSlot="tln-stat-calls"
        value={summary.count}
      />
      <SummaryTile
        icon={<Clock className="size-3.5 shrink-0" aria-hidden="true" />}
        label={labels.p50Metric}
        valueSlot="tln-stat-p50"
        value={summary.p50 !== null ? summary.p50 : "—"}
        suffix={
          summary.p50 !== null ? (
            <span className="text-xs font-normal text-muted-foreground">{labels.unitMs}</span>
          ) : null
        }
      />
      <SummaryTile
        icon={<AlertCircle className="size-3.5 shrink-0" aria-hidden="true" />}
        label={labels.errorsMetric}
        valueSlot="tln-stat-errors"
        value={summary.errorCount}
        suffix={
          <span
            data-slot="tln-stat-error-rate"
            className="text-xs font-normal text-muted-foreground"
          >
            {summary.errorRatePct}%
          </span>
        }
      />
    </dl>
  );
}
