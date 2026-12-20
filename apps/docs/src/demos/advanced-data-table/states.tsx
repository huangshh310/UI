"use client";

import { SegmentedControl } from "@matt-ui/motion";
import { AdvancedDataTable, type AdvancedTableColumn, type DataStatus } from "@matt-ui/ui";
import { useState } from "react";
import { AUDIT_ROWS, type AuditRow } from "./data";

const STATUS_ITEMS: { value: DataStatus; label: string }[] = [
  { value: "loading", label: "加载中" },
  { value: "empty", label: "空数据" },
  { value: "error", label: "加载失败" },
  { value: "success", label: "成功" },
];

const isStatus = (value: string): value is DataStatus =>
  STATUS_ITEMS.some((item) => item.value === value);

const COLUMNS: AdvancedTableColumn<AuditRow>[] = [
  { id: "route", header: "路由", accessor: (r) => r.route, sortable: true, hideable: false },
  { id: "theme", header: "主题", accessor: (r) => r.theme },
  { id: "duration", header: "耗时", accessor: (r) => r.duration, align: "right" },
];

export default function AdvancedDataTableStatesDemo() {
  const [status, setStatus] = useState<DataStatus>("loading");

  return (
    <div className="grid w-full justify-items-center gap-3">
      <SegmentedControl
        ariaLabel="数据状态"
        value={status}
        onValueChange={(value) => {
          if (isStatus(value)) setStatus(value);
        }}
        items={STATUS_ITEMS}
      />
      <AdvancedDataTable
        title="无障碍巡检报告"
        columns={COLUMNS}
        getRowId={(r) => r.id}
        status={status}
        data={status === "success" ? AUDIT_ROWS : undefined}
        error="巡检服务暂时不可用，请稍后重试。"
        onRetry={() => setStatus("success")}
        labels={{ empty: "还没有巡检记录" }}
      />
    </div>
  );
}
