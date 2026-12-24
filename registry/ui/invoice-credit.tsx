// 本文件由 scripts/generate-registry.mjs 从组件源码生成，请勿手工修改。
"use client";

import {
  DataState,
  resolveDataStatus,
  type DataSourceProps,
  type DataStateLabels,
  type DataStatusProps,
  useAdaptedData,
} from "@/components/ui/data-state";
import { cn } from "@/lib/utils";
import { ArrowDownToLine, Undo2 } from "lucide-react";
import { motion, useReducedMotion } from "motion/react";
import {
  Fragment,
  type ComponentProps,
  type KeyboardEvent as ReactKeyboardEvent,
  type ReactNode,
  type RefObject,
  useId,
  useRef,
  useState,
} from "react";

export const invoiceCreditRootClass = (variant: InvoiceCreditStyleVariant) =>
  cn(
    "@container relative box-border flex w-full max-w-[760px] min-w-0 flex-col text-[13px] leading-5 text-foreground antialiased",
    variant === "classic"
      ? "rounded-2xl bg-secondary/55 p-3.5 shadow-[0_0_0_0.5px_var(--ui-border)]"
      : "bg-transparent",
  );

export const invoiceCreditSheetClass = (variant: InvoiceCreditStyleVariant, active: boolean) =>
  cn(
    "col-start-1 row-start-1 box-border flex w-full min-w-0 flex-col rounded-[12px] bg-card px-5 py-6 text-foreground @[560px]:px-9 @[560px]:pt-8 @[560px]:pb-7",
    variant === "classic"
      ? "shadow-[0_0_0_0.5px_var(--ui-border),0_4px_16px_-4px_rgba(0,0,0,0.09)]"
      : "shadow-[0_0_0_0.5px_var(--ui-border),0_1px_1px_-1px_rgba(0,0,0,0.1),0_1px_2px_0_rgba(0,0,0,0.05)]",
    active ? "relative z-10" : "pointer-events-none z-0 select-none",
  );

export const invoiceCreditSectionHeadingClass = (variant: InvoiceCreditStyleVariant) =>
  cn(
    "m-0 text-muted-foreground",
    variant === "classic"
      ? "text-xs font-medium"
      : "text-[10px] leading-4 font-semibold tracking-[0.05em] uppercase",
  );

export const invoiceCreditActionBtnClass = (variant: InvoiceCreditStyleVariant) =>
  cn(
    "box-border inline-flex h-7 shrink-0 cursor-pointer appearance-none items-center justify-center gap-1.5 rounded-lg border-0 bg-card px-2.5 text-xs font-medium text-foreground transition-colors duration-(--ui-duration-fast) outline-none hover:bg-secondary/60 focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring motion-reduce:transition-none",
    variant === "classic"
      ? "shadow-[0_0_0_0.5px_var(--ui-border),0_1px_2px_rgba(0,0,0,0.06)]"
      : "shadow-[0_0_0_0.5px_var(--ui-border)]",
  );

export const invoiceCreditPrimaryBtnClass = (variant: InvoiceCreditStyleVariant) =>
  cn(
    "box-border inline-flex h-7.5 shrink-0 cursor-pointer appearance-none items-center justify-center gap-1.5 rounded-lg border-0 bg-primary px-3 text-xs font-medium text-primary-foreground transition-all duration-(--ui-duration-fast) outline-none hover:bg-primary/90 focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring disabled:cursor-not-allowed disabled:opacity-35 motion-reduce:transition-none",
    variant === "classic" &&
      "shadow-[0_1px_2px_rgba(0,0,0,0.18),inset_0_1px_0_rgba(255,255,255,0.16)]",
  );

export const invoiceCreditCheckboxClass = (checked: boolean, disabled: boolean) =>
  cn(
    "relative box-border inline-flex size-4 shrink-0 cursor-pointer appearance-none items-center justify-center rounded-[5px] border-0 p-0 transition-colors duration-(--ui-duration-fast) outline-none before:absolute before:-inset-2 before:content-[''] focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring motion-reduce:transition-none",
    checked
      ? "bg-signal text-white"
      : "bg-card text-transparent shadow-[inset_0_0_0_1px_var(--ui-border)] hover:shadow-[inset_0_0_0_1px_var(--ui-muted-foreground)]",
    disabled && "cursor-not-allowed opacity-55",
  );

export const invoiceCreditAmountInputClass = (variant: InvoiceCreditStyleVariant) =>
  cn(
    "box-border h-7 w-[104px] rounded-md border-0 px-2 text-right font-mono text-xs text-foreground tabular-nums transition-colors duration-(--ui-duration-fast) outline-none focus-visible:bg-card focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-1 focus-visible:outline-ring disabled:cursor-not-allowed disabled:opacity-50 @[560px]:w-[120px]",
    variant === "classic"
      ? "bg-card shadow-[0_0_0_0.5px_var(--ui-border),inset_0_1px_1px_rgba(0,0,0,0.03)]"
      : "bg-secondary/50 shadow-[0_0_0_0.5px_var(--ui-border)]",
  );
export type InvoiceCreditStyleVariant = "clean" | "classic";
export type InvoiceCreditDocTab = "invoice" | "credit";

export interface InvoiceCreditParty {
  name: string;
  lines: readonly string[];
}

export interface InvoiceCreditLine {
  id: string;
  name: string;
  qty: number;
  rate: number | string;
  tax: number;
  group?: string;
}

export interface InvoiceCreditData {
  seller: InvoiceCreditParty;
  buyer: InvoiceCreditParty;
  invoiceNo: string;
  creditNo: string;
  invoiceDate?: string;
  dueDate?: string;
  period?: string;
  payOnlineHref?: string;
  currency?: string;
  lines: readonly InvoiceCreditLine[];
}

export interface InvoiceCreditLabels extends DataStateLabels {
  regionLabel: string;
  tabListLabel: string;
  tabInvoice: string;
  tabCredit: string;
  downloadPdfAction: string;
  creditInvoiceAction: string;
  duePrefix: string;
  payOnlineAction: string;
  fromHeading: string;
  toHeading: string;
  termsHeading: string;
  invoiceNoLabel: string;
  creditNoLabel: string;
  relatedInvoiceLabel: string;
  invoiceDateLabel: string;
  dueDateLabel: string;
  billingPeriodLabel: string;
  dateOfIssueLabel: string;
  colName: string;
  colQty: string;
  colRate: string;
  colTax: string;
  colPrice: string;
  subtotalLabel: string;
  taxLabel: string;
  totalLabel: string;
  creditNoteTitle: string;
  creditedSummary: (amount: string, date?: string) => string;
  issuedBadge: string;
  linesToCreditHeading: string;
  creditLineCheckboxLabel: (name: string) => string;
  creditAmountInputLabel: (name: string) => string;
  adjustmentTotalLabel: string;
  appliedToInvoiceLabel: string;
  issueCreditAction: string;
  editCreditAction: string;
}

export interface InvoiceCreditBaseProps
  extends Omit<ComponentProps<"section">, "title">, DataStatusProps {
  variant?: InvoiceCreditStyleVariant;
  defaultTab?: InvoiceCreditDocTab;
  activeTab?: InvoiceCreditDocTab;
  labels?: Partial<InvoiceCreditLabels>;
  onTabChange?: (tab: InvoiceCreditDocTab) => void;
  onDownloadPdf?: (doc: InvoiceCreditDocTab) => void;
  onIssue?: (credits: Record<string, number>, total: number) => void;
}

export type InvoiceCreditProps<TSource = InvoiceCreditData> = InvoiceCreditBaseProps &
  DataSourceProps<InvoiceCreditData, TSource>;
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

const isIsoCurrencyCode = (currency?: string): boolean =>
  Boolean(currency && ISO_CURRENCY_PATTERN.test(currency.trim()));

const formatInvoiceCurrency = (amount: number, currency = "$"): string => {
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

const formatQuantity = (qty: number): string =>
  new Intl.NumberFormat("en-US").format(Number.isFinite(qty) ? qty : 0);

const formatTaxRate = (tax: number): string => {
  const pct = (Number.isFinite(tax) ? tax : 0) * 100;
  return `${Number.isInteger(pct) ? pct : pct.toFixed(1)}%`;
};

const parseNumericRate = (rate: number | string): number | null => {
  if (typeof rate === "number" && Number.isFinite(rate)) return rate;
  return null;
};

const roundCurrency = (val: number): number => Math.round(val * 100) / 100;

const computeLineSubtotal = (line: InvoiceCreditLine): number => {
  const numericRate = parseNumericRate(line.rate);
  if (numericRate === null) return 0;
  return roundCurrency(line.qty * numericRate);
};

const computeInvoiceTotals = (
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

const computeCreditTotals = (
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

const clampCreditAmount = (rawText: string, maxAmount: number, fallback: number): number => {
  const cleaned = rawText.replaceAll(",", "").trim();
  const parsed = Number(cleaned);
  if (!Number.isFinite(parsed)) return fallback;
  return Math.min(Math.max(0, roundCurrency(parsed)), Math.max(0, roundCurrency(maxAmount)));
};

const isSafeInvoiceHref = (href?: string): boolean => {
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

const normalizeInvoiceCreditData = (
  data: InvoiceCreditData | null | undefined,
): InvoiceCreditData | null => {
  if (!data || !data.seller || !data.buyer) return null;
  return {
    ...data,
    currency: data.currency ?? "$",
    lines: data.lines ?? [],
  };
};

const isInvoiceCreditEmpty = (data: InvoiceCreditData | null): boolean =>
  !data || data.lines.length === 0;
const BrandRingMark = () => (
  <span
    aria-hidden="true"
    className="inline-block size-5 shrink-0 rounded-full"
    style={{
      background:
        "conic-gradient(from 210deg, var(--ui-signal), color-mix(in srgb, var(--ui-signal) 35%, white), var(--ui-signal))",
      WebkitMaskImage: "radial-gradient(circle, transparent 42%, black 44%)",
      maskImage: "radial-gradient(circle, transparent 42%, black 44%)",
    }}
  />
);

interface InvoiceCreditTopBarProps {
  activeTab: InvoiceCreditDocTab;
  variant: InvoiceCreditStyleVariant;
  labels: InvoiceCreditLabels;
  invoiceTabRef: RefObject<HTMLButtonElement | null>;
  creditTabRef: RefObject<HTMLButtonElement | null>;
  onSelectTab: (tab: InvoiceCreditDocTab) => void;
  onDownloadPdf: () => void;
  onJumpToCredit: () => void;
}

const handleTabKeyDown = (
  event: ReactKeyboardEvent<HTMLButtonElement>,
  current: InvoiceCreditDocTab,
  onSelectTab: (tab: InvoiceCreditDocTab) => void,
  invoiceTabRef: RefObject<HTMLButtonElement | null>,
  creditTabRef: RefObject<HTMLButtonElement | null>,
) => {
  const key = event.key;
  if (!["ArrowLeft", "ArrowRight", "Home", "End"].includes(key)) return;
  event.preventDefault();
  const next: InvoiceCreditDocTab =
    key === "Home"
      ? "invoice"
      : key === "End"
        ? "credit"
        : current === "invoice"
          ? "credit"
          : "invoice";
  onSelectTab(next);
  (next === "invoice" ? invoiceTabRef : creditTabRef).current?.focus();
};

const DocSegmentTabButton = ({
  tab,
  label,
  active,
  pillId,
  reduced,
  buttonRef,
  onClick,
  onKeyDown,
}: {
  tab: InvoiceCreditDocTab;
  label: string;
  active: boolean;
  pillId: string;
  reduced: boolean | null;
  buttonRef: RefObject<HTMLButtonElement | null>;
  onClick: () => void;
  onKeyDown: (event: ReactKeyboardEvent<HTMLButtonElement>) => void;
}) => (
  <button
    ref={buttonRef}
    type="button"
    role="tab"
    id={`${pillId}-tab-${tab}`}
    aria-selected={active}
    aria-controls={`${pillId}-panel-${tab}`}
    tabIndex={active ? 0 : -1}
    onClick={onClick}
    onKeyDown={onKeyDown}
    className={cn(
      "relative box-border inline-flex h-6.5 cursor-pointer appearance-none items-center justify-center rounded-[6px] border-0 bg-transparent px-3 text-xs font-medium whitespace-nowrap transition-colors duration-(--ui-duration-fast) outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-1 focus-visible:outline-ring",
      active ? "text-foreground" : "text-muted-foreground hover:text-foreground",
    )}
  >
    {active && (
      <motion.span
        layoutId={`invoice-credit-seg-${pillId}`}
        transition={reduced ? { duration: 0 } : { duration: 0.38, ease: [0.22, 1, 0.36, 1] }}
        aria-hidden="true"
        className="absolute inset-0 rounded-[6px] bg-card shadow-[0_0_0_0.5px_var(--ui-border),0_1px_2px_rgba(0,0,0,0.06)]"
      />
    )}
    <span className="relative z-1">{label}</span>
  </button>
);

const DocSegmentControl = (
  props: Pick<
    InvoiceCreditTopBarProps,
    "activeTab" | "labels" | "invoiceTabRef" | "creditTabRef" | "onSelectTab"
  >,
) => {
  const pillId = useId();
  const reduced = useReducedMotion();
  const tabs: readonly {
    tab: InvoiceCreditDocTab;
    label: string;
    ref: RefObject<HTMLButtonElement | null>;
  }[] = [
    { tab: "invoice", label: props.labels.tabInvoice, ref: props.invoiceTabRef },
    { tab: "credit", label: props.labels.tabCredit, ref: props.creditTabRef },
  ];

  return (
    <div
      role="tablist"
      aria-label={props.labels.tabListLabel}
      className="grid grid-cols-2 items-center gap-0.5 rounded-lg bg-secondary/75 p-0.5"
    >
      {tabs.map(({ tab, label, ref }) => (
        <DocSegmentTabButton
          key={tab}
          tab={tab}
          label={label}
          active={props.activeTab === tab}
          pillId={pillId}
          reduced={reduced}
          buttonRef={ref}
          onClick={() => props.onSelectTab(tab)}
          onKeyDown={(ev) =>
            handleTabKeyDown(ev, tab, props.onSelectTab, props.invoiceTabRef, props.creditTabRef)
          }
        />
      ))}
    </div>
  );
};

const InvoiceCreditTopBar = (props: InvoiceCreditTopBarProps) => (
  <div
    data-slot="invoice-credit-bar"
    className="mb-3 flex flex-wrap items-center justify-between gap-2"
  >
    <DocSegmentControl
      activeTab={props.activeTab}
      labels={props.labels}
      invoiceTabRef={props.invoiceTabRef}
      creditTabRef={props.creditTabRef}
      onSelectTab={props.onSelectTab}
    />
    <div className="flex shrink-0 items-center gap-2">
      <button
        type="button"
        onClick={props.onDownloadPdf}
        className={cn(invoiceCreditActionBtnClass(props.variant), "hidden @[560px]:inline-flex")}
      >
        <ArrowDownToLine className="size-3.5 text-muted-foreground" aria-hidden="true" />
        <span>{props.labels.downloadPdfAction}</span>
      </button>
      {props.activeTab === "invoice" && (
        <button
          type="button"
          onClick={props.onJumpToCredit}
          className={invoiceCreditActionBtnClass(props.variant)}
        >
          <Undo2 className="size-3.5 text-muted-foreground" aria-hidden="true" />
          <span>{props.labels.creditInvoiceAction}</span>
        </button>
      )}
    </div>
  </div>
);
const InvoiceHeaderBand = ({
  data,
  total,
  labels,
}: {
  data: InvoiceCreditData;
  total: number;
  labels: InvoiceCreditLabels;
}) => {
  const safePayHref = isSafeInvoiceHref(data.payOnlineHref) ? data.payOnlineHref : undefined;
  return (
    <div className="flex flex-wrap items-start justify-between gap-4">
      <div className="flex flex-col gap-1">
        <p className="m-0 font-mono text-2xl leading-8 font-medium tracking-[-0.02em] text-foreground tabular-nums">
          {formatInvoiceCurrency(total, data.currency)}
        </p>
        <div className="flex flex-wrap items-center gap-2 text-xs">
          {data.dueDate && (
            <span className="text-muted-foreground tabular-nums">
              {labels.duePrefix} {data.dueDate}
            </span>
          )}
          {safePayHref && (
            <a
              href={safePayHref}
              className="font-medium text-info no-underline outline-none hover:underline focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring"
            >
              {labels.payOnlineAction}
            </a>
          )}
        </div>
      </div>
      <div className="flex items-center gap-2">
        <BrandRingMark />
        <span className="text-xs font-medium text-muted-foreground">{data.seller.name}</span>
      </div>
    </div>
  );
};

const InvoicePartiesBlock = ({
  data,
  variant,
  labels,
}: {
  data: InvoiceCreditData;
  variant: InvoiceCreditStyleVariant;
  labels: InvoiceCreditLabels;
}) => (
  <div className="mt-7 grid grid-cols-1 gap-5 @[560px]:grid-cols-2 @[560px]:gap-6">
    {(
      [
        [labels.fromHeading, data.seller],
        [labels.toHeading, data.buyer],
      ] as const
    ).map(([heading, party]) => (
      <div key={heading} className="flex flex-col gap-1">
        <h3 className={invoiceCreditSectionHeadingClass(variant)}>{heading}</h3>
        <p className="m-0 mt-1 text-[13px] font-medium text-foreground">{party.name}</p>
        {party.lines.map((line, i) => (
          <p key={`${heading}-${i}`} className="m-0 text-xs leading-relaxed text-muted-foreground">
            {line}
          </p>
        ))}
      </div>
    ))}
  </div>
);

const InvoiceTermsBlock = ({
  data,
  variant,
  labels,
  onJumpToCredit,
}: {
  data: InvoiceCreditData;
  variant: InvoiceCreditStyleVariant;
  labels: InvoiceCreditLabels;
  onJumpToCredit: () => void;
}) => {
  const rows: readonly { label: string; value?: string; action?: boolean }[] = [
    { label: labels.invoiceNoLabel, value: data.invoiceNo, action: true },
    { label: labels.invoiceDateLabel, value: data.invoiceDate },
    { label: labels.dueDateLabel, value: data.dueDate },
    { label: labels.billingPeriodLabel, value: data.period },
  ].filter((item) => Boolean(item.value));

  return (
    <div className="mt-7 flex flex-col gap-2">
      <h3 className={invoiceCreditSectionHeadingClass(variant)}>{labels.termsHeading}</h3>
      <dl className="m-0 grid grid-cols-[112px_minmax(0,1fr)] gap-y-1.5 text-xs @[560px]:grid-cols-[140px_minmax(0,1fr)]">
        {rows.map((row) => (
          <Fragment key={row.label}>
            <dt className="text-muted-foreground">{row.label}</dt>
            <dd className="m-0 font-mono text-foreground tabular-nums">
              {row.action ? (
                <button
                  type="button"
                  onClick={onJumpToCredit}
                  className="cursor-pointer appearance-none border-0 bg-transparent p-0 font-mono text-xs font-medium text-info outline-none hover:underline focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring"
                >
                  {row.value}
                </button>
              ) : (
                row.value
              )}
            </dd>
          </Fragment>
        ))}
      </dl>
    </div>
  );
};

const InvoiceLineRow = ({
  line,
  currency,
  variant,
  indented,
}: {
  line: InvoiceCreditLine;
  currency?: string;
  variant: InvoiceCreditStyleVariant;
  indented: boolean;
}) => {
  const rate = parseNumericRate(line.rate);
  return (
    <tr className={cn(variant === "classic" && "border-b border-border/50 last:border-b-0")}>
      <td className={cn("py-2.5 pr-3 text-[13px] font-medium text-foreground", indented && "pl-4")}>
        {line.name}
      </td>
      <td className="px-2 py-2.5 text-right font-mono text-xs text-muted-foreground tabular-nums">
        {formatQuantity(line.qty)}
      </td>
      <td className="hidden px-2 py-2.5 text-right font-mono text-xs text-muted-foreground tabular-nums @[560px]:table-cell">
        {rate !== null ? formatInvoiceCurrency(rate, currency) : "—"}
      </td>
      <td className="hidden px-2 py-2.5 text-right font-mono text-xs text-muted-foreground tabular-nums @[560px]:table-cell">
        {formatTaxRate(line.tax)}
      </td>
      <td className="py-2.5 pl-3 text-right font-mono text-[13px] font-medium text-foreground tabular-nums">
        {formatInvoiceCurrency(computeLineSubtotal(line), currency)}
      </td>
    </tr>
  );
};

const InvoiceLinesThead = ({
  variant,
  labels,
}: {
  variant: InvoiceCreditStyleVariant;
  labels: InvoiceCreditLabels;
}) => {
  const th = cn(
    "pb-2 font-medium text-muted-foreground",
    variant === "classic"
      ? "text-xs"
      : "text-[10px] leading-4 font-semibold tracking-[0.05em] uppercase",
  );
  const cols = [
    [labels.colName, "pr-3 text-left"],
    [labels.colQty, "px-2 text-right"],
    [labels.colRate, "hidden px-2 text-right @[560px]:table-cell"],
    [labels.colTax, "hidden px-2 text-right @[560px]:table-cell"],
    [labels.colPrice, "pl-3 text-right"],
  ] as const;
  return (
    <thead>
      <tr className="shadow-[inset_0_-0.5px_0_var(--ui-border)]">
        {cols.map(([label, cls]) => (
          <th key={label} scope="col" className={cn(th, cls)}>
            {label}
          </th>
        ))}
      </tr>
    </thead>
  );
};

const InvoiceLinesTable = ({
  lines,
  currency,
  variant,
  labels,
}: {
  lines: readonly InvoiceCreditLine[];
  currency?: string;
  variant: InvoiceCreditStyleVariant;
  labels: InvoiceCreditLabels;
}) => {
  const seenGroups = new Set<string>();
  return (
    <div className="mt-7 w-full overflow-x-auto">
      <table className="w-full border-collapse text-left">
        <InvoiceLinesThead variant={variant} labels={labels} />
        <tbody>
          {lines.map((line) => {
            const showGroup = Boolean(line.group && !seenGroups.has(line.group));
            if (line.group) seenGroups.add(line.group);
            return (
              <Fragment key={line.id}>
                {showGroup && (
                  <tr>
                    <td colSpan={5} className="pt-3.5 pb-1 text-xs font-medium text-foreground">
                      {line.group}
                    </td>
                  </tr>
                )}
                <InvoiceLineRow
                  line={line}
                  currency={currency}
                  variant={variant}
                  indented={Boolean(line.group)}
                />
              </Fragment>
            );
          })}
        </tbody>
      </table>
    </div>
  );
};

const InvoiceTotalsBox = ({
  totals,
  currency,
  labels,
}: {
  totals: { subtotal: number; tax: number; total: number };
  currency?: string;
  labels: InvoiceCreditLabels;
}) => (
  <div className="mt-5 ml-auto flex w-full max-w-[280px] flex-col gap-1.5 text-xs">
    {[
      { label: labels.subtotalLabel, value: totals.subtotal },
      { label: labels.taxLabel, value: totals.tax },
    ].map((row) => (
      <div key={row.label} className="flex items-center justify-between gap-4">
        <span className="text-muted-foreground">{row.label}</span>
        <span className="font-mono text-foreground tabular-nums">
          {formatInvoiceCurrency(row.value, currency)}
        </span>
      </div>
    ))}
    <div className="mt-1 flex items-center justify-between gap-4 pt-2.5 text-[13px] font-semibold text-foreground shadow-[inset_0_0.5px_0_var(--ui-border)]">
      <span>{labels.totalLabel}</span>
      <span className="font-mono tabular-nums">
        {formatInvoiceCurrency(totals.total, currency)}
      </span>
    </div>
  </div>
);

interface InvoiceSheetContentProps {
  data: InvoiceCreditData;
  totals: { subtotal: number; tax: number; total: number };
  variant: InvoiceCreditStyleVariant;
  labels: InvoiceCreditLabels;
  onJumpToCredit: () => void;
}

const InvoiceSheetContent = (p: InvoiceSheetContentProps) => (
  <>
    <InvoiceHeaderBand data={p.data} total={p.totals.total} labels={p.labels} />
    <InvoicePartiesBlock data={p.data} variant={p.variant} labels={p.labels} />
    <InvoiceTermsBlock
      data={p.data}
      variant={p.variant}
      labels={p.labels}
      onJumpToCredit={p.onJumpToCredit}
    />
    <InvoiceLinesTable
      lines={p.data.lines}
      currency={p.data.currency}
      variant={p.variant}
      labels={p.labels}
    />
    <InvoiceTotalsBox totals={p.totals} currency={p.data.currency} labels={p.labels} />
  </>
);
const AnimatedCheckMark = ({ checked }: { checked: boolean }) => {
  const reduced = useReducedMotion();
  return (
    <svg width="10" height="10" viewBox="0 0 12 12" fill="none" aria-hidden="true">
      <motion.path
        d="M2.2 6.3 4.8 8.9 9.8 3.4"
        stroke="currentColor"
        strokeWidth={1.8}
        strokeLinecap="round"
        strokeLinejoin="round"
        initial={false}
        animate={{ pathLength: checked ? 1 : 0, opacity: checked ? 1 : 0 }}
        transition={{ duration: reduced ? 0 : 0.24, ease: "easeOut" }}
      />
    </svg>
  );
};

const CreditLineCheckbox = ({
  checked,
  disabled,
  label,
  onToggle,
}: {
  checked: boolean;
  disabled: boolean;
  label: string;
  onToggle: () => void;
}) => (
  <label className="relative inline-flex size-4 shrink-0 items-center justify-center">
    <input
      type="checkbox"
      aria-label={label}
      checked={checked}
      disabled={disabled}
      onChange={onToggle}
      className="peer sr-only"
    />
    <span
      className={cn(
        invoiceCreditCheckboxClass(checked, disabled),
        "peer-focus-visible:outline-2 peer-focus-visible:outline-solid peer-focus-visible:outline-offset-2 peer-focus-visible:outline-ring",
      )}
    >
      <AnimatedCheckMark checked={checked} />
    </span>
  </label>
);

const CreditLineAmountInput = ({
  line,
  maxAmount,
  value,
  disabled,
  variant,
  labels,
  onCommit,
}: {
  line: InvoiceCreditLine;
  maxAmount: number;
  value: number;
  disabled: boolean;
  variant: InvoiceCreditStyleVariant;
  labels: InvoiceCreditLabels;
  onCommit: (next: number) => void;
}) => {
  const formatted = value.toFixed(2);
  const [editingText, setEditingText] = useState<string | null>(null);

  const commitDraft = (raw: string) => {
    onCommit(clampCreditAmount(raw, maxAmount, value));
    setEditingText(null);
  };

  const handleKeyDown = (event: ReactKeyboardEvent<HTMLInputElement>) => {
    if (event.key === "Enter") {
      event.preventDefault();
      commitDraft(editingText ?? formatted);
    } else if (event.key === "Escape") {
      event.preventDefault();
      setEditingText(null);
    }
  };

  return (
    <input
      type="text"
      inputMode="decimal"
      aria-label={labels.creditAmountInputLabel(line.name)}
      disabled={disabled}
      value={editingText ?? formatted}
      onFocus={() => setEditingText(formatted)}
      onChange={(event) => setEditingText(event.target.value)}
      onBlur={() => {
        if (editingText !== null) commitDraft(editingText);
      }}
      onKeyDown={handleKeyDown}
      className={invoiceCreditAmountInputClass(variant)}
    />
  );
};

interface CreditLineItemRowProps {
  line: InvoiceCreditLine;
  currency?: string;
  checked: boolean;
  amount: number;
  issued: boolean;
  variant: InvoiceCreditStyleVariant;
  labels: InvoiceCreditLabels;
  onToggleChecked: () => void;
  onCommitAmount: (next: number) => void;
}

const CreditLineItemRow = (props: CreditLineItemRowProps) => {
  const maxAmount = Math.max(0, computeLineSubtotal(props.line));
  return (
    <div className="grid min-h-12 grid-cols-[16px_minmax(0,1fr)_auto] items-center gap-3 py-2 @[560px]:grid-cols-[16px_minmax(0,1fr)_auto_auto]">
      <CreditLineCheckbox
        checked={props.checked}
        disabled={props.issued}
        label={props.labels.creditLineCheckboxLabel(props.line.name)}
        onToggle={props.onToggleChecked}
      />
      <span
        className={cn(
          "truncate text-[13px] font-medium text-foreground transition-opacity duration-(--ui-duration-fast)",
          !props.checked && "opacity-45",
        )}
      >
        {props.line.name}
      </span>
      <span
        className={cn(
          "hidden font-mono text-xs text-muted-foreground tabular-nums transition-opacity duration-(--ui-duration-fast) @[560px]:inline",
          !props.checked && "opacity-45",
        )}
      >
        {formatInvoiceCurrency(maxAmount, props.currency)}
      </span>
      <CreditLineAmountInput
        line={props.line}
        maxAmount={maxAmount}
        value={props.amount}
        disabled={props.issued || !props.checked}
        variant={props.variant}
        labels={props.labels}
        onCommit={props.onCommitAmount}
      />
    </div>
  );
};
const CreditHeaderBand = ({
  data,
  creditTotal,
  issued,
  labels,
}: {
  data: InvoiceCreditData;
  creditTotal: number;
  issued: boolean;
  labels: InvoiceCreditLabels;
}) => (
  <div className="flex flex-wrap items-start justify-between gap-4">
    <div className="flex flex-col gap-1">
      <p className="m-0 text-2xl leading-8 font-medium tracking-[-0.02em] text-foreground">
        {labels.creditNoteTitle}
      </p>
      <div className="flex flex-wrap items-center gap-2 text-xs">
        <span className="text-muted-foreground tabular-nums">
          {labels.creditedSummary(
            formatInvoiceCurrency(creditTotal, data.currency),
            data.invoiceDate,
          )}
        </span>
        {issued && (
          <span className="inline-flex items-center rounded-[5px] bg-success/12 px-1.5 py-0.5 text-[11px] leading-4 font-medium text-success">
            {labels.issuedBadge}
          </span>
        )}
      </div>
    </div>
    <div className="flex items-center gap-2">
      <BrandRingMark />
      <span className="text-xs font-medium text-muted-foreground">{data.seller.name}</span>
    </div>
  </div>
);

const CreditTermsBlock = ({
  data,
  variant,
  labels,
  onJumpToInvoice,
}: {
  data: InvoiceCreditData;
  variant: InvoiceCreditStyleVariant;
  labels: InvoiceCreditLabels;
  onJumpToInvoice: () => void;
}) => {
  const rows: readonly { label: string; value?: string; action?: boolean }[] = [
    { label: labels.creditNoLabel, value: data.creditNo },
    { label: labels.relatedInvoiceLabel, value: data.invoiceNo, action: true },
    { label: labels.billingPeriodLabel, value: data.period },
    { label: labels.dateOfIssueLabel, value: data.invoiceDate },
  ].filter((item) => Boolean(item.value));

  return (
    <div className="mt-7 flex flex-col gap-2">
      <h3 className={invoiceCreditSectionHeadingClass(variant)}>{labels.termsHeading}</h3>
      <dl className="m-0 grid grid-cols-[112px_minmax(0,1fr)] gap-y-1.5 text-xs @[560px]:grid-cols-[140px_minmax(0,1fr)]">
        {rows.map((row) => (
          <Fragment key={row.label}>
            <dt className="text-muted-foreground">{row.label}</dt>
            <dd className="m-0 font-mono text-foreground tabular-nums">
              {row.action ? (
                <button
                  type="button"
                  onClick={onJumpToInvoice}
                  className="cursor-pointer appearance-none border-0 bg-transparent p-0 font-mono text-xs font-medium text-info outline-none hover:underline focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring"
                >
                  {row.value}
                </button>
              ) : (
                row.value
              )}
            </dd>
          </Fragment>
        ))}
      </dl>
    </div>
  );
};

const CreditTotalsActions = ({
  issued,
  disabled,
  variant,
  labels,
  actionButtonRef,
  onIssue,
  onEdit,
}: {
  issued: boolean;
  disabled: boolean;
  variant: InvoiceCreditStyleVariant;
  labels: InvoiceCreditLabels;
  actionButtonRef: RefObject<HTMLButtonElement | null>;
  onIssue: () => void;
  onEdit: () => void;
}) => (
  <div className="mt-3 flex justify-end">
    {issued ? (
      <button
        ref={actionButtonRef}
        type="button"
        onClick={onEdit}
        className={invoiceCreditActionBtnClass(variant)}
      >
        {labels.editCreditAction}
      </button>
    ) : (
      <button
        ref={actionButtonRef}
        type="button"
        disabled={disabled}
        onClick={onIssue}
        className={invoiceCreditPrimaryBtnClass(variant)}
      >
        {labels.issueCreditAction}
      </button>
    )}
  </div>
);

interface CreditTotalsFooterProps {
  creditTotals: { subtotal: number; tax: number; total: number };
  currency?: string;
  issued: boolean;
  variant: InvoiceCreditStyleVariant;
  labels: InvoiceCreditLabels;
  actionButtonRef: RefObject<HTMLButtonElement | null>;
  onIssue: () => void;
  onEdit: () => void;
}

const CreditTotalsFooter = (p: CreditTotalsFooterProps) => {
  const formattedAdjustment =
    p.creditTotals.total > 0
      ? formatInvoiceCurrency(-p.creditTotals.total, p.currency)
      : `−${formatInvoiceCurrency(0, p.currency)}`;
  const isoSuffix = isIsoCurrencyCode(p.currency) ? ` ${p.currency!.trim()}` : "";

  return (
    <div className="mt-5 ml-auto flex w-full max-w-[280px] flex-col gap-1.5 text-xs">
      <div className="flex items-center justify-between gap-4">
        <span className="text-muted-foreground">{p.labels.subtotalLabel}</span>
        <span className="font-mono text-foreground tabular-nums">
          {formatInvoiceCurrency(p.creditTotals.subtotal, p.currency)}
        </span>
      </div>
      <div className="flex items-center justify-between gap-4">
        <span className="text-muted-foreground">{p.labels.taxLabel}</span>
        <span className="font-mono text-foreground tabular-nums">
          {formatInvoiceCurrency(p.creditTotals.tax, p.currency)}
        </span>
      </div>
      <div className="mt-1 flex items-center justify-between gap-4 pt-2.5 text-[13px] font-semibold text-foreground shadow-[inset_0_0.5px_0_var(--ui-border)]">
        <span>{p.labels.adjustmentTotalLabel}</span>
        <span className="font-mono tabular-nums">{formattedAdjustment}</span>
      </div>
      <div className="flex items-center justify-between gap-4 text-[11.5px] text-muted-foreground">
        <span>{p.labels.appliedToInvoiceLabel}</span>
        <span className="font-mono tabular-nums">
          {formattedAdjustment}
          {isoSuffix}
        </span>
      </div>
      <CreditTotalsActions
        issued={p.issued}
        disabled={p.creditTotals.total <= 0}
        variant={p.variant}
        labels={p.labels}
        actionButtonRef={p.actionButtonRef}
        onIssue={p.onIssue}
        onEdit={p.onEdit}
      />
    </div>
  );
};

type CreditLinesListProps = Pick<
  CreditSheetContentProps,
  | "data"
  | "checkedMap"
  | "amountsMap"
  | "issued"
  | "variant"
  | "labels"
  | "onToggleLine"
  | "onCommitAmount"
>;

const CreditLinesListSection = (p: CreditLinesListProps) => (
  <div className="mt-7 flex flex-col gap-2">
    <h3 className={invoiceCreditSectionHeadingClass(p.variant)}>{p.labels.linesToCreditHeading}</h3>
    <div
      className={cn(
        "divide-y divide-border/50",
        p.variant === "classic" &&
          "rounded-xl bg-secondary/40 p-2 shadow-[0_0_0_0.5px_var(--ui-border)]",
      )}
    >
      <div
        className={cn(
          "divide-y divide-border/50",
          p.variant === "classic" &&
            "rounded-lg bg-card px-3 shadow-[0_0_0_0.5px_var(--ui-border)]",
        )}
      >
        {p.data.lines.map((line) => (
          <CreditLineItemRow
            key={line.id}
            line={line}
            currency={p.data.currency}
            checked={p.checkedMap[line.id] !== false}
            amount={p.amountsMap[line.id] ?? Math.max(0, computeLineSubtotal(line))}
            issued={p.issued}
            variant={p.variant}
            labels={p.labels}
            onToggleChecked={() => p.onToggleLine(line.id)}
            onCommitAmount={(next) => p.onCommitAmount(line.id, next)}
          />
        ))}
      </div>
    </div>
  </div>
);

interface CreditSheetContentProps {
  data: InvoiceCreditData;
  checkedMap: Record<string, boolean>;
  amountsMap: Record<string, number>;
  creditTotals: { subtotal: number; tax: number; total: number };
  issued: boolean;
  variant: InvoiceCreditStyleVariant;
  labels: InvoiceCreditLabels;
  actionButtonRef: RefObject<HTMLButtonElement | null>;
  onJumpToInvoice: () => void;
  onToggleLine: (lineId: string) => void;
  onCommitAmount: (lineId: string, next: number) => void;
  onIssue: () => void;
  onEdit: () => void;
}

const CreditSheetContent = (props: CreditSheetContentProps) => (
  <>
    <CreditHeaderBand
      data={props.data}
      creditTotal={props.creditTotals.total}
      issued={props.issued}
      labels={props.labels}
    />
    <CreditTermsBlock
      data={props.data}
      variant={props.variant}
      labels={props.labels}
      onJumpToInvoice={props.onJumpToInvoice}
    />
    <CreditLinesListSection
      data={props.data}
      checkedMap={props.checkedMap}
      amountsMap={props.amountsMap}
      issued={props.issued}
      variant={props.variant}
      labels={props.labels}
      onToggleLine={props.onToggleLine}
      onCommitAmount={props.onCommitAmount}
    />
    <CreditTotalsFooter
      creditTotals={props.creditTotals}
      currency={props.data.currency}
      issued={props.issued}
      variant={props.variant}
      labels={props.labels}
      actionButtonRef={props.actionButtonRef}
      onIssue={props.onIssue}
      onEdit={props.onEdit}
    />
  </>
);
const focusRef = (ref: { current: HTMLButtonElement | null }) =>
  queueMicrotask(() => ref.current?.focus());

const useInvoiceCreditState = <TSource,>(props: InvoiceCreditProps<TSource>) => {
  const adapted = useAdaptedData(props);
  const model = normalizeInvoiceCreditData(adapted);
  const labels = { ...DEFAULT_INVOICE_CREDIT_LABELS, ...props.labels };
  const [innerTab, setInnerTab] = useState<InvoiceCreditDocTab>(props.defaultTab ?? "invoice");
  const [checkedMap, setCheckedMap] = useState<Record<string, boolean>>({});
  const [amountsMap, setAmountsMap] = useState<Record<string, number>>({});
  const [issued, setIssued] = useState(false);
  const invoiceTabRef = useRef<HTMLButtonElement>(null);
  const creditTabRef = useRef<HTMLButtonElement>(null);
  const actionButtonRef = useRef<HTMLButtonElement>(null);

  const activeTab = props.activeTab ?? innerTab;
  const lines = model?.lines ?? [];
  const invoiceTotals = computeInvoiceTotals(lines);
  const creditTotals = computeCreditTotals(lines, checkedMap, amountsMap);

  const selectTab = (tab: InvoiceCreditDocTab, focusTarget?: boolean) => {
    setInnerTab(tab);
    props.onTabChange?.(tab);
    if (focusTarget) focusRef(tab === "invoice" ? invoiceTabRef : creditTabRef);
  };

  const handleIssue = () => {
    if (creditTotals.total <= 0) return;
    setIssued(true);
    props.onIssue?.(creditTotals.creditsById, creditTotals.total);
    focusRef(actionButtonRef);
  };

  return {
    model,
    labels,
    activeTab,
    checkedMap,
    amountsMap,
    issued,
    invoiceTotals,
    creditTotals,
    invoiceTabRef,
    creditTabRef,
    actionButtonRef,
    resolvedStatus: resolveDataStatus(props.status, isInvoiceCreditEmpty(model)),
    selectTab,
    handleToggleLine: (id: string) => setCheckedMap((p) => ({ ...p, [id]: p[id] === false })),
    handleCommitAmount: (id: string, next: number) => setAmountsMap((p) => ({ ...p, [id]: next })),
    handleIssue,
    handleEdit: () => {
      setIssued(false);
      focusRef(actionButtonRef);
    },
  };
};
const SHEET_EASE = [0.22, 1, 0.36, 1] as const;

const stripInvoiceCreditProps = <TSource,>(props: InvoiceCreditProps<TSource>) => {
  const {
    data: _data,
    adapter: _adapter,
    status: _status,
    error: _error,
    loadingState: _loadingState,
    emptyState: _emptyState,
    errorState: _errorState,
    onRetry: _onRetry,
    variant: _variant,
    defaultTab: _defaultTab,
    activeTab: _activeTab,
    labels: _labels,
    onTabChange: _onTabChange,
    onDownloadPdf: _onDownloadPdf,
    onIssue: _onIssue,
    className: _className,
    ...rest
  } = props;
  return rest;
};

const StackedDocSheet = ({
  active,
  variant,
  slot,
  children,
}: {
  active: boolean;
  variant: InvoiceCreditStyleVariant;
  slot: string;
  children: ReactNode;
}) => {
  const reduced = useReducedMotion();
  return (
    <motion.div
      role="tabpanel"
      aria-hidden={!active}
      inert={!active}
      data-slot={slot}
      data-active={active ? "true" : undefined}
      initial={false}
      animate={{ y: active ? 0 : -12, scale: active ? 1 : 0.965 }}
      transition={{ duration: reduced ? 0 : 0.62, ease: SHEET_EASE }}
      style={{ transformOrigin: "top center" }}
      className={invoiceCreditSheetClass(variant, active)}
    >
      <motion.div
        initial={false}
        animate={{ opacity: active ? 1 : 0 }}
        transition={{
          duration: reduced ? 0 : active ? 0.36 : 0.2,
          delay: reduced ? 0 : active ? 0.2 : 0,
          ease: SHEET_EASE,
        }}
        className="flex min-w-0 flex-1 flex-col"
      >
        {children}
      </motion.div>
    </motion.div>
  );
};

const InvoiceCreditSheetStack = <TSource,>({
  state,
  data,
  variant,
}: {
  state: ReturnType<typeof useInvoiceCreditState<TSource>>;
  data: InvoiceCreditData;
  variant: InvoiceCreditStyleVariant;
}) => (
  <div data-slot="invoice-credit-stack" className="grid pt-3">
    <StackedDocSheet
      active={state.activeTab === "invoice"}
      variant={variant}
      slot="invoice-credit-invoice-sheet"
    >
      <InvoiceSheetContent
        data={data}
        totals={state.invoiceTotals}
        variant={variant}
        labels={state.labels}
        onJumpToCredit={() => state.selectTab("credit", true)}
      />
    </StackedDocSheet>
    <StackedDocSheet
      active={state.activeTab === "credit"}
      variant={variant}
      slot="invoice-credit-credit-sheet"
    >
      <CreditSheetContent
        data={data}
        checkedMap={state.checkedMap}
        amountsMap={state.amountsMap}
        creditTotals={state.creditTotals}
        issued={state.issued}
        variant={variant}
        labels={state.labels}
        actionButtonRef={state.actionButtonRef}
        onJumpToInvoice={() => state.selectTab("invoice", true)}
        onToggleLine={state.handleToggleLine}
        onCommitAmount={state.handleCommitAmount}
        onIssue={state.handleIssue}
        onEdit={state.handleEdit}
      />
    </StackedDocSheet>
  </div>
);

const InvoiceCreditWorkspace = <TSource,>({
  state,
  variant,
  onDownloadPdf,
}: {
  state: ReturnType<typeof useInvoiceCreditState<TSource>>;
  variant: InvoiceCreditStyleVariant;
  onDownloadPdf?: (doc: "invoice" | "credit") => void;
}) => {
  const data = state.model;
  if (!data) return null;
  return (
    <>
      <InvoiceCreditTopBar
        activeTab={state.activeTab}
        variant={variant}
        labels={state.labels}
        invoiceTabRef={state.invoiceTabRef}
        creditTabRef={state.creditTabRef}
        onSelectTab={(tab) => state.selectTab(tab)}
        onDownloadPdf={() => onDownloadPdf?.(state.activeTab)}
        onJumpToCredit={() => state.selectTab("credit", true)}
      />
      <InvoiceCreditSheetStack state={state} data={data} variant={variant} />
    </>
  );
};

export const InvoiceCredit = <TSource = InvoiceCreditData,>(props: InvoiceCreditProps<TSource>) => {
  const variant: InvoiceCreditStyleVariant = props.variant ?? "clean";
  const state = useInvoiceCreditState(props);

  return (
    <section
      {...stripInvoiceCreditProps(props)}
      aria-label={props["aria-label"] ?? state.labels.regionLabel}
      data-slot="invoice-credit"
      data-variant={variant}
      data-status={state.resolvedStatus}
      aria-busy={state.resolvedStatus === "loading" || undefined}
      className={cn(invoiceCreditRootClass(variant), props.className)}
    >
      <DataState
        status={state.resolvedStatus}
        error={props.error}
        onRetry={props.onRetry}
        loadingState={props.loadingState}
        emptyState={props.emptyState}
        errorState={props.errorState}
        labels={state.labels}
      >
        <InvoiceCreditWorkspace
          state={state}
          variant={variant}
          onDownloadPdf={props.onDownloadPdf}
        />
      </DataState>
    </section>
  );
};
