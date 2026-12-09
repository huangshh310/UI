"use client";

import { Badge, DataTable, type DataTableColumn } from "@matt-ui/ui";

interface KilnBatch {
  id: string;
  code: string;
  glaze: string;
  temp: string;
  yieldRate: string;
  status: "已出窑" | "保温中" | "待入窑";
  recipe: string;
  lead: string;
  note: string;
}

const BATCHES: KilnBatch[] = [
  {
    id: "k1",
    code: "KILN-2611A",
    glaze: "草木灰青釉",
    temp: "1280°C",
    yieldRate: "94%",
    status: "已出窑",
    recipe: "高白泥 72% + 稻草灰 18% + 长石 10%",
    lead: "林澈",
    note: "冰裂纹分布均匀，釉层温润透亮，选入秋季驻留展。",
  },
  {
    id: "k2",
    code: "KILN-2611B",
    glaze: "霁蓝铜红窑变",
    temp: "1305°C",
    yieldRate: "88%",
    status: "保温中",
    recipe: "氧化钴 1.4% + 氧化铜 0.6% + 石灰釉基底",
    lead: "苏砚",
    note: "还原焰时间延长 15 分钟，预计明日早间降至 85°C 开窑。",
  },
  {
    id: "k3",
    code: "KILN-2611C",
    glaze: "松烟哑光黑釉",
    temp: "1240°C",
    yieldRate: "—",
    status: "待入窑",
    recipe: "黑铁泥 + 氧化锰 4.2% + 哑光石英砂",
    lead: "周屿",
    note: "已完成素烧与浸釉修足，等待三号电窑空出。",
  },
];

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
      data={BATCHES}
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
