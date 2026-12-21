/**
 * DocumentExtractionReview 示例独立业务数据：Northwind 发票源文档节点与字段标注坐标。
 */
import type { DocumentExtractData } from "@matt-ui/motion";

const INVOICE_ITEMS = [
  { desc: "GPU hours, A100", qty: "120 h", rate: "2.40", amount: "288.00" },
  { desc: "Vector storage", qty: "400 GB", rate: "0.25", amount: "100.00" },
  { desc: "Support plan, October", qty: "1", rate: "1,250.00", amount: "1,250.00" },
  { desc: "Onboarding, one-time", qty: "1", rate: "600.00", amount: "600.00" },
] as const;

function InvoiceHeader() {
  return (
    <>
      <div className="absolute top-[28px] right-[28px] left-[28px] flex items-start justify-between">
        <div>
          <div className="flex items-center gap-1.5 text-[13px] font-semibold tracking-tight text-slate-900">
            <span className="inline-block h-3.5 w-3.5 rounded-[3px] bg-teal-600" />
            <span>Northwind Supply Co.</span>
          </div>
          <p className="mt-1 text-[8.5px] text-slate-500">
            88 Harbour Street, Bristol BS1 4QA, United Kingdom
          </p>
        </div>
        <span className="font-mono text-[10px] tracking-[0.18em] text-slate-500">INVOICE</span>
      </div>

      <div className="absolute top-[94px] right-[28px] left-[28px] flex items-start justify-between text-[9px] leading-[20px]">
        <div className="leading-[14px] text-slate-600">
          <p className="font-mono text-[7.5px] tracking-[0.12em] text-slate-400">BILL TO</p>
          <p className="mt-1 font-semibold text-slate-900">Acme Labs Inc.</p>
          <p>500 Market Street, San</p>
          <p>Francisco CA</p>
        </div>
        <div className="text-right font-mono text-[8.5px] text-slate-800">
          <p>
            <span className="mr-1.5 font-sans text-slate-400">Invoice no.</span>
            <span>INV-20481</span>
          </p>
          <p>
            <span className="mr-1.5 font-sans text-slate-400">Issued</span>
            <span>14 Oct 2026</span>
          </p>
          <p>
            <span className="mr-1.5 font-sans text-slate-400">Due</span>
            <span>13 Nov 2026 (Net 30)</span>
          </p>
        </div>
      </div>
    </>
  );
}

function InvoiceTableAndFooter() {
  return (
    <>
      <div className="absolute top-[190px] right-[28px] left-[28px] text-[8.5px]">
        <div className="grid grid-cols-[1fr_48px_52px_58px] border-b border-slate-200 pb-1.5 font-mono text-[7.5px] tracking-[0.08em] text-slate-400">
          <span>DESCRIPTION</span>
          <span className="text-right">QTY</span>
          <span className="text-right">RATE</span>
          <span className="text-right">AMOUNT</span>
        </div>
        {INVOICE_ITEMS.map((item) => (
          <div
            key={item.desc}
            className="grid grid-cols-[1fr_48px_52px_58px] border-b border-slate-100 py-2 text-slate-700"
          >
            <span>{item.desc}</span>
            <span className="text-right font-mono">{item.qty}</span>
            <span className="text-right font-mono">{item.rate}</span>
            <span className="text-right font-mono text-slate-900">{item.amount}</span>
          </div>
        ))}
      </div>

      <div className="absolute top-[342px] right-[28px] w-[195px] space-y-1 text-[9px] leading-[18px]">
        <div className="flex justify-between text-slate-500">
          <span>Subtotal</span>
          <span className="font-mono text-slate-800">2,238.00</span>
        </div>
        <div className="flex justify-between text-slate-500">
          <span>VAT 8%</span>
          <span className="font-mono text-slate-800">179.04</span>
        </div>
        <div className="flex justify-between border-t border-slate-200 pt-1.5 font-semibold text-slate-900">
          <span>Total due</span>
          <span className="font-mono">USD 2,417.04</span>
        </div>
      </div>

      <div className="absolute right-[28px] bottom-[34px] left-[28px] border-t border-slate-200 pt-2.5 text-[8px] leading-[16px] text-slate-500">
        <p>
          Pay to Northwind Supply Co. ·{" "}
          <span className="font-mono text-slate-700">IBAN GB29 NWBK 6016 1331 4471</span>
        </p>
        <p>BIC NWBKGB2L · Please quote your PO with payment. Thank you.</p>
      </div>
    </>
  );
}

function NorthwindInvoicePage() {
  return (
    <div className="relative h-[540px] w-[420px] bg-white font-sans text-slate-900">
      <InvoiceHeader />
      <InvoiceTableAndFooter />
    </div>
  );
}

export const NORTHWIND_INVOICE_EXTRACT_DATA: DocumentExtractData = {
  label: "发票 · 来自 BILLING@NORTHWIND.CO · 10 月 14 日",
  title: ["Northwind, $2,417.04", "11 月 13 日到期。"],
  page: {
    width: 420,
    height: 540,
    caption: "第 1 页 · 共 1 页",
    node: <NorthwindInvoicePage />,
  },
  fields: [
    {
      id: "bank",
      label: "收款账户",
      shortName: "收款账户",
      value: "GB29 NWBK … 4471",
      needsCheck: true,
      severity: "risk",
      alertTitle: "收款账户已变更",
      alertValue: "GB29 NWBK … 4471",
      reason:
        "最近三笔付款均汇至尾号 …9012。熟悉的供应商发票出现新收款账号是发票欺诈最常见的信号。",
      rect: { x: 38.5, y: 86.2, width: 45.5, height: 3.4 },
      choices: [
        {
          id: "hold",
          label: "挂起并致电 Northwind",
          outcome: "hold",
          holdLabel: "收款账户",
          emphasis: "primary",
        },
        {
          id: "confirm",
          label: "确认新账户无误",
          outcome: "confirm",
          resolvedValue: "GB29 NWBK … 4471",
          emphasis: "secondary",
        },
      ],
    },
    {
      id: "po",
      label: "采购单号",
      shortName: "采购单号",
      value: "PO-7731",
      needsCheck: true,
      severity: "warn",
      alertTitle: "采购单号来自邮件正文",
      alertValue: "PO-7731",
      reason: "发票正文中未填写采购单号，系统在附件来源邮件的正文中匹配到 PO-7731。",
      quote: {
        source: "邮件正文 · billing@northwind.co",
        text: "附上十月云资源账单，对应采购单 PO-7731，请在 30 天内安排对公付款。",
        highlight: "PO-7731",
      },
      choices: [
        {
          id: "use",
          label: "采用 PO-7731",
          outcome: "confirm",
          resolvedValue: "PO-7731",
          emphasis: "primary",
        },
        {
          id: "blank",
          label: "留空处理",
          outcome: "clear",
          resolvedValue: null,
          emphasis: "secondary",
        },
      ],
    },
    {
      id: "vendor",
      label: "供应商",
      value: "Northwind Supply Co.",
      rect: { x: 6.2, y: 4.8, width: 39.2, height: 4.0 },
    },
    {
      id: "invoiceNo",
      label: "发票编号",
      value: "INV-20481",
      rect: { x: 77.6, y: 17.3, width: 16.0, height: 3.6 },
    },
    {
      id: "issued",
      label: "开票日期",
      value: "2026-10-14",
      rect: { x: 75.2, y: 21.0, width: 18.4, height: 3.6 },
    },
    {
      id: "due",
      label: "到期日期",
      value: "2026-11-13",
      rect: { x: 64.5, y: 24.7, width: 29.1, height: 3.6 },
    },
    {
      id: "subtotal",
      label: "税前小计",
      value: "$2,238.00",
      rect: { x: 80.2, y: 63.3, width: 13.4, height: 3.5 },
    },
    {
      id: "vat",
      label: "增值税 8%",
      value: "$179.04",
      rect: { x: 82.4, y: 67.3, width: 11.2, height: 3.5 },
    },
    {
      id: "total",
      label: "应付总额",
      value: "$2,417.04",
      rect: { x: 72.5, y: 71.9, width: 21.1, height: 4.1 },
    },
  ],
};
