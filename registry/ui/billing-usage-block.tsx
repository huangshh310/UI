// 本文件由 scripts/generate-registry.mjs 从组件源码生成，请勿手工修改。
"use client";

/**
 * BillingUsageBlock：由 Card、Badge、Alert、Progress、DataTable 与 Button 组合的订阅与配额账单区块。
 * 套餐、配额与发票数据由使用者提供（data，可经 adapter 从自有接口数据转换），组件不内置任何账单数据；
 * 套餐头在加载 / 空 / 错误态保持可见，升级、支付方式与查看发票只触发回调。
 */

import { Alert } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import {
  DEFAULT_DATA_STATE_LABELS,
  DataState,
  resolveDataStatus,
  type DataSourceProps,
  type DataStateLabels,
  type DataStatusProps,
  useAdaptedData,
} from "@/components/ui/data-state";
import { DataTable, type DataTableColumn } from "@/components/ui/data-table";
import { Progress } from "@/components/ui/progress";
import { Separator } from "@/components/ui/separator";
import { cn } from "@/lib/utils";
import { ArrowUpRight, CreditCard } from "lucide-react";
import { type ComponentProps, useMemo } from "react";

export const BILLING_QUOTA_PILL_CLASS = {
  warning:
    "border-amber-600/25 bg-amber-500/14 text-amber-900 dark:border-amber-400/25 dark:bg-amber-500/16 dark:text-amber-200",
  healthy:
    "border-emerald-600/20 bg-emerald-500/12 text-emerald-800 dark:border-emerald-400/25 dark:bg-emerald-500/16 dark:text-emerald-300",
} as const;

export const BILLING_PRICE_CLASS =
  "rounded-full border border-solid border-border/80 bg-secondary/50 px-3 py-1 font-mono text-xs font-semibold text-foreground tabular-nums dark:border-white/10 dark:bg-secondary/35";

export const BILLING_QUOTA_CARD_CLASS =
  "flex flex-col gap-2.5 rounded-2xl border border-solid border-border/80 bg-secondary/30 transition-colors hover:border-foreground/18 dark:border-white/10 dark:bg-secondary/20 dark:hover:border-white/18";
export type BillingUsageVariant = "default" | "elevated" | "subtle";

/** 一项资源配额 */
export interface UsageQuota {
  id: string;
  label: string;
  /** 已用量读数，例如「842K / 1M 次」 */
  usedLabel: string;
  /** 已用百分比，0~100 */
  value: number;
  tone?: "signal" | "primary" | "success" | "warning";
}

export type InvoiceStatus = "paid" | "pending";

/** 一条发票记录；金额由使用者按自己的币种格式化后传入 */
export interface InvoiceRecord {
  id: string;
  date: Date | string | number;
  plan: string;
  amount: string;
  status: InvoiceStatus;
}

/** 组件数据模型：由使用者直接提供，或经 adapter 从自有接口数据转换 */
export interface BillingUsageData {
  /** 当前套餐名称 */
  planName: string;
  /** 当前周期价格文案，例如「¥199 / 月」 */
  priceLabel?: string;
  /** 下次续费时间 */
  renewsAt?: Date | string | number;
  /** 支付方式摘要 */
  paymentMethod?: string;
  /** 资源配额 */
  quotas: UsageQuota[];
  /** 历史发票 */
  invoices?: InvoiceRecord[];
}

/** 组件内部生成的全部文案；含变量的文案为函数 */
export interface BillingUsageBlockLabels extends DataStateLabels {
  /** 无数据时的卡片标题 */
  title: string;
  active: string;
  renewal: (date: string) => string;
  managePayment: string;
  upgrade: string;
  quotaWarning: string;
  quotaHealthy: string;
  remaining: (percent: number) => string;
  alertTitle: (quota: string, threshold: number) => string;
  alertDescription: string;
  invoicesTitle: string;
  invoicesDescription: string;
  invoiceId: string;
  invoiceDate: string;
  invoicePlan: string;
  invoiceStatus: string;
  invoiceAmount: string;
  invoiceActions: string;
  invoiceView: string;
  /** 查看按钮的无障碍名称 */
  invoiceViewAria: (id: string) => string;
  invoicePaid: string;
  invoicePending: string;
}

export interface BillingUsageBlockBaseProps
  extends Omit<ComponentProps<"div">, "children">, DataStatusProps {
  /** 卡片视觉变体 */
  variant?: BillingUsageVariant;
  /** 紧凑模式（隐藏发票表格并收紧间距） */
  compact?: boolean;
  /** 是否展示历史账单表格 */
  showInvoices?: boolean;
  /** 配额已用百分比达到该值时显示预警，默认 80 */
  warnAt?: number;
  /** 覆盖日期格式化（续费日期与发票日期） */
  formatDate?: (date: Date) => string;
  /** 覆盖组件内部文案 */
  labels?: Partial<BillingUsageBlockLabels>;
  /** 点击升级回调；未提供时不渲染升级按钮 */
  onUpgrade?: () => void;
  /** 点击管理支付方式回调；未提供时不渲染支付方式按钮 */
  onManagePayment?: () => void;
  /** 查看发票回调；提供时发票表格增加查看操作列 */
  onInvoiceClick?: (invoice: InvoiceRecord) => void;
}

export type BillingUsageBlockProps<TSource = BillingUsageData> = BillingUsageBlockBaseProps &
  DataSourceProps<BillingUsageData, TSource>;
export const DEFAULT_BILLING_USAGE_BLOCK_LABELS: BillingUsageBlockLabels = {
  ...DEFAULT_DATA_STATE_LABELS,
  empty: "暂无订阅与用量数据",
  title: "订阅与用量",
  active: "当前生效",
  renewal: (date) => `下次续费 ${date}`,
  managePayment: "支付方式",
  upgrade: "升级套餐",
  quotaWarning: "接近上限",
  quotaHealthy: "配额充裕",
  remaining: (percent) => `剩余 ${percent}%`,
  alertTitle: (quota, threshold) => `${quota}使用已超过 ${threshold}%`,
  alertDescription: "请及时扩容或升级套餐，避免服务受限。",
  invoicesTitle: "历史账单与发票",
  invoicesDescription: "点击列头可按日期或编号排序，支持实时检索",
  invoiceId: "发票编号",
  invoiceDate: "账单日期",
  invoicePlan: "订阅项目",
  invoiceStatus: "状态",
  invoiceAmount: "金额",
  invoiceActions: "操作",
  invoiceView: "查看",
  invoiceViewAria: (id) => `查看发票 ${id}`,
  invoicePaid: "已支付",
  invoicePending: "待处理",
};

const pad = (value: number) => String(value).padStart(2, "0");

/** 默认日期格式：与地区无关的 YYYY-MM-DD */
export const formatBillingDate = (date: Date) =>
  `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;

const DATE_ONLY = /^(\d{4})-(\d{2})-(\d{2})$/;

/** 把 Date / 时间戳 / 日期字符串统一为 Date；纯日期字符串按本地日期解析，无法解析时返回 null */
const toBillingDate = (value: Date | string | number): Date | null => {
  const dateOnly = typeof value === "string" ? DATE_ONLY.exec(value) : null;
  const date = dateOnly
    ? new Date(Number(dateOnly[1]), Number(dateOnly[2]) - 1, Number(dateOnly[3]))
    : new Date(value);
  return Number.isNaN(date.getTime()) ? null : date;
};
/** 部件共享的展示配置 */
interface BillingView {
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

const BillingHeader = (props: BillingHeaderProps) => {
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

const QuotaCard = ({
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

const InvoiceSection = ({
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
/** 去掉组件自身的属性，剩余原生属性透传到根节点 */
function nativeDivProps<TSource>(props: BillingUsageBlockProps<TSource>) {
  const {
    data: _data,
    adapter: _adapter,
    status: _status,
    error: _error,
    onRetry: _onRetry,
    loadingState: _loadingState,
    emptyState: _emptyState,
    errorState: _errorState,
    variant: _variant,
    compact: _compact,
    showInvoices: _showInvoices,
    warnAt: _warnAt,
    formatDate: _formatDate,
    labels: _labels,
    onUpgrade: _onUpgrade,
    onManagePayment: _onManagePayment,
    onInvoiceClick: _onInvoiceClick,
    className: _className,
    ...rest
  } = props;
  return rest;
}

function BillingContent<TSource>({
  data,
  view,
  props,
}: {
  data: BillingUsageData;
  view: BillingView;
  props: BillingUsageBlockProps<TSource>;
}) {
  const compact = props.compact ?? false;
  const warningQuota = data.quotas.find((item) => item.value >= view.warnAt);
  const invoices = data.invoices ?? [];
  const showInvoices = (props.showInvoices ?? true) && !compact && invoices.length > 0;
  return (
    <>
      {warningQuota && (
        <Alert
          variant="warning"
          title={view.labels.alertTitle(warningQuota.label, view.warnAt)}
          description={view.labels.alertDescription || undefined}
        />
      )}
      <div data-slot="billing-quotas" className="grid grid-cols-1 gap-3 @2xl:grid-cols-3">
        {data.quotas.map((quota) => (
          <QuotaCard key={quota.id} quota={quota} compact={compact} view={view} />
        ))}
      </div>
      {showInvoices && (
        <InvoiceSection invoices={invoices} view={view} onInvoiceClick={props.onInvoiceClick} />
      )}
    </>
  );
}

export function BillingUsageBlock<TSource = BillingUsageData>(
  props: BillingUsageBlockProps<TSource>,
) {
  const data = useAdaptedData(props);
  const status = resolveDataStatus(props.status, !data || data.quotas.length === 0);
  const { labels: customLabels, formatDate, warnAt } = props;
  const view = useMemo<BillingView>(
    () => ({
      labels: { ...DEFAULT_BILLING_USAGE_BLOCK_LABELS, ...customLabels },
      formatDate: formatDate ?? formatBillingDate,
      warnAt: warnAt ?? 80,
    }),
    [customLabels, formatDate, warnAt],
  );
  const settled = status === "success" ? data : undefined;

  return (
    <Card
      variant={props.variant ?? "default"}
      data-slot="billing-usage-block"
      data-status={status}
      aria-busy={status === "loading" || undefined}
      className={cn("@container w-full border-border/80 dark:border-white/10", props.className)}
      {...nativeDivProps(props)}
    >
      <BillingHeader
        data={settled}
        view={view}
        onManagePayment={props.onManagePayment}
        onUpgrade={props.onUpgrade}
      />
      <CardContent
        data-slot="billing-content"
        className={cn("flex flex-col pt-5 pb-6", props.compact ? "gap-4" : "gap-5")}
      >
        <DataState
          status={status}
          error={props.error}
          onRetry={props.onRetry}
          loadingState={props.loadingState}
          emptyState={props.emptyState}
          errorState={props.errorState}
          labels={view.labels}
          skeletonRows={4}
        >
          {settled && <BillingContent data={settled} view={view} props={props} />}
        </DataState>
      </CardContent>
    </Card>
  );
}
