"use client";

import { BrandRegionsScreen } from "@matt-ui/ui";
import { useState } from "react";
import { APP_SHELL_SAMPLE_DATA, BRAND_REGIONS_SAMPLE_DATA } from "./data";

export default function BrandRegionsScreenBasicDemo() {
  const [lastEvent, setLastEvent] = useState("");

  return (
    <div className="flex w-full flex-col gap-2">
      <BrandRegionsScreen
        shell="inset"
        shellData={APP_SHELL_SAMPLE_DATA}
        data={BRAND_REGIONS_SAMPLE_DATA}
        onMetricChange={(metric) => setLastEvent(`切换地域分析指标：${metric}`)}
        onRangeChange={(rangeId) => setLastEvent(`切换统计周期：${rangeId}`)}
        onSelectRegion={(region) =>
          setLastEvent(
            `聚焦地区：${region.name}（可见度 ${region.visibility}% · 声量 ${region.shareOfVoice}% · 情感 ${region.sentiment}%）`,
          )
        }
      />
      {lastEvent && (
        <output className="font-mono text-xs text-muted-foreground">{lastEvent}</output>
      )}
    </div>
  );
}
