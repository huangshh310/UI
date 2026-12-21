/**
 * AskFilter 顶部计数与滚动数字视图。
 */
import { formatAfCount } from "./ask-filter.model.js";
import type { AskFilterLabels } from "./ask-filter.types.js";
import { AF_META_BAR_CLASS } from "./ask-filter.variants.js";

const AF_DIGITS = ["0", "1", "2", "3", "4", "5", "6", "7", "8", "9"];

const AfRollDigit = ({ digit }: { digit: number }) => (
  <span className="relative inline-block h-[1.25em] overflow-hidden align-bottom">
    <span
      className="flex flex-col leading-[1.25em] transition-transform duration-(--ui-duration-slow) ease-(--ui-ease-out) motion-reduce:transition-none"
      style={{ transform: `translateY(-${digit * 10}%)` }}
    >
      {AF_DIGITS.map((item) => (
        <span key={item} className="block h-[1.25em]">
          {item}
        </span>
      ))}
    </span>
  </span>
);

const AfRollNumber = ({ value }: { value: number }) => {
  const formatted = formatAfCount(value);
  return (
    <span className="inline-flex items-baseline tabular-nums">
      <span className="sr-only">{formatted}</span>
      <span aria-hidden="true" className="inline-flex items-baseline">
        {formatted.split("").map((char, index) => {
          const digit = Number(char);
          return !Number.isInteger(digit) || char === "," ? (
            <span key={`sep-${index}`}>{char}</span>
          ) : (
            <AfRollDigit key={`digit-${index}`} digit={digit} />
          );
        })}
      </span>
    </span>
  );
};

const AfCountSummary = ({
  totalFormatted,
  unit,
  reading,
  countRange,
  exactCount,
  labels,
}: {
  totalFormatted: string;
  unit: string;
  reading: boolean;
  countRange: { min: number; max: number } | null;
  exactCount: number | null;
  labels: AskFilterLabels;
}) => {
  if (reading) {
    return (
      <span className="inline-flex items-center gap-1.5 text-trail-strong">
        <span
          aria-hidden="true"
          className="size-1.5 animate-pulse rounded-full bg-trail-strong motion-reduce:animate-none"
        />
        {labels.reading}
      </span>
    );
  }
  if (countRange) {
    const rangeText =
      countRange.min === countRange.max
        ? `${formatAfCount(countRange.min)} ${labels.ofTotal(totalFormatted)}`
        : `${formatAfCount(countRange.min)} – ${formatAfCount(countRange.max)} ${labels.ofTotal(totalFormatted)}`;
    return <span className="text-warning">{rangeText}</span>;
  }
  if (exactCount !== null) {
    return (
      <span className="inline-flex items-baseline gap-1 text-foreground">
        <AfRollNumber value={exactCount} />
        <span className="text-muted-foreground">{labels.ofTotal(totalFormatted)}</span>
      </span>
    );
  }
  return (
    <span>
      {totalFormatted} {unit}
    </span>
  );
};

export const AfMetaBar = ({
  label,
  total,
  unit,
  reading,
  countRange,
  exactCount,
  labels,
}: {
  label?: string;
  total: number;
  unit: string;
  reading: boolean;
  countRange: { min: number; max: number } | null;
  exactCount: number | null;
  labels: AskFilterLabels;
}) => (
  <div data-slot="ask-filter-meta" className={AF_META_BAR_CLASS}>
    <span className="min-w-0 truncate text-muted-foreground">{label ?? ""}</span>
    <span
      data-slot="ask-filter-count"
      aria-live="polite"
      className="inline-flex shrink-0 items-center gap-1.5 tabular-nums text-muted-foreground"
    >
      <AfCountSummary
        totalFormatted={formatAfCount(total)}
        unit={unit}
        reading={reading}
        countRange={countRange}
        exactCount={exactCount}
        labels={labels}
      />
    </span>
  </div>
);
