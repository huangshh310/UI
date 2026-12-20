"use client";

import { Badge, DataTable, type DataTableColumn } from "@matt-ui/ui";
import { KILN_BATCHES, type KilnBatch } from "./data";

const COLUMNS: DataTableColumn<KilnBatch>[] = [
  { id: "code", header: "窑次编号", accessor: (r) => r.code, sortable: true },
  { id: "glaze", header: "釉面系列", accessor: (r) => r.glaze },
  { id: "temp", header: "最高窑温", accessor: (r) => r.temp, align: "right" },
  { id: "yieldRate", header: "成品率", accessor: (r) => r.yieldRate, align: "right" },
  {
    id: "status",
    header: "状态",
    accessor: (r) => r.status,
    cell: (row) => (
      <Badge variant={row.status === "已出窑" ? "signal" : "outline"} size="sm">
        {row.status}
      </Badge>
    ),
  },
];

export default function DataTableExpandableDemo() {
  return (
    <DataTable
      title="烧窑批次与配方档案"
      description="点击左侧箭头展开任意批次的釉料配方与工艺手记。"
      data={KILN_BATCHES}
      columns={COLUMNS}
      getRowId={(r) => r.id}
      searchable
      renderSubRow={(row) => (
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          <div>
            <p className="m-0 text-[11px] font-medium text-muted-foreground">釉料配方</p>
            <p className="mt-1 mb-0 text-xs text-foreground">{row.recipe}</p>
          </div>
          <div>
            <p className="m-0 text-[11px] font-medium text-muted-foreground">负责陶艺师</p>
            <p className="mt-1 mb-0 text-xs font-medium text-foreground">{row.lead}</p>
          </div>
          <div>
            <p className="m-0 text-[11px] font-medium text-muted-foreground">工艺手记</p>
            <p className="mt-1 mb-0 text-xs text-muted-foreground">{row.note}</p>
          </div>
        </div>
      )}
    />
  );
}
