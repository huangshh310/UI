"use client";

/**
 * PricingBlock：组合 StretchSwitch 计费周期切换与 NumberFlow 滚动数字的套餐定价区块。
 * 套餐数据由使用者提供（data，可经 adapter 从自有接口数据转换），组件负责周期切换、价格滚动、
 * 加载 / 空 / 错误状态与选择套餐回调。
 */
import { DataState, resolveDataStatus, useAdaptedData } from "@matt-ui/ui/data-state";
import { cn } from "@matt-ui/utils";
import { useMemo, useState, type ReactNode } from "react";
import { StretchSwitch } from "../stretch-switch/index.js";
import { TierCard } from "./pricing-block-card.js";
import type {
  BillingCycle,
  PricingBlockBaseProps,
  PricingBlockItem,
  PricingBlockLabels,
  PricingBlockProps,
} from "./pricing-block.types.js";
import { DEFAULT_PRICING_BLOCK_LABELS } from "./pricing-block.variants.js";

const BillingToggleBar = ({
  yearly,
  discountBadge,
  labels,
  onYearlyChange,
}: {
  yearly: boolean;
  discountBadge?: ReactNode;
  labels: PricingBlockLabels;
  onYearlyChange: (next: boolean) => void;
}) => (
  <div data-slot="pricing-block-cycle" className="flex justify-center">
    <div className="inline-flex flex-wrap items-center justify-center gap-3 rounded-full border border-solid border-border/80 bg-secondary/45 px-4 py-2 text-sm dark:border-white/10 dark:bg-white/[0.03]">
      <span
        className={cn(
          "text-xs transition-colors",
          !yearly ? "font-semibold text-foreground" : "text-muted-foreground",
        )}
      >
        {labels.monthly}
      </span>
      <StretchSwitch
        label={labels.yearly}
        size="sm"
        checked={yearly}
        onCheckedChange={onYearlyChange}
      />
      {discountBadge && (
        <span
          className={cn(
            "rounded-full border border-solid px-2.5 py-0.5 text-[11px] font-medium transition-colors",
            yearly
              ? "border-transparent bg-signal/12 text-info dark:bg-signal/22"
              : "border-border/80 bg-background text-muted-foreground dark:border-white/10 dark:bg-card",
          )}
        >
          {discountBadge}
        </span>
      )}
    </div>
  </div>
);

function useCycle({
  cycle,
  defaultCycle,
  onCycleChange,
}: Pick<PricingBlockBaseProps, "cycle" | "defaultCycle" | "onCycleChange">) {
  const [inner, setInner] = useState<BillingCycle>(defaultCycle ?? "monthly");
  const select = (next: BillingCycle) => {
    if (cycle === undefined) setInner(next);
    onCycleChange?.(next);
  };
  return { active: cycle ?? inner, select };
}

/** 去掉组件自身的属性，剩余原生属性透传到根节点 */
function nativeDivProps<TSource>(props: PricingBlockProps<TSource>) {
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
    cycle: _cycle,
    defaultCycle: _defaultCycle,
    onCycleChange: _onCycleChange,
    currency: _currency,
    formatValue: _formatValue,
    discountBadge: _discountBadge,
    compact: _compact,
    labels: _labels,
    onSelectPlan: _onSelectPlan,
    className: _className,
    ...rest
  } = props;
  return rest;
}

interface TierGridProps {
  props: PricingBlockBaseProps;
  tiers: PricingBlockItem[];
  cycle: BillingCycle;
  labels: PricingBlockLabels;
}

const TierGrid = ({ props, tiers, cycle, labels }: TierGridProps) => {
  const { onSelectPlan, formatValue, compact = false } = props;
  return (
    <div className={cn("grid grid-cols-1 @2xl:grid-cols-3", compact ? "gap-3.5" : "gap-4")}>
      {tiers.map((tier) => (
        <TierCard
          key={tier.id}
          tier={tier}
          cycle={cycle}
          variant={props.variant ?? "default"}
          currency={props.currency ?? "¥"}
          compact={compact}
          labels={labels}
          formatValue={formatValue && ((value) => formatValue(value, cycle))}
          onPick={onSelectPlan && (() => onSelectPlan(tier.id, cycle, tier))}
        />
      ))}
    </div>
  );
};

export function PricingBlock<TSource = PricingBlockItem[]>(props: PricingBlockProps<TSource>) {
  const tiers = useAdaptedData(props);
  const status = resolveDataStatus(props.status, !tiers?.length);
  const labels = useMemo(
    () => ({ ...DEFAULT_PRICING_BLOCK_LABELS, ...props.labels }),
    [props.labels],
  );
  const { active, select } = useCycle(props);
  const variant = props.variant ?? "default";

  return (
    <div
      {...nativeDivProps(props)}
      data-slot="pricing-block"
      data-variant={variant}
      data-status={status}
      aria-busy={status === "loading" || undefined}
      className={cn(
        "@container flex w-full flex-col",
        props.compact ? "gap-5" : "gap-7",
        props.className,
      )}
    >
      <BillingToggleBar
        yearly={active === "yearly"}
        discountBadge={props.discountBadge}
        labels={labels}
        onYearlyChange={(yearly) => select(yearly ? "yearly" : "monthly")}
      />
      <DataState
        status={status}
        error={props.error}
        onRetry={props.onRetry}
        loadingState={props.loadingState}
        emptyState={props.emptyState}
        errorState={props.errorState}
        labels={labels}
        skeletonRows={3}
      >
        {tiers && <TierGrid props={props} tiers={tiers} cycle={active} labels={labels} />}
      </DataState>
    </div>
  );
}
