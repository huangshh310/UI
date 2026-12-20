"use client";

import { Badge, DataTable, type DataTableColumn } from "@matt-ui/ui";
import { PACKAGE_ROWS, type PackageRow } from "./data";

const COLS: DataTableColumn<PackageRow>[] = [
  { id: "pkg", header: "包名", accessor: (r) => r.pkg, sortable: true },
  { id: "version", header: "版本", accessor: (r) => r.version },
  { id: "gzip", header: "Gzip", accessor: (r) => r.gzip, align: "right" },
  {
    id: "status",
    header: "分发策略",
    accessor: (r) => r.status,
    cell: (r) => <Badge variant={r.status === "稳定" ? "success" : "secondary"}>{r.status}</Badge>,
  },
];

export default function DataTableCompactDemo() {
  return (
    <div className="w-full">
      <DataTable
        title="工作区包体积清单"
        columns={COLS}
        data={PACKAGE_ROWS}
        getRowId={(r) => r.id}
        searchable={false}
        pageSize={5}
      />
    </div>
  );
}
