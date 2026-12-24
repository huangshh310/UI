"use client";

import { KpiBoard } from "@matt-ui/motion";
import { KPI_BOARD_RANGES, KPI_BOARD_SAMPLE_DATA, KPI_BOARD_SEGMENTS } from "./data";

export default function KpiBoardBasicDemo() {
  return (
    <div className="mx-auto w-full max-w-[920px]">
      <KpiBoard
        title="经营看板"
        data={KPI_BOARD_SAMPLE_DATA}
        ranges={KPI_BOARD_RANGES}
        defaultRange="90d"
        segments={KPI_BOARD_SEGMENTS}
        defaultSegment="all"
        setup={{ label: "配置", onClick: () => {} }}
        action={{ label: "查看完整分析", onClick: () => {} }}
      />
    </div>
  );
}
