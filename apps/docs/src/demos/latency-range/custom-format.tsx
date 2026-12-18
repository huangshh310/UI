"use client";

import { LatencyRange, type LatencyPoint } from "@matt-ui/ui";
import { Timer } from "lucide-react";
import { useState } from "react";

const points: LatencyPoint[] = [
  { label: "06", p50: 210, p95: 480 },
  { label: "07", p50: 230, p95: 540 },
  { label: "08", p50: 200, p95: 420 },
  { label: "09", p50: 250, p95: 500 },
  { label: "10", p50: 350, p95: 645 },
  { label: "11", p50: 300, p95: 590 },
  { label: "12", p50: 260, p95: 510 },
  { label: "13", p50: 240, p95: 490 },
  { label: "14", p50: 290, p95: 520 },
  { label: "15", p50: 310, p95: 640 },
  { label: "16", p50: 280, p95: 530 },
  { label: "17", p50: 240, p95: 460 },
  { label: "18", p50: 440, p95: 950 },
  { label: "19", p50: 510, p95: 1200 },
  { label: "20", p50: 230, p95: 570 },
];

export function LatencyRangeCustomFormat() {
  const [start, setStart] = useState(0);
  const end = start + 12;
  return (
    <LatencyRange
      title="检索延迟"
      icon={<Timer className="size-4" />}
      points={points.slice(start, end)}
      target={600}
      formatMs={(ms) => `${ms} 毫秒`}
      actionLabel={end === points.length ? "重置" : "下一小时"}
      onAction={() => setStart(end === points.length ? 0 : start + 1)}
    />
  );
}
