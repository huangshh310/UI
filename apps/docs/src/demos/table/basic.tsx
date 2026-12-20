"use client";

/**
 * 示例：发票列表——caption 说明、列头对齐与 footer 合计行。
 */
import {
  Table,
  TableBody,
  TableCaption,
  TableCell,
  TableFooter,
  TableHead,
  TableHeader,
  TableRow,
} from "@matt-ui/ui";
import { INVOICES } from "./data";

const formatAmount = (value: number) =>
  `¥${value.toLocaleString("zh-CN", { minimumFractionDigits: 2 })}`;

export default function TableBasicDemo() {
  const total = INVOICES.reduce((sum, invoice) => sum + invoice.amount, 0);
  return (
    <div className="w-full max-w-xl">
      <Table aria-label="发票列表">
        <TableCaption>2026 年第一季度开票记录，共 {INVOICES.length} 张。</TableCaption>
        <TableHeader>
          <TableRow>
            <TableHead>发票号</TableHead>
            <TableHead>客户</TableHead>
            <TableHead>开具日期</TableHead>
            <TableHead className="text-right">金额</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {INVOICES.map((invoice) => (
            <TableRow key={invoice.id}>
              <TableCell className="font-mono text-xs">{invoice.id}</TableCell>
              <TableCell>{invoice.customer}</TableCell>
              <TableCell className="text-muted-foreground">{invoice.issuedAt}</TableCell>
              <TableCell className="text-right font-medium tabular-nums">
                {formatAmount(invoice.amount)}
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
        <TableFooter>
          <TableRow>
            <TableCell colSpan={3}>合计</TableCell>
            <TableCell className="text-right tabular-nums">{formatAmount(total)}</TableCell>
          </TableRow>
        </TableFooter>
      </Table>
    </div>
  );
}
