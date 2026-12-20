"use client";

import { Dialog, LatencyRange } from "@matt-ui/ui";
import { useState } from "react";
import { SUPPORT_LATENCY as points, SUPPORT_TARGET as target } from "./data";

export default function LatencyRangeBasic() {
  const [open, setOpen] = useState(false);
  return (
    <div className="w-full min-w-0">
      <LatencyRange
        title="客服智能体延迟"
        data={points}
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
