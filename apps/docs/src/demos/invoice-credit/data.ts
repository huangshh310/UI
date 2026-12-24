import type { InvoiceCreditData } from "@matt-ui/motion";

export const INVOICE_CREDIT_SAMPLE_DATA: InvoiceCreditData = {
  seller: {
    name: "流明云算科技有限公司",
    lines: ["上海市浦东新区张江高科技园区 48 号", "201203", "中国"],
  },
  buyer: {
    name: "北风国际物流有限公司",
    lines: ["汉堡港仓储区 12 号", "20457 · 汉堡", "德国"],
  },
  invoiceNo: "INV-2041",
  creditNo: "CN-0117",
  invoiceDate: "2026-10-01",
  dueDate: "2026-10-31",
  period: "2026-09-01 至 2026-09-30",
  payOnlineHref: "#pay",
  currency: "USD",
  lines: [
    { id: "growth", name: "成长版订阅套餐", qty: 1, rate: 1250, tax: 0.2 },
    { id: "seats", name: "增购成员席位", qty: 12, rate: 40, tax: 0.2 },
    {
      id: "api",
      name: "API 调用量（每千次）",
      qty: 18420,
      rate: 0.42,
      tax: 0.2,
      group: "按量计费",
    },
  ],
};
