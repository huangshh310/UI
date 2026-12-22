"use client";

import { ArrowDown, ArrowUp, ArrowUpDown, TrendingDown, TrendingUp } from "lucide-react";
import {
  formatAnalyticsCurrency,
  formatAnalyticsDelta,
  resolveAnalyticsDirection,
} from "./analytics-screen.a-model.js";
import type {
  AnalyticsProductItem,
  AnalyticsProductSortKey,
  AnalyticsScreenLabels,
  AnalyticsSortDirection,
} from "./analytics-screen.types.js";
import {
  analyticsCardClass,
  analyticsDeltaBadgeVariants,
  analyticsGhostBtnClass,
  analyticsProductRowVariants,
} from "./analytics-screen.variants.js";

const AnalyticsSortHeader = ({
  colKey,
  label,
  activeKey,
  direction,
  onSort,
}: {
  colKey: AnalyticsProductSortKey;
  label: string;
  activeKey: AnalyticsProductSortKey;
  direction: AnalyticsSortDirection;
  onSort: (key: AnalyticsProductSortKey) => void;
}) => {
  const isActive = activeKey === colKey;
  const ariaSort = isActive ? (direction === "asc" ? "ascending" : "descending") : "none";
  return (
    <th
      scope="col"
      aria-sort={ariaSort}
      className="px-3 py-2.5 text-right text-[11px] font-medium text-muted-foreground"
    >
      <button
        type="button"
        onClick={() => onSort(colKey)}
        className="box-border inline-flex cursor-pointer appearance-none items-center gap-1 rounded border-0 bg-transparent p-0 text-[11px] font-medium text-muted-foreground transition-colors duration-(--ui-duration-fast) outline-none hover:text-foreground focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring"
      >
        <span>{label}</span>
        {!isActive && <ArrowUpDown className="size-3" aria-hidden="true" />}
        {isActive && direction === "asc" && (
          <ArrowUp className="size-3 text-info" aria-hidden="true" />
        )}
        {isActive && direction === "desc" && (
          <ArrowDown className="size-3 text-info" aria-hidden="true" />
        )}
      </button>
    </th>
  );
};

const AnalyticsProductNameCell = ({
  product,
  rank,
  selected,
  ariaLabel,
  onSelect,
}: {
  product: AnalyticsProductItem;
  rank: number;
  selected: boolean;
  ariaLabel: string;
  onSelect: (product: AnalyticsProductItem) => void;
}) => (
  <td className="px-3 py-2.5">
    <button
      type="button"
      aria-pressed={selected}
      aria-label={ariaLabel}
      onClick={() => onSelect(product)}
      className="box-border flex w-full cursor-pointer appearance-none items-center gap-2.5 rounded border-0 bg-transparent p-0 text-left outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring"
    >
      <span className="inline-flex size-5 shrink-0 items-center justify-center rounded-md bg-muted font-mono text-[11px] font-semibold text-muted-foreground tabular-nums">
        {rank}
      </span>
      <span className="flex min-w-0 flex-col">
        <span className="truncate text-xs font-semibold text-foreground">{product.name}</span>
        <span className="truncate text-[11px] text-muted-foreground">{product.category}</span>
      </span>
    </button>
  </td>
);

const AnalyticsProductRow = (props: {
  product: AnalyticsProductItem;
  rank: number;
  selected: boolean;
  labels: AnalyticsScreenLabels;
  formatValue?: (val: number) => string;
  onSelect: (product: AnalyticsProductItem) => void;
}) => {
  const direction = resolveAnalyticsDirection(props.product.growthPercent);
  return (
    <tr
      data-slot="analytics-product-row"
      data-selected={props.selected ? "true" : undefined}
      className={analyticsProductRowVariants({ selected: props.selected })}
    >
      <AnalyticsProductNameCell
        product={props.product}
        rank={props.rank}
        selected={props.selected}
        ariaLabel={props.labels.selectProductAriaLabel(props.product.name)}
        onSelect={props.onSelect}
      />
      <td className="px-3 py-2.5 text-right font-mono text-xs font-semibold text-foreground tabular-nums">
        {formatAnalyticsCurrency(props.product.revenue, props.formatValue)}
      </td>
      <td className="px-3 py-2.5 text-right font-mono text-xs text-foreground tabular-nums">
        {new Intl.NumberFormat().format(props.product.units)}
      </td>
      <td className="px-3 py-2.5 text-right font-mono text-xs text-muted-foreground tabular-nums">
        {props.product.conversionRate.toFixed(1)}%
      </td>
      <td className="px-3 py-2.5 text-right">
        <span className={analyticsDeltaBadgeVariants({ direction })}>
          {direction === "up" && <TrendingUp className="size-2.5" aria-hidden="true" />}
          {direction === "down" && <TrendingDown className="size-2.5" aria-hidden="true" />}
          {formatAnalyticsDelta(props.product.growthPercent)}
        </span>
      </td>
    </tr>
  );
};

const AnalyticsProductsTableHeader = ({
  activeChannelName,
  count,
  labels,
  onClearChannel,
}: {
  activeChannelName: string | null;
  count: number;
  labels: AnalyticsScreenLabels;
  onClearChannel: () => void;
}) => (
  <div className="flex flex-wrap items-center justify-between gap-2">
    <div className="flex flex-wrap items-center gap-2">
      <h2 className="m-0 text-sm font-semibold text-foreground">{labels.productsHeading}</h2>
      {activeChannelName && (
        <span className="inline-flex items-center gap-1.5 rounded-full bg-secondary px-2.5 py-0.5 text-[11px] font-medium text-foreground">
          {labels.productsFilteredBadge(activeChannelName)}
        </span>
      )}
    </div>
    <div className="flex items-center gap-2">
      {activeChannelName && (
        <button type="button" onClick={onClearChannel} className={analyticsGhostBtnClass}>
          {labels.allChannelsAction}
        </button>
      )}
      <span className="font-mono text-xs text-muted-foreground">
        {labels.productsCountSummary(String(count))}
      </span>
    </div>
  </div>
);

const AnalyticsProductsThead = ({
  sortKey,
  sortDirection,
  labels,
  onSort,
}: {
  sortKey: AnalyticsProductSortKey;
  sortDirection: AnalyticsSortDirection;
  labels: AnalyticsScreenLabels;
  onSort: (key: AnalyticsProductSortKey) => void;
}) => {
  const columns: { key: AnalyticsProductSortKey; label: string }[] = [
    { key: "revenue", label: labels.productColRevenue },
    { key: "units", label: labels.productColUnits },
    { key: "conversionRate", label: labels.productColConversion },
    { key: "growthPercent", label: labels.productColGrowth },
  ];
  return (
    <thead>
      <tr className="border-b border-border bg-card">
        <th scope="col" className="px-3 py-2.5 text-[11px] font-medium text-muted-foreground">
          {labels.productColName}
        </th>
        {columns.map((col) => (
          <AnalyticsSortHeader
            key={col.key}
            colKey={col.key}
            label={col.label}
            activeKey={sortKey}
            direction={sortDirection}
            onSort={onSort}
          />
        ))}
      </tr>
    </thead>
  );
};

const AnalyticsProductsGrid = (props: {
  products: readonly AnalyticsProductItem[];
  selectedProductId: string;
  sortKey: AnalyticsProductSortKey;
  sortDirection: AnalyticsSortDirection;
  labels: AnalyticsScreenLabels;
  formatValue?: (val: number) => string;
  onSort: (key: AnalyticsProductSortKey) => void;
  onSelectProduct: (product: AnalyticsProductItem) => void;
}) => (
  <div
    // oxlint-disable-next-line jsx-a11y/no-noninteractive-tabindex
    tabIndex={0}
    className="overflow-x-auto rounded-xl border border-border bg-background outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring"
  >
    <table className="w-full min-w-[540px] border-collapse text-left">
      <AnalyticsProductsThead
        sortKey={props.sortKey}
        sortDirection={props.sortDirection}
        labels={props.labels}
        onSort={props.onSort}
      />
      <tbody>
        {props.products.map((product, index) => (
          <AnalyticsProductRow
            key={product.id}
            product={product}
            rank={index + 1}
            selected={product.id === props.selectedProductId}
            labels={props.labels}
            formatValue={props.formatValue}
            onSelect={props.onSelectProduct}
          />
        ))}
      </tbody>
    </table>
  </div>
);

export interface AnalyticsProductsTableProps {
  products: readonly AnalyticsProductItem[];
  activeChannelName: string | null;
  selectedProductId: string;
  sortKey: AnalyticsProductSortKey;
  sortDirection: AnalyticsSortDirection;
  labels: AnalyticsScreenLabels;
  formatValue?: (val: number) => string;
  onSort: (key: AnalyticsProductSortKey) => void;
  onSelectProduct: (product: AnalyticsProductItem) => void;
  onClearChannel: () => void;
}

export const AnalyticsProductsTable = (props: AnalyticsProductsTableProps) => (
  <section data-slot="analytics-products-table" className={analyticsCardClass}>
    <AnalyticsProductsTableHeader
      activeChannelName={props.activeChannelName}
      count={props.products.length}
      labels={props.labels}
      onClearChannel={props.onClearChannel}
    />
    {props.products.length === 0 ? (
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-border bg-background p-4">
        <p className="m-0 text-xs text-muted-foreground">{props.labels.productsEmptyFilterHint}</p>
        {props.activeChannelName && (
          <button type="button" onClick={props.onClearChannel} className={analyticsGhostBtnClass}>
            {props.labels.allChannelsAction}
          </button>
        )}
      </div>
    ) : (
      <AnalyticsProductsGrid
        products={props.products}
        selectedProductId={props.selectedProductId}
        sortKey={props.sortKey}
        sortDirection={props.sortDirection}
        labels={props.labels}
        formatValue={props.formatValue}
        onSort={props.onSort}
        onSelectProduct={props.onSelectProduct}
      />
    )}
  </section>
);
