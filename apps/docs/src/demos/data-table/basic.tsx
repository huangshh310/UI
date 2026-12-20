"use client";

/**
 * 示例：DataTable 的排序、搜索、分页与行选择。
 */
import { Badge, DataTable, type DataTableColumn } from "@matt-ui/ui";
import { useState } from "react";
import { DEPLOYMENT_ROWS, type Deployment } from "./data";

const COLUMNS: DataTableColumn<Deployment>[] = [
  {
    id: "project",
    header: "项目",
    accessor: (r) => r.project,
    cell: (r) => <span className="font-medium text-foreground">{r.project}</span>,
    sortable: true,
  },
  {
    id: "region",
    header: "节点",
    accessor: (r) => r.region,
    cell: (r) => <span className="font-mono text-xs text-muted-foreground">{r.region}</span>,
    sortable: true,
  },
  {
    id: "status",
    header: "状态",
    accessor: (r) => r.status,
    cell: (r) => (
      <Badge
        variant={r.status === "运行中" ? "success" : r.status === "构建中" ? "soft" : "secondary"}
        dot
      >
        {r.status}
      </Badge>
    ),
  },
  {
    id: "latency",
    header: "延迟",
    accessor: (r) => r.latency,
    cell: (r) => <span className="font-mono text-xs text-muted-foreground">{r.latency} ms</span>,
    sortable: true,
    align: "right",
  },
];

export default function DataTableBasicDemo() {
  const [selectedCount, setSelectedCount] = useState(0);

  return (
    <div className="flex w-full flex-col gap-2">
      <DataTable
        title="部署节点"
        description="支持按列排序、关键字搜索、分页与批量勾选"
        data={DEPLOYMENT_ROWS}
        columns={COLUMNS}
        getRowId={(r) => r.id}
        searchable
        selectable
        pageSize={3}
        onSelectionChange={(rows) => setSelectedCount(rows.length)}
      />
      <p data-testid="table-selected" className="m-0 px-1 font-mono text-xs text-muted-foreground">
        已勾选：{selectedCount} 项
      </p>
    </div>
  );
}
