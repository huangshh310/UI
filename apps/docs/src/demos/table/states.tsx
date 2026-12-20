"use client";

/**
 * 示例：Table 只负责语义与呈现，空 / 加载 / 错误态由使用者在 TableBody 内用 DataState 承载；
 * 需要排序、分页与内置状态时使用 DataTable。
 */
import { SegmentedControl } from "@matt-ui/motion";
import {
  DataState,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
  type DataStatus,
} from "@matt-ui/ui";
import { useState } from "react";
import { INVOICES } from "./data";

const STATUS_ITEMS: { value: DataStatus; label: string }[] = [
  { value: "loading", label: "加载中" },
  { value: "empty", label: "空数据" },
  { value: "error", label: "加载失败" },
  { value: "success", label: "成功" },
];

const isStatus = (value: string): value is DataStatus =>
  STATUS_ITEMS.some((item) => item.value === value);

export default function TableStatesDemo() {
  const [status, setStatus] = useState<DataStatus>("empty");
  return (
    <div className="grid w-full max-w-xl justify-items-center gap-3">
      <SegmentedControl
        ariaLabel="数据状态"
        value={status}
        onValueChange={(value) => {
          if (isStatus(value)) setStatus(value);
        }}
        items={STATUS_ITEMS}
      />
      <Table aria-label="发票列表" aria-busy={status === "loading" || undefined}>
        <TableHeader>
          <TableRow>
            <TableHead>发票号</TableHead>
            <TableHead>客户</TableHead>
            <TableHead className="text-right">金额</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {status === "success" ? (
            INVOICES.slice(0, 3).map((invoice) => (
              <TableRow key={invoice.id}>
                <TableCell className="font-mono text-xs">{invoice.id}</TableCell>
                <TableCell>{invoice.customer}</TableCell>
                <TableCell className="text-right tabular-nums">{invoice.amount}</TableCell>
              </TableRow>
            ))
          ) : (
            <TableRow>
              <TableCell colSpan={3}>
                <DataState
                  status={status}
                  error="开票服务暂时不可用"
                  onRetry={() => setStatus("success")}
                  labels={{ empty: "本季度还没有开票记录" }}
                />
              </TableCell>
            </TableRow>
          )}
        </TableBody>
      </Table>
    </div>
  );
}
