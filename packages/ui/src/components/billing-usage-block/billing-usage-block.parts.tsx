"use client";

/**
 * BillingUsageBlock 的结构部件：套餐头、配额卡与发票表格。
 */
import { cn } from "@matt-ui/utils";
import { ArrowUpRight, CreditCard } from "lucide-react";
import { useMemo } from "react";
import { Badge } from "../badge/index.js";
import { Button } from "../button/index.js";
import { CardDescription, CardHeader, CardTitle } from "../card/index.js";
import { DataTable, type DataTableColumn } from "../data-table/index.js";
import { Progress } from "../progress/index.js";
import { Separator } from "../separator/index.js";
import { toBillingDate } from "./billing-usage-block.model.js";
import type {
  BillingUsageBlockLabels,
  BillingUsageData,
  InvoiceRecord,
  UsageQuota,
} from "./billing-usage-block.types.js";
import {
  BILLING_PRICE_CLASS,
  BILLING_QUOTA_CARD_CLASS,
  BILLING_QUOTA_PILL_CLASS,
} from "./billing-usage-block.variants.js";

/** 部件共享的展示配置 */
export interface BillingView {
  labels: BillingUsageBlockLabels;
  formatDate: (date: Date) => string;
  warnAt: number;
}

const formatAnyDate = (value: Date | string | number, view: BillingView) => {
  const date = toBillingDate(value);
  return date ? view.formatDate(date) : String(value);
};

const renewalText = (data: BillingUsageData, view: BillingView) =>
  [
    data.renewsAt === undefined ? null : view.labels.renewal(formatAnyDate(data.renewsAt, view)),
    data.paymentMethod,
  ]
    .filter(Boolean)
    .join(" · ");

interface BillingHeaderProps {
  data: BillingUsageData | undefined;
  view: BillingView;
  onManagePayment?: () => void;
  onUpgrade?: () => void;
}

const BillingHeaderActions = ({ data, view, onManagePayment, onUpgrade }: BillingHeaderProps) => (
  <div data-slot="billing-actions" className="flex flex-wrap items-center gap-2.5">
    {data?.priceLabel && <span className={BILLING_PRICE_CLASS}>{data.priceLabel}</span>}
    {onManagePayment && (
      <Button size="sm" variant="outline" radius="pill" onClick={onManagePayment}>
        <CreditCard aria-hidden="true" className="size-3.5" />
        <span>{view.labels.managePayment}</span>
      </Button>
    )}
    {onUpgrade && (
      <Button size="sm" variant="primary" radius="pill" onClick={onUpgrade}>
        <span>{view.labels.upgrade}</span>
        <ArrowUpRight aria-hidden="true" className="size-3.5" />
      </Button>
    )}
  </div>
);

export const BillingHeader = (props: BillingHeaderProps) => {
  const { data, view } = props;
  const description = data ? renewalText(data, view) : "";
  return (
    <CardHeader
      data-slot="billing-header"
      className="flex flex-col gap-4 border-b border-solid border-border/75 pb-5 sm:flex-row sm:items-center sm:justify-between dark:border-white/10"
    >
      <div className="min-w-0">
        <div className="flex flex-wrap items-center gap-2">
          <CardTitle>{data?.planName ?? view.labels.title}</CardTitle>
          {data && (
            <Badge variant="success" size="sm" dot>
              {view.labels.active}
            </Badge>
          )}
        </div>
        {description && <CardDescription className="mt-1">{description}</CardDescription>}
      </div>
      <BillingHeaderActions {...props} />
    </CardHeader>
  );
};

export const QuotaCard = ({
  quota,
  compact,
  view,
}: {
  quota: UsageQuota;
  compact: boolean;
  view: BillingView;
}) => {
  const highUsage = quota.value >= view.warnAt;
  const remaining = Math.max(0, Number((100 - quota.value).toFixed(1)));
  return (
    <div
      data-slot="billing-quota-card"
      data-state={highUsage ? "warning" : "healthy"}
      className={cn(BILLING_QUOTA_CARD_CLASS, compact ? "p-3.5" : "p-4")}
    >
      <div className="flex items-center justify-between gap-2">
        <span
          className={cn(
            "inline-flex items-center rounded-full border border-solid px-2 py-0.5 font-mono text-[10px] font-medium",
            highUsage ? BILLING_QUOTA_PILL_CLASS.warning : BILLING_QUOTA_PILL_CLASS.healthy,
          )}
        >
          {highUsage ? view.labels.quotaWarning : view.labels.quotaHealthy}
        </span>
        <span className="font-mono text-[11px] text-muted-foreground tabular-nums">
          {view.labels.remaining(remaining)}
        </span>
      </div>
      <Progress value={quota.value} tone={quota.tone} showValue label={quota.label} />
      <p className="m-0 font-mono text-[11px] text-muted-foreground tabular-nums">
        {quota.usedLabel}
      </p>
    </div>
  );
};

function useInvoiceColumns(
  view: BillingView,
  onInvoiceClick?: (invoice: InvoiceRecord) => void,
): DataTableColumn<InvoiceRecord>[] {
  const { labels } = view;
  return useMemo(() => {
    const columns: DataTableColumn<InvoiceRecord>[] = [
      { id: "id", header: labels.invoiceId, accessor: (row) => row.id, sortable: true },
      {
        id: "date",
        header: labels.invoiceDate,
        accessor: (row) => toBillingDate(row.date)?.getTime() ?? String(row.date),
        cell: (row) => formatAnyDate(row.date, view),
        sortable: true,
      },
      { id: "plan", header: labels.invoicePlan, accessor: (row) => row.plan },
      {
        id: "status",
        header: labels.invoiceStatus,
        accessor: (row) => row.status,
        cell: (row) => (
          <Badge variant={row.status === "paid" ? "success" : "warning"} size="sm" dot>
            {row.status === "paid" ? labels.invoicePaid : labels.invoicePending}
          </Badge>
        ),
      },
      { id: "amount", header: labels.invoiceAmount, accessor: (row) => row.amount, align: "right" },
    ];
    if (!onInvoiceClick) return columns;
    return [
      ...columns,
      {
        id: "actions",
        header: labels.invoiceActions,
        align: "right",
        cell: (row) => (
          <Button
            size="sm"
            variant="ghost"
            aria-label={labels.invoiceViewAria(row.id)}
            onClick={() => onInvoiceClick(row)}
          >
            {labels.invoiceView}
          </Button>
        ),
      },
    ];
  }, [labels, view, onInvoiceClick]);
}

export const InvoiceSection = ({
  invoices,
  view,
  onInvoiceClick,
}: {
  invoices: InvoiceRecord[];
  view: BillingView;
  onInvoiceClick?: (invoice: InvoiceRecord) => void;
}) => {
  const columns = useInvoiceColumns(view, onInvoiceClick);
  return (
    <>
      <Separator />
      <DataTable
        title={view.labels.invoicesTitle}
        description={view.labels.invoicesDescription}
        columns={columns}
        data={invoices}
        getRowId={(row) => row.id}
        searchable
        pageSize={5}
      />
    </>
  );
};
