"use client";

import { TrendChart, type TrendChartVariant } from "@matt-ui/motion";
import { useState } from "react";
import {
  formatCurrency,
  formatCurrencyAxis,
  TREND_RANGE_BUNDLES,
  type TrendDemoRange,
  type TrendKpiCardConfig,
} from "./data";

type ChartMode = Exclude<TrendChartVariant, "sparkline">;

const MODE_OPTIONS: readonly { id: ChartMode; label: string }[] = [
  { id: "line", label: "折线" },
  { id: "area", label: "面积" },
  { id: "bar", label: "柱状" },
];

const RANGE_OPTIONS: readonly { id: TrendDemoRange; label: string }[] = [
  { id: "7d", label: "7天" },
  { id: "30d", label: "30天" },
];

const CARD_SHELL =
  "rounded-2xl bg-card p-5 text-card-foreground shadow-[0_0_0_1px_var(--ui-border),0_1px_2px_rgba(0,0,0,0.04)] dark:shadow-[0_0_0_1px_var(--ui-border-strong),0_2px_8px_rgba(0,0,0,0.4)]";

function SegmentedSwitch<T extends string>({
  legend,
  options,
  value,
  onSelect,
}: {
  legend: string;
  options: readonly { id: T; label: string }[];
  value: T;
  onSelect: (next: T) => void;
}) {
  return (
    <fieldset className="m-0 flex min-w-0 items-center gap-0.5 border-0 p-0">
      <legend className="sr-only">{legend}</legend>
      {options.map((opt) => {
        const active = opt.id === value;
        return (
          <button
            key={opt.id}
            type="button"
            aria-pressed={active}
            onClick={() => onSelect(opt.id)}
            className={
              active
                ? "cursor-pointer rounded-md bg-secondary px-2 py-1 text-xs font-medium text-foreground shadow-[0_0_0_1px_var(--ui-border)]"
                : "cursor-pointer rounded-md bg-transparent px-2 py-1 text-xs font-medium text-muted-foreground transition-colors hover:text-foreground"
            }
          >
            {opt.label}
          </button>
        );
      })}
    </fieldset>
  );
}

function MiniKpiCard({
  kpi,
  activeIdx,
  onActiveChange,
}: {
  kpi: TrendKpiCardConfig;
  activeIdx: number | null;
  onActiveChange: (next: number | null) => void;
}) {
  return (
    <section className="grid gap-3 rounded-2xl bg-card p-4 text-card-foreground shadow-[0_0_0_1px_var(--ui-border),0_1px_2px_rgba(0,0,0,0.04)] dark:shadow-[0_0_0_1px_var(--ui-border-strong),0_2px_8px_rgba(0,0,0,0.4)]">
      <div className="grid gap-1">
        <span className="text-xs font-medium text-muted-foreground">{kpi.title}</span>
        <strong className="text-lg leading-none font-semibold tracking-tight tabular-nums">
          {kpi.headline}
        </strong>
      </div>
      <TrendChart
        variant="sparkline"
        data={kpi.data}
        zero={kpi.zero}
        format={kpi.format}
        index={activeIdx}
        onIndexChange={onActiveChange}
        height={38}
        label={`${kpi.title}趋势`}
      />
    </section>
  );
}

function SpendCardHeader({
  headline,
  delta,
  mode,
  range,
  onModeChange,
  onRangeChange,
}: {
  headline: string;
  delta: string;
  mode: ChartMode;
  range: TrendDemoRange;
  onModeChange: (next: ChartMode) => void;
  onRangeChange: (next: TrendDemoRange) => void;
}) {
  return (
    <div className="mb-4 flex flex-wrap items-start justify-between gap-3">
      <div className="grid gap-1">
        <span className="text-xs font-medium text-muted-foreground">AI 推理支出</span>
        <div className="flex items-center gap-2">
          <strong className="text-2xl leading-none font-semibold tracking-tight tabular-nums">
            {headline}
          </strong>
          <span className="inline-flex items-center rounded-md bg-success-soft px-1.5 py-0.5 text-xs font-medium text-success tabular-nums">
            {delta}
          </span>
        </div>
      </div>
      <div className="flex flex-wrap items-center gap-2.5">
        <SegmentedSwitch
          legend="图表形态"
          options={MODE_OPTIONS}
          value={mode}
          onSelect={onModeChange}
        />
        <SegmentedSwitch
          legend="统计周期"
          options={RANGE_OPTIONS}
          value={range}
          onSelect={onRangeChange}
        />
      </div>
    </div>
  );
}

export default function TrendChartBasicDemo() {
  const [mode, setMode] = useState<ChartMode>("area");
  const [range, setRange] = useState<TrendDemoRange>("7d");
  const [activeIdx, setActiveIdx] = useState<number | null>(null);
  const bundle = TREND_RANGE_BUNDLES[range];

  const handleRangeChange = (next: TrendDemoRange) => {
    setRange(next);
    setActiveIdx(null);
  };

  return (
    <div className="mx-auto grid w-full max-w-[580px] gap-3">
      <section className={CARD_SHELL}>
        <SpendCardHeader
          headline={bundle.spendHeadline}
          delta={bundle.spendDelta}
          mode={mode}
          range={range}
          onModeChange={setMode}
          onRangeChange={handleRangeChange}
        />
        <TrendChart
          variant={mode}
          data={bundle.spend}
          index={activeIdx}
          onIndexChange={setActiveIdx}
          format={formatCurrency}
          axisFormat={formatCurrencyAxis}
          height={172}
          label="AI 推理支出趋势"
        />
      </section>
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        {bundle.kpis.map((kpi) => (
          <MiniKpiCard key={kpi.id} kpi={kpi} activeIdx={activeIdx} onActiveChange={setActiveIdx} />
        ))}
      </div>
    </div>
  );
}
