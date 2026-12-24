"use client";

import { InvoiceCredit, type InvoiceCreditData } from "@matt-ui/motion";

interface ExternalBillingStatement {
  statementId: string;
  adjustmentId: string;
  vendor: string;
  customer: string;
  issuedAt: string;
  dueAt: string;
  items: { sku: string; title: string; count: number; unitPrice: number; vat: number }[];
}

const RAW_STATEMENT: ExternalBillingStatement = {
  statementId: "INV-2026-088",
  adjustmentId: "CN-2026-019",
  vendor: "星河数科（北京）有限公司",
  customer: "澄海港务运营集团",
  issuedAt: "2026-11-01",
  dueAt: "2026-11-30",
  items: [
    { sku: "ent-base", title: "企业版年度底座授权", count: 1, unitPrice: 36000, vat: 0.06 },
    { sku: "sla-addon", title: "7×24 专属保障包", count: 3, unitPrice: 2800, vat: 0.06 },
  ],
};

const adaptStatement = (raw: ExternalBillingStatement): InvoiceCreditData => ({
  seller: { name: raw.vendor, lines: ["北京市海淀区中关村软件园二期", "100193 · 中国"] },
  buyer: { name: raw.customer, lines: ["上海市虹口区东大名路 888 号", "200080 · 中国"] },
  invoiceNo: raw.statementId,
  creditNo: raw.adjustmentId,
  invoiceDate: raw.issuedAt,
  dueDate: raw.dueAt,
  period: "2026-10-01 至 2026-10-31",
  currency: "¥",
  lines: raw.items.map((item) => ({
    id: item.sku,
    name: item.title,
    qty: item.count,
    rate: item.unitPrice,
    tax: item.vat,
  })),
});

export default function InvoiceCreditAdapterDemo() {
  return (
    <div className="mx-auto w-full max-w-[760px]">
      <InvoiceCredit data={RAW_STATEMENT} adapter={adaptStatement} />
    </div>
  );
}
