"use client";

import { Badge, Card, CardContent } from "@matt-ui/ui";
import { ArrowDownRight, ArrowUpRight, ShieldCheck } from "lucide-react";

const METRICS = [
  { label: "季度驻留创作者", value: "1,284", delta: "+19.5%", trend: "up" },
  { label: "样本下载耗时", value: "140 ms", delta: "-38 ms", trend: "down" },
  { label: "无障碍对比度", value: "100%", delta: "WCAG AA", trend: "ok" },
] as const;

export default function CardMetricsDemo() {
  return (
    <div className="grid w-full max-w-2xl grid-cols-1 gap-3 sm:grid-cols-3">
      {METRICS.map((item) => (
        <Card key={item.label} size="sm" variant="interactive">
          <CardContent className="flex flex-col gap-3 py-4">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs text-muted-foreground">{item.label}</span>
              <Badge variant="secondary" size="sm" className="gap-0.5">
                {item.trend === "up" && <ArrowUpRight className="size-3" aria-hidden="true" />}
                {item.trend === "down" && <ArrowDownRight className="size-3" aria-hidden="true" />}
                {item.trend === "ok" && <ShieldCheck className="size-3" aria-hidden="true" />}
                <span>{item.delta}</span>
              </Badge>
            </div>
            <p className="m-0 font-mono text-2xl font-semibold tracking-tight text-foreground tabular-nums">
              {item.value}
            </p>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
