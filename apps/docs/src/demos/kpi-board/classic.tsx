"use client";

import { KpiBoard } from "@matt-ui/motion";
import { KPI_BOARD_RANGES, KPI_BOARD_SAMPLE_DATA, KPI_BOARD_SEGMENTS } from "./data";

const formatCny = (value: number) =>
  new Intl.NumberFormat("zh-CN", {
    style: "currency",
    currency: "CNY",
    maximumFractionDigits: Math.abs(value) >= 10000 ? 0 : 2,
  }).format(value);

export default function KpiBoardClassicDemo() {
  return (
    <div className="mx-auto w-full max-w-[920px]">
      <KpiBoard
        surface="classic"
        title="营收与转化总览"
        data={KPI_BOARD_SAMPLE_DATA}
        ranges={KPI_BOARD_RANGES}
        defaultRange="30d"
        segments={KPI_BOARD_SEGMENTS}
        defaultSegment="pro"
        formatMoney={formatCny}
        setup={{ label: "配置", onClick: () => {} }}
        action={{ label: "导出完整报表", onClick: () => {} }}
      />
    </div>
  );
}
