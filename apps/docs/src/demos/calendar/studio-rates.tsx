"use client";

import { Calendar, type DateRange } from "@matt-ui/ui";
import { useState } from "react";

const BOOKED_DAYS = new Set([7, 8, 22]);

const priceForDay = (day: Date) => {
  const dow = day.getDay();
  return dow === 5 || dow === 6 ? 880 : 640;
};

const sumNights = (range: DateRange) => {
  if (!range.start || !range.end) return null;
  const cursor = new Date(range.start.getFullYear(), range.start.getMonth(), range.start.getDate());
  const endMs = new Date(
    range.end.getFullYear(),
    range.end.getMonth(),
    range.end.getDate(),
  ).getTime();
  let nights = 0;
  let total = 0;
  while (cursor.getTime() < endMs && nights < 31) {
    nights += 1;
    total += priceForDay(cursor);
    cursor.setDate(cursor.getDate() + 1);
  }
  return nights > 0 ? { nights, total } : null;
};

export default function CalendarStudioRatesDemo() {
  const [range, setRange] = useState<DateRange>({
    start: new Date(2026, 10, 13),
    end: new Date(2026, 10, 15),
  });
  const summary = sumNights(range);

  return (
    <div className="flex flex-col items-center gap-2.5">
      <Calendar
        mode="range"
        accent="signal"
        variant="elevated"
        radius="lg"
        defaultMonth={new Date(2026, 10, 1)}
        range={range}
        onRangeChange={setRange}
        showOutsideDays={false}
        isDateDisabled={(d) => d.getMonth() === 10 && BOOKED_DAYS.has(d.getDate())}
        renderDay={(day, state) => {
          const price = priceForDay(day);
          return (
            <>
              <span className="text-xs font-medium">{day.getDate()}</span>
              <span
                className={`font-mono text-[10px] tabular-nums ${
                  state.selected ? "text-signal-foreground" : "text-muted-foreground"
                }`}
              >
                {state.disabled ? "约满" : `¥${price}`}
              </span>
            </>
          );
        }}
        footer={
          <span className="font-mono text-xs text-muted-foreground tabular-nums">
            {summary ? `共 ${summary.nights} 晚 · ¥${summary.total}` : "选择入住与离店日期"}
          </span>
        }
        aria-label="驻留工坊档期价格日历"
      />
    </div>
  );
}
