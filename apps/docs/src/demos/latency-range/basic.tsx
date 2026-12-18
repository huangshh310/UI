"use client";

import { Dialog, LatencyRange, type LatencyPoint } from "@matt-ui/ui";
import { useState } from "react";

const points: LatencyPoint[] = [
  { label: "03", p50: 631, p95: 1520, runs: 227 },
  { label: "04", p50: 781, p95: 2140, runs: 189 },
  { label: "05", p50: 644, p95: 1820, runs: 204 },
  { label: "06", p50: 721, p95: 1760, runs: 270 },
  { label: "07", p50: 733, p95: 1940, runs: 246 },
  { label: "08", p50: 692, p95: 1790, runs: 349 },
  { label: "09", p50: 760, p95: 2220, runs: 443 },
  { label: "10", p50: 971, p95: 2410, runs: 584 },
  { label: "11", p50: 1080, p95: 2710, runs: 663 },
  { label: "12", p50: 1170, p95: 3220, runs: 807 },
  { label: "13", p50: 1140, p95: 3200, runs: 885 },
  { label: "14", p50: 1120, p95: 3160, runs: 778 },
  { label: "15", p50: 1130, p95: 4300, runs: 724 },
  { label: "16", p50: 1040, p95: 2760, runs: 552 },
  { label: "17", p50: 859, p95: 2080, runs: 451 },
  { label: "18", p50: 737, p95: 2000, runs: 313 },
];

const target = 2500;

export function LatencyRangeBasic() {
  const [open, setOpen] = useState(false);
  return (
    <div className="w-full min-w-0">
      <LatencyRange
        title="客服智能体延迟"
        points={points}
        target={target}
        onAction={() => setOpen(true)}
      />
      <Dialog
        open={open}
        onOpenChange={setOpen}
        title="每小时响应延迟"
        description="延迟单位为毫秒，p95 超过 2500 毫秒的时段标有超标提示。"
      >
        <table className="w-full text-right text-xs tabular-nums">
          <thead className="text-muted-foreground">
            <tr>
              <th className="text-left">时段</th>
              <th>p50</th>
              <th>p95</th>
              <th>运行次数</th>
            </tr>
          </thead>
          <tbody>
            {points.map((point) => (
              <tr key={point.label} className="border-b border-border last:border-0">
                <th scope="row" className="py-1.5 text-left font-medium">
                  {point.label}:00
                </th>
                <td>{point.p50}</td>
                <td>
                  {point.p95 > target && <span className="mr-1 text-commit-release">超标</span>}
                  {point.p95}
                </td>
                <td>{point.runs}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </Dialog>
    </div>
  );
}
