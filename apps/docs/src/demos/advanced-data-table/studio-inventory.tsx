"use client";

import {
  AdvancedDataTable,
  Badge,
  type AdvancedTableColumn,
  type AdvancedTableFacet,
} from "@matt-ui/ui";
import { useState } from "react";

interface StudioAsset {
  id: string;
  name: string;
  craft: "青釉" | "玻璃" | "摄影";
  edition: string;
  status: "在展" | "已藏" | "烧制中";
  studio: string;
}

const ASSETS: StudioAsset[] = [
  {
    id: "a1",
    name: "雨后青灰茶则",
    craft: "青釉",
    edition: "1/12",
    status: "在展",
    studio: "景德镇三号窑",
  },
  {
    id: "a2",
    name: "海岸灰雾银盐冲印",
    craft: "摄影",
    edition: "3/10",
    status: "在展",
    studio: "暗房二室",
  },
  {
    id: "a3",
    name: "磨砂晨露闻香杯",
    craft: "玻璃",
    edition: "6/20",
    status: "已藏",
    studio: "吹制工坊",
  },
  {
    id: "a4",
    name: "草木灰冰裂花器",
    craft: "青釉",
    edition: "1/5",
    status: "烧制中",
    studio: "景德镇三号窑",
  },
  {
    id: "a5",
    name: "静谧庭院胶片版画",
    craft: "摄影",
    edition: "2/8",
    status: "已藏",
    studio: "暗房二室",
  },
];

const COLUMNS: AdvancedTableColumn<StudioAsset>[] = [
  { id: "name", header: "作品名称", accessor: (r) => r.name, sortable: true },
  { id: "craft", header: "媒介工艺", accessor: (r) => r.craft },
  { id: "edition", header: "版数", accessor: (r) => r.edition, align: "right" },
  { id: "studio", header: "所属工坊", accessor: (r) => r.studio, defaultHidden: true },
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
