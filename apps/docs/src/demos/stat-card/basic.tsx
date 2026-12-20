"use client";

import { StatCard, StatSparkline } from "@matt-ui/motion";
import { Activity, Coins, Gauge, Layers } from "lucide-react";
import { useState } from "react";
import { STAT_PRESETS, type UsageStatPreset } from "./data";

interface RowProps {
  d: UsageStatPreset;
  label: string;
  hoverIdx: number;
  onHover: (idx: number) => void;
}

function TopStatRow({ d, label, hoverIdx, onHover }: RowProps) {
  return (
    <>
      <StatCard
        label="API 请求数"
        value={d.requests}
        format={(n) => Math.round(n).toLocaleString("zh-CN")}
        change={d.requestsDelta}
        changeLabel={label}
        icon={<Activity className="size-3.5" />}
        chart={
          <StatSparkline
            data={d.reqSeries}
            variant="area"
            color="var(--ui-trail)"
            activeIndex={hoverIdx}
            onActiveIndexChange={onHover}
            ariaLabel="API 请求趋势"
          />
        }
      />
      <StatCard
        label="Token 吞吐"
        value={d.tokens}
        format={(n) => `${n.toFixed(1)}M`}
        change={d.tokensDelta}
        changeLabel={label}
        icon={<Layers className="size-3.5" />}
        chart={
          <StatSparkline
            data={d.tokSeries}
            variant="bar"
            color="var(--ui-trail)"
            formatValue={(n) => `${n.toFixed(1)}M`}
            activeIndex={hoverIdx}
            onActiveIndexChange={onHover}
            ariaLabel="Token 吞吐趋势"
          />
        }
      />
    </>
  );
}

function BottomStatRow({ d, label, hoverIdx, onHover }: RowProps) {
  return (
    <>
      <StatCard
        label="P95 首字延迟"
        value={d.latency}
        format={(n) => `${Math.round(n)} ms`}
        change={d.latencyDelta}
        changeLabel={label}
        lowerIsBetter
        icon={<Gauge className="size-3.5" />}
        chart={
          <StatSparkline
            data={d.latSeries}
            variant="area"
            color="var(--ui-trail)"
            formatValue={(n) => `${Math.round(n)} ms`}
            activeIndex={hoverIdx}
            onActiveIndexChange={onHover}
            ariaLabel="首字延迟趋势"
          />
        }
      />
      <StatCard
        label="预估费用"
        value={d.cost}
        format={(n) => `$${n.toFixed(1)}`}
        change={d.costDelta}
        changeLabel={label}
        icon={<Coins className="size-3.5" />}
        chart={
          <StatSparkline
            data={d.costSeries}
            variant="bar"
            color="var(--ui-trail)"
            formatValue={(n) => `$${n.toFixed(1)}`}
            activeIndex={hoverIdx}
            onActiveIndexChange={onHover}
            ariaLabel="预估费用趋势"
          />
        }
      />
    </>
  );
}

export default function StatCardBasicDemo() {
  const [range, setRange] = useState<"7d" | "30d">("7d");
  const [hoverIdx, setHoverIdx] = useState(-1);
  const d = STAT_PRESETS[range];
  const label = range === "7d" ? "较前 7 天" : "较前 30 天";

  return (
    <div className="mx-auto grid w-full max-w-[680px] gap-3">
      <div className="flex items-center justify-between gap-2">
        <span className="text-xs font-medium text-muted-foreground">
          核心用量指标（悬停图表同步联查）
        </span>
        <fieldset aria-label="统计周期" className="m-0 inline-flex gap-1 border-0 p-0">
          {(["7d", "30d"] as const).map((id) => (
            <button
              key={id}
              type="button"
              aria-pressed={range === id}
              onClick={() => {
                setRange(id);
                setHoverIdx(-1);
              }}
              className="cursor-pointer rounded-md border border-border bg-card px-2.5 py-1 text-xs font-medium text-muted-foreground aria-pressed:border-foreground aria-pressed:bg-foreground aria-pressed:text-background"
            >
              {id === "7d" ? "近 7 天" : "近 30 天"}
            </button>
          ))}
        </fieldset>
      </div>
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <TopStatRow d={d} label={label} hoverIdx={hoverIdx} onHover={setHoverIdx} />
        <BottomStatRow d={d} label={label} hoverIdx={hoverIdx} onHover={setHoverIdx} />
      </div>
    </div>
  );
}
