"use client";

import { Calendar, Card, type DateRange } from "@matt-ui/ui";
import { useState } from "react";

const ANCHOR = new Date(2026, 10, 12);

const shiftDays = (base: Date, delta: number) =>
  new Date(base.getFullYear(), base.getMonth(), base.getDate() + delta);

const INITIAL_RANGE: DateRange = { start: ANCHOR, end: shiftDays(ANCHOR, 6) };

const PRESETS: { id: string; label: string; range: DateRange }[] = [
  { id: "today", label: "当天排期", range: { start: ANCHOR, end: ANCHOR } },
  { id: "next-3", label: "未来 3 天", range: { start: ANCHOR, end: shiftDays(ANCHOR, 2) } },
  { id: "week", label: "本周 7 天", range: INITIAL_RANGE },
  { id: "past-14", label: "近 14 天", range: { start: shiftDays(ANCHOR, -13), end: ANCHOR } },
];

const formatRange = (range: DateRange) => {
  if (!range.start) return "点击日期或左侧快捷预设";
  const s = `${range.start.getMonth() + 1}月${range.start.getDate()}日`;
  if (!range.end) return `起点：${s}`;
  return `${s} – ${range.end.getMonth() + 1}月${range.end.getDate()}日`;
};

const PresetRail = ({
  activePreset,
  onPick,
}: {
  activePreset: string;
  onPick: (preset: (typeof PRESETS)[number]) => void;
}) => (
  <div className="flex flex-wrap gap-1.5 border-b border-border/80 bg-muted/35 p-3 sm:w-36 sm:flex-col sm:border-r sm:border-b-0">
    <span className="hidden px-2 pb-1 text-[11px] font-medium text-muted-foreground sm:block">
      快捷区间
    </span>
    {PRESETS.map((preset) => (
      <button
        key={preset.id}
        type="button"
        onClick={() => onPick(preset)}
        className={`cursor-pointer rounded-lg border-0 px-2.5 py-1.5 text-left text-xs font-medium transition-colors outline-none focus-visible:ring-2 focus-visible:ring-ring ${
          activePreset === preset.id
            ? "bg-signal text-signal-foreground shadow-2xs"
            : "bg-transparent text-foreground hover:bg-accent"
        }`}
      >
        {preset.label}
      </button>
    ))}
  </div>
);

export default function CalendarPresetsDemo() {
  const [activePreset, setActivePreset] = useState("week");
  const [month, setMonth] = useState(new Date(2026, 10, 1));
  const [range, setRange] = useState<DateRange>(INITIAL_RANGE);

  const pickPreset = (preset: (typeof PRESETS)[number]) => {
    setActivePreset(preset.id);
    setRange(preset.range);
    if (preset.range.start) {
      setMonth(new Date(preset.range.start.getFullYear(), preset.range.start.getMonth(), 1));
    }
  };

  return (
    <Card variant="elevated" className="w-fit overflow-hidden">
      <div className="flex flex-col sm:flex-row">
        <PresetRail activePreset={activePreset} onPick={pickPreset} />
        <div className="p-1">
          <Calendar
            mode="range"
            variant="ghost"
            accent="signal"
            radius="full"
            month={month}
            onMonthChange={setMonth}
            range={range}
            onRangeChange={(next) => {
              setActivePreset("");
              setRange(next);
            }}
            footer={
              <span className="font-mono text-[11px] text-muted-foreground tabular-nums">
                {formatRange(range)}
              </span>
            }
            aria-label="带快捷预设的排期月历"
          />
        </div>
      </div>
    </Card>
  );
}
