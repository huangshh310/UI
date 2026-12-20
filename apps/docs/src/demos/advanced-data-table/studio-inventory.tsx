"use client";

import {
  AdvancedDataTable,
  Badge,
  type AdvancedTableColumn,
  type AdvancedTableFacet,
} from "@matt-ui/ui";
import { useState } from "react";
import { ASSETS, type StudioAsset } from "./data";

const COLUMNS: AdvancedTableColumn<StudioAsset>[] = [
  { id: "name", header: "作品名称", accessor: (r) => r.name, sortable: true },
  { id: "craft", header: "媒介工艺", accessor: (r) => r.craft },
  { id: "edition", header: "版数", accessor: (r) => r.edition, align: "right" },
  { id: "studio", header: "所属工坊", accessor: (r) => r.studio },
  {
    id: "status",
    header: "当前状态",
    accessor: (r) => r.status,
    cell: (row) => (
      <Badge variant={row.status === "在展" ? "signal" : "outline"} size="sm">
        {row.status}
      </Badge>
    ),
  },
];

const FACETS: AdvancedTableFacet<StudioAsset>[] = [
  {
    id: "craft",
    label: "媒介",
    getValue: (r) => r.craft,
    options: [
      { value: "青釉", label: "青釉" },
      { value: "玻璃", label: "玻璃" },
      { value: "摄影", label: "摄影" },
    ],
  },
  {
    id: "status",
    label: "状态",
    getValue: (r) => r.status,
    options: [
      { value: "在展", label: "在展" },
      { value: "已藏", label: "已藏" },
      { value: "烧制中", label: "烧制中" },
    ],
  },
];

export default function AdvancedDataTableStudioInventoryDemo() {
  const [notice, setNotice] = useState("支持媒介/状态分面筛选、列显隐与批量归档");

  return (
    <div className="flex w-full flex-col gap-2">
      <AdvancedDataTable
        title="驻留作品档案网格"
        data={ASSETS}
        columns={COLUMNS}
        facets={FACETS}
        getRowId={(r) => r.id}
        defaultHiddenColumns={["studio"]}
        variant="elevated"
        striped
        onExportCsv={(_csv, rows) => setNotice(`已导出 ${rows.length} 条作品档案 CSV`)}
        batchActions={[
          {
            id: "archive",
            label: "移入档案库",
            onAction: (rows) => setNotice(`已将 ${rows.length} 件作品移入档案库`),
          },
        ]}
      />
      <p className="m-0 text-xs text-muted-foreground">{notice}</p>
    </div>
  );
}
