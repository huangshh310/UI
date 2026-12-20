"use client";

/**
 * BillingUsageBlock：由 Card、Badge、Alert、Progress、DataTable 与 Button 组合的订阅与配额账单区块。
 * 套餐、配额与发票数据由使用者提供（data，可经 adapter 从自有接口数据转换），组件不内置任何账单数据；
 * 套餐头在加载 / 空 / 错误态保持可见，升级、支付方式与查看发票只触发回调。
 */
import { cn } from "@matt-ui/utils";
import { useMemo } from "react";
import { Alert } from "../alert/index.js";
import { Card, CardContent } from "../card/index.js";
import { DataState, resolveDataStatus, useAdaptedData } from "../data-state/index.js";
import {
  DEFAULT_BILLING_USAGE_BLOCK_LABELS,
  formatBillingDate,
} from "./billing-usage-block.model.js";
import {
  BillingHeader,
  InvoiceSection,
  QuotaCard,
  type BillingView,
} from "./billing-usage-block.parts.js";
import type { BillingUsageBlockProps, BillingUsageData } from "./billing-usage-block.types.js";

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
