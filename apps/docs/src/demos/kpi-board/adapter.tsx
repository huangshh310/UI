"use client";

import { KpiBoard, type KpiBoardDataset } from "@matt-ui/motion";
import { Button } from "@matt-ui/ui";
import { useState } from "react";
import { KPI_BOARD_RANGES, KPI_BOARD_SAMPLE_DATA, KPI_BOARD_SEGMENTS } from "./data";

interface WarehouseBiResponse {
  snapshotVersion: string;
  buckets: KpiBoardDataset;
}

const RAW_BI_RESPONSE: WarehouseBiResponse = {
  snapshotVersion: "2026-12-24",
  buckets: KPI_BOARD_SAMPLE_DATA,
};

export default function KpiBoardAdapterDemo() {
  const [range, setRange] = useState("90d");

  return (
    <div className="mx-auto flex w-full max-w-[920px] flex-col gap-3">
      <div className="flex flex-wrap gap-2">
        {KPI_BOARD_RANGES.map((opt) => (
          <Button
            key={opt.id}
            size="sm"
            variant={range === opt.id ? "primary" : "outline"}
            onClick={() => setRange(opt.id)}
          >
            外部切换：{opt.label}
          </Button>
        ))}
      </div>
      <KpiBoard
        title="数仓指标接入"
        data={RAW_BI_RESPONSE}
        adapter={(raw) => raw.buckets}
        ranges={KPI_BOARD_RANGES}
        range={range}
        onRangeChange={setRange}
        segments={KPI_BOARD_SEGMENTS}
        defaultSegment="all"
        setup={{ label: "规则配置", onClick: () => {} }}
        action={{ label: "进入数仓明细", onClick: () => {} }}
      />
    </div>
  );
}
