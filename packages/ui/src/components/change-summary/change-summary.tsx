"use client";

/**
 * ChangeSummary：一卡一行的指标变化列表，回答「相较上次发生了什么」。
 * 指标数据由使用者提供（data，可经 adapter 从自有接口数据转换）；标题栏在加载 / 空 / 错误态保持可见，
 * 每行包含指标名、按好坏着色的趋势箭头与百分比、大号 tabular-nums 当前值，数值变化时做 tween 滚动。
 */
import { cn } from "@matt-ui/utils";
import { ListFilter } from "lucide-react";
import { useId, useMemo, type ReactNode } from "react";
import { DataState, resolveDataStatus, useAdaptedData } from "../data-state/index.js";
import { DEFAULT_CHANGE_SUMMARY_LABELS } from "./change-summary.model.js";
import { MetricRow } from "./change-summary.parts.js";
import type {
  ChangeSummaryBaseProps,
  ChangeSummaryItem,
  ChangeSummaryLabels,
  ChangeSummaryProps,
} from "./change-summary.types.js";
import { CHANGE_SUMMARY_ROOT_CLASS } from "./change-summary.variants.js";

/** 去掉组件自身的属性，剩余原生属性透传到根节点 */
function nativeSectionProps<TSource>(props: ChangeSummaryProps<TSource>) {
  const {
    data: _data,
    adapter: _adapter,
    status: _status,
    error: _error,
    onRetry: _onRetry,
    loadingState: _loadingState,
    emptyState: _emptyState,
    errorState: _errorState,
    title: _title,
    period: _period,
    footer: _footer,
    density: _density,
    formatValue: _formatValue,
    labels: _labels,
    onMetricSelect: _onMetricSelect,
    className: _className,
    ...rest
  } = props;
  return rest;
}

interface SummaryHeaderProps {
  titleId: string;
  title: ReactNode;
  period: ReactNode;
}

const SummaryHeader = ({ titleId, title, period }: SummaryHeaderProps) => (
  <header
    data-slot="change-summary-header"
    className="flex items-center justify-between gap-3 border-b border-solid border-border/60 px-4 py-3 dark:border-white/8"
  >
    <h2
      id={titleId}
      className="m-0 flex min-w-0 items-center gap-2 text-[13px] font-medium tracking-tight text-foreground"
    >
      <ListFilter aria-hidden="true" className="size-3.5 shrink-0 text-muted-foreground" />
      <span className="truncate">{title}</span>
    </h2>
    {period && (
      <span
        data-slot="change-summary-period"
        className="shrink-0 text-[11px] font-medium text-muted-foreground"
      >
        {period}
      </span>
    )}
  </header>
);

interface MetricListProps extends Pick<ChangeSummaryBaseProps, "formatValue" | "onMetricSelect"> {
  items: ChangeSummaryItem[] | undefined;
  labels: ChangeSummaryLabels;
}

const MetricList = ({ items, labels, formatValue, onMetricSelect }: MetricListProps) => (
  <ul
    data-slot="change-summary-list"
    className="m-0 flex list-none flex-col divide-y divide-border/55 p-0 dark:divide-white/8"
  >
    {items?.map((item) => (
      <li key={item.id} className="m-0 p-0">
        <MetricRow
          item={item}
          labels={labels}
          formatValue={formatValue}
          onSelect={onMetricSelect}
        />
      </li>
    ))}
  </ul>
);

export const ChangeSummary = <TSource = ChangeSummaryItem[],>(
  props: ChangeSummaryProps<TSource>,
) => {
  const titleId = useId();
  const items = useAdaptedData(props);
  const status = resolveDataStatus(props.status, !items?.length);
  const labels = useMemo(
    () => ({ ...DEFAULT_CHANGE_SUMMARY_LABELS, ...props.labels }),
    [props.labels],
  );

  return (
    <article
      data-slot="change-summary"
      data-density={props.density ?? "default"}
      data-status={status}
      aria-labelledby={titleId}
      aria-busy={status === "loading" || undefined}
      className={cn(CHANGE_SUMMARY_ROOT_CLASS, props.className)}
      {...nativeSectionProps(props)}
    >
      <SummaryHeader titleId={titleId} title={props.title ?? labels.title} period={props.period} />
      <DataState
        status={status}
        error={props.error}
        onRetry={props.onRetry}
        loadingState={props.loadingState}
        emptyState={props.emptyState}
        errorState={props.errorState}
        labels={labels}
      >
        <MetricList
          items={items}
          labels={labels}
          formatValue={props.formatValue}
          onMetricSelect={props.onMetricSelect}
        />
      </DataState>
      {props.footer && (
        <footer
          data-slot="change-summary-footer"
          className="border-t border-solid border-border/60 px-4 py-2.5 text-[11px] leading-relaxed text-muted-foreground dark:border-white/8"
        >
          {props.footer}
        </footer>
      )}
    </article>
  );
};
