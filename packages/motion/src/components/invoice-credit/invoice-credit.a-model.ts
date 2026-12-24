import type {
  InvoiceCreditData,
  InvoiceCreditLabels,
  InvoiceCreditLine,
} from "./invoice-credit.types.js";

export const DEFAULT_INVOICE_CREDIT_LABELS: InvoiceCreditLabels = {
  loading: "正在加载单据…",
  empty: "暂无发票与贷项数据",
  error: "单据加载失败",
  retry: "重试",
  regionLabel: "发票与贷项通知单",
  tabListLabel: "切换单据类型",
  tabInvoice: "发票",
  tabCredit: "贷项通知单",
  downloadPdfAction: "PDF",
  creditInvoiceAction: "开具贷项",
  duePrefix: "到期日",
  payOnlineAction: "在线支付",
  fromHeading: "开票方",
  toHeading: "收票方",
  termsHeading: "单据条款",
  invoiceNoLabel: "发票编号",
  creditNoLabel: "贷项编号",
  relatedInvoiceLabel: "关联发票",
  invoiceDateLabel: "开票日期",
  dueDateLabel: "到期日期",
  billingPeriodLabel: "账单周期",
  dateOfIssueLabel: "签发日期",
  colName: "项目名称",
  colQty: "数量",
  colRate: "单价",
  colTax: "税率",
  colPrice: "金额",
  subtotalLabel: "小计",
  taxLabel: "税额",
  totalLabel: "总计",
  creditNoteTitle: "贷项通知单",
  creditedSummary: (amount, date) => (date ? `已贷记 ${amount} · ${date}` : `已贷记 ${amount}`),
  issuedBadge: "已签发",
  linesToCreditHeading: "贷记明细",
  creditLineCheckboxLabel: (name) => `贷记 ${name}`,
  creditAmountInputLabel: (name) => `${name} 的贷记金额`,
  adjustmentTotalLabel: "调整总额",
  appliedToInvoiceLabel: "抵扣原发票",
  issueCreditAction: "签发贷项通知单",
  editCreditAction: "编辑贷项通知单",
};

const ISO_CURRENCY_PATTERN = /^[A-Z]{3}$/;

export const isIsoCurrencyCode = (currency?: string): boolean =>
  Boolean(currency && ISO_CURRENCY_PATTERN.test(currency.trim()));

export const formatInvoiceCurrency = (amount: number, currency = "$"): string => {
  const safe = Number.isFinite(amount) ? amount : 0;
  const trimmed = currency.trim() || "$";
  const negative = safe < 0;
  const abs = Math.abs(safe);

  if (isIsoCurrencyCode(trimmed)) {
    try {
      const formatted = new Intl.NumberFormat("en-US", {
        style: "currency",
        currency: trimmed,
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
      }).format(abs);
      return negative ? `−${formatted}` : formatted;
    } catch {
      // 非标准三字母币种时回退为前缀拼接
    }
  }

  const num = new Intl.NumberFormat("en-US", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(abs);
  return `${negative ? "−" : ""}${trimmed}${num}`;
};

export const formatQuantity = (qty: number): string =>
  new Intl.NumberFormat("en-US").format(Number.isFinite(qty) ? qty : 0);

export const formatTaxRate = (tax: number): string => {
  const pct = (Number.isFinite(tax) ? tax : 0) * 100;
  return `${Number.isInteger(pct) ? pct : pct.toFixed(1)}%`;
};

export const parseNumericRate = (rate: number | string): number | null => {
  if (typeof rate === "number" && Number.isFinite(rate)) return rate;
  return null;
};

export const roundCurrency = (val: number): number => Math.round(val * 100) / 100;

export const computeLineSubtotal = (line: InvoiceCreditLine): number => {
  const numericRate = parseNumericRate(line.rate);
  if (numericRate === null) return 0;
  return roundCurrency(line.qty * numericRate);
};

export const computeInvoiceTotals = (
  lines: readonly InvoiceCreditLine[],
): { subtotal: number; tax: number; total: number } => {
  let subtotal = 0;
  let tax = 0;
  for (const line of lines) {
    const lineSub = computeLineSubtotal(line);
    subtotal += lineSub;
    tax += lineSub * (Number.isFinite(line.tax) ? line.tax : 0);
  }
  const roundedSub = roundCurrency(subtotal);
  const roundedTax = roundCurrency(tax);
  return { subtotal: roundedSub, tax: roundedTax, total: roundCurrency(roundedSub + roundedTax) };
};

export const computeCreditTotals = (
  lines: readonly InvoiceCreditLine[],
  checkedMap: Record<string, boolean>,
  amountsMap: Record<string, number>,
): { subtotal: number; tax: number; total: number; creditsById: Record<string, number> } => {
  let subtotal = 0;
  let tax = 0;
  const creditsById: Record<string, number> = {};

  for (const line of lines) {
    const enabled = checkedMap[line.id] !== false;
    const maxAmount = Math.max(0, computeLineSubtotal(line));
    const raw = amountsMap[line.id] ?? maxAmount;
    const applied = enabled ? Math.min(Math.max(0, roundCurrency(raw)), maxAmount) : 0;
    creditsById[line.id] = applied;
    subtotal += applied;
    tax += applied * (Number.isFinite(line.tax) ? line.tax : 0);
  }
  const roundedSub = roundCurrency(subtotal);
  const roundedTax = roundCurrency(tax);
  return {
    subtotal: roundedSub,
    tax: roundedTax,
    total: roundCurrency(roundedSub + roundedTax),
    creditsById,
  };
};

export const clampCreditAmount = (rawText: string, maxAmount: number, fallback: number): number => {
  const cleaned = rawText.replaceAll(",", "").trim();
  const parsed = Number(cleaned);
  if (!Number.isFinite(parsed)) return fallback;
  return Math.min(Math.max(0, roundCurrency(parsed)), Math.max(0, roundCurrency(maxAmount)));
};

export const isSafeInvoiceHref = (href?: string): boolean => {
  if (!href) return false;
  const trimmed = href.trim();
  if (trimmed.startsWith("#")) return true;
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === "http:" || parsed.protocol === "https:";
  } catch {
    return false;
  }
};

export const normalizeInvoiceCreditData = (
  data: InvoiceCreditData | null | undefined,
): InvoiceCreditData | null => {
  if (!data || !data.seller || !data.buyer) return null;
  return {
    ...data,
    currency: data.currency ?? "$",
    lines: data.lines ?? [],
  };
};

export const isInvoiceCreditEmpty = (data: InvoiceCreditData | null): boolean =>
  !data || data.lines.length === 0;
