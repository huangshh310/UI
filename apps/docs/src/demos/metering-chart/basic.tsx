"use client";

import { MeteringChart, type MeteringChartData } from "@matt-ui/motion";
import { useEffect, useState, type ReactNode } from "react";
import { INITIAL_LIVE_DATA } from "./data";

const SOURCE_ICONS: Record<string, ReactNode> = {
  代码仓库: (
    <svg viewBox="0 0 12 12" fill="none" className="size-3" aria-hidden="true">
      <circle cx="3.2" cy="3" r="1.4" stroke="currentColor" strokeWidth="1.2" />
      <circle cx="3.2" cy="9" r="1.4" stroke="currentColor" strokeWidth="1.2" />
      <circle cx="8.8" cy="5.5" r="1.4" stroke="currentColor" strokeWidth="1.2" />
      <path d="M3.2 4.4v3.2M4.4 3.5l3.2 1.5" stroke="currentColor" strokeWidth="1.2" />
    </svg>
  ),
  消息频道: (
    <svg viewBox="0 0 12 12" fill="none" className="size-3" aria-hidden="true">
      <rect x="1.5" y="2" width="9" height="6.5" rx="1.8" stroke="currentColor" strokeWidth="1.2" />
      <path
        d="M4.2 8.5 3 10.5l2.6-2"
        stroke="currentColor"
        strokeWidth="1.2"
        strokeLinejoin="round"
      />
    </svg>
  ),
  知识文档: (
    <svg viewBox="0 0 12 12" fill="none" className="size-3" aria-hidden="true">
      <rect
        x="2.2"
        y="1.5"
        width="7.6"
        height="9"
        rx="1.4"
        stroke="currentColor"
        strokeWidth="1.2"
      />
      <path
        d="M4.2 4.5h3.6M4.2 7h2.4"
        stroke="currentColor"
        strokeWidth="1.2"
        strokeLinecap="round"
      />
    </svg>
  ),
  任务看板: (
    <svg viewBox="0 0 12 12" fill="none" className="size-3" aria-hidden="true">
      <rect x="1.8" y="2" width="2.5" height="8" rx="0.8" stroke="currentColor" strokeWidth="1.1" />
      <rect
        x="4.8"
        y="2"
        width="2.5"
        height="5.5"
        rx="0.8"
        stroke="currentColor"
        strokeWidth="1.1"
      />
      <rect x="7.8" y="2" width="2.5" height="7" rx="0.8" stroke="currentColor" strokeWidth="1.1" />
    </svg>
  ),
};

function attachSourceLogos(data: MeteringChartData): MeteringChartData {
  return {
    ...data,
    days: data.days.map((day) => ({
      ...day,
      breakdown: day.breakdown?.map((part) => ({ ...part, logo: SOURCE_ICONS[part.label] })),
    })),
  };
}

function advanceLiveData(prev: MeteringChartData): MeteringChartData {
  const lastIdx = prev.days.length - 1;
  const lastDay = prev.days[lastIdx];
  if (!lastDay) return prev;
  const nextVal = lastDay.value >= 3850 ? 2240 : lastDay.value + 72;
  const nextDays = prev.days.map((day, idx) =>
    idx === lastIdx ? { ...day, value: nextVal } : day,
  );
  const nextTotals = prev.totals?.map((total, idx) => ({
    ...total,
    value: total.value + (idx === 0 ? 118 : 72),
  }));
  return { ...prev, days: nextDays, totals: nextTotals };
}

export default function MeteringChartBasicDemo() {
  const [chartData, setChartData] = useState<MeteringChartData>(() =>
    attachSourceLogos(INITIAL_LIVE_DATA),
  );
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    if (paused) return;
    const timer = window.setInterval(() => {
      setChartData(advanceLiveData);
    }, 2400);
    return () => window.clearInterval(timer);
  }, [paused]);

  return (
    <div
      className="mx-auto w-full max-w-[520px]"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
    >
      <MeteringChart
        data={chartData}
        live
        surface="clean"
        onActiveIndexChange={(idx) => setPaused(idx !== null)}
      />
    </div>
  );
}
