"use client";

import { SegmentedControl } from "@matt-ui/motion";
import { DataTable, type DataStatus, type DataTableColumn } from "@matt-ui/ui";
import { useState } from "react";
import { DEPLOYMENT_ROWS, type Deployment } from "./data";

const STATUS_ITEMS: { value: DataStatus; label: string }[] = [
  { value: "loading", label: "加载中" },
  { value: "empty", label: "空数据" },
  { value: "error", label: "加载失败" },
  { value: "success", label: "成功" },
];

const isStatus = (value: string): value is DataStatus =>
  STATUS_ITEMS.some((item) => item.value === value);

const COLUMNS: DataTableColumn<Deployment>[] = [
  { id: "project", header: "项目", accessor: (r) => r.project, sortable: true },
  { id: "region", header: "节点", accessor: (r) => r.region },
  { id: "latency", header: "延迟 (ms)", accessor: (r) => r.latency, align: "right" },
];

export default function DataTableStatesDemo() {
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
      <DataTable
        title="部署节点状态"
        columns={COLUMNS}
        getRowId={(r) => r.id}
        status={status}
        data={status === "success" ? DEPLOYMENT_ROWS : undefined}
        error="节点指标查询超时，请稍后重试。"
        onRetry={() => setStatus("success")}
        labels={{ empty: "当前区域暂无部署节点" }}
      />
    </div>
  );
}
