"use client";

import { LatencyRange } from "@matt-ui/ui";
import { Timer } from "lucide-react";
import { useState } from "react";
import { RETRIEVAL_LATENCY as points } from "./data";

export default function LatencyRangeCustomFormat() {
  const [start, setStart] = useState(0);
  const end = start + 12;
  return (
    <LatencyRange
      title="检索延迟"
      icon={<Timer className="size-4" />}
      data={points.slice(start, end)}
      target={600}
      formatValue={(ms) => `${ms} 毫秒`}
      labels={{ action: end === points.length ? "重置" : "下一小时" }}
      onAction={() => setStart(end === points.length ? 0 : start + 1)}
    />
  );
}
