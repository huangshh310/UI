"use client";

/**
 * 示例：DataTable 的极简斑马纹风格、行点击交互、工具栏扩展与加载态切换。
 */
import { Button, DataTable, type DataTableColumn } from "@matt-ui/ui";
import { useState } from "react";
import { INVOICE_ROWS, type InvoiceRow } from "./data";

const COLUMNS: DataTableColumn<InvoiceRow>[] = [
  { id: "number", header: "账单号", accessor: (r) => r.number, sortable: true },
  { id: "plan", header: "订阅套餐", accessor: (r) => r.plan },
  { id: "paidAt", header: "结算日", accessor: (r) => r.paidAt, sortable: true },
  { id: "amount", header: "金额", accessor: (r) => r.amount, align: "right" },
];

export default function DataTableVariantsDemo() {
  const [loading, setLoading] = useState(false);
  const [active, setActive] = useState<string | null>(null);

  return (
    <div className="flex w-full flex-col gap-2">
      <DataTable
        title="账单明细（Minimal + Striped）"
        variant="minimal"
        density="compact"
        striped
        status={loading ? "loading" : undefined}
        data={INVOICE_ROWS}
        columns={COLUMNS}
        getRowId={(r) => r.id}
        onRowClick={(row) => setActive(`已查看 ${row.number}（${row.amount}）`)}
        toolbarActions={
          <Button variant="outline" size="sm" onClick={() => setLoading((v) => !v)}>
            {loading ? "恢复数据" : "预览加载态"}
          </Button>
        }
      />
      {active && <p className="m-0 px-1 font-mono text-xs text-muted-foreground">{active}</p>}
    </div>
  );
}
