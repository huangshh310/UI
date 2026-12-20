"use client";

import { Badge, Button, DataTable, type DataTableColumn } from "@matt-ui/ui";
import { useState } from "react";
import { INITIAL_PIECES, type Piece } from "./data";

type TableViewMode = "normal" | "empty" | "loading";

const buildColumns = (onToggle: (id: string) => void): DataTableColumn<Piece>[] => [
  { id: "name", header: "器物名称", accessor: (r) => r.name, sortable: true },
  { id: "edition", header: "版数", accessor: (r) => r.edition },
  {
    id: "price",
    header: "单价",
    accessor: (r) => r.price,
    sortable: true,
    align: "right",
    cell: (row) => <span className="font-mono tabular-nums">¥{row.price}</span>,
  },
  {
    id: "featured",
    header: "展陈状态",
    accessor: (r) => (r.featured ? "精选" : "常规"),
    cell: (row) => (
      <Button size="sm" variant="ghost" onClick={() => onToggle(row.id)} className="h-7 px-2">
        <Badge variant={row.featured ? "signal" : "outline"} size="sm">
          {row.featured ? "精选展陈" : "常规库存"}
        </Badge>
      </Button>
    ),
  },
];

const ModeSwitcher = ({
  mode,
  onChange,
}: {
  mode: TableViewMode;
  onChange: (next: TableViewMode) => void;
}) => (
  <div className="flex items-center gap-1.5">
    {(["normal", "empty", "loading"] as const).map((next) => (
      <Button
        key={next}
        size="sm"
        variant={mode === next ? "signal" : "outline"}
        onClick={() => onChange(next)}
      >
        {next === "normal" ? "正常" : next === "empty" ? "空态" : "骨架态"}
      </Button>
    ))}
  </div>
);

export default function DataTableInlineActionsDemo() {
  const [pieces, setPieces] = useState<Piece[]>(INITIAL_PIECES);
  const [mode, setMode] = useState<TableViewMode>("normal");

  const toggleFeatured = (id: string) =>
    setPieces((prev) =>
      prev.map((item) => (item.id === id ? { ...item, featured: !item.featured } : item)),
    );

  return (
    <DataTable
      title="展陈清单与状态切换"
      data={mode === "empty" ? [] : pieces}
      columns={buildColumns(toggleFeatured)}
      getRowId={(r) => r.id}
      status={mode === "loading" ? "loading" : undefined}
      labels={{ empty: "当前展柜暂无登记器物" }}
      toolbarActions={<ModeSwitcher mode={mode} onChange={setMode} />}
    />
  );
}
