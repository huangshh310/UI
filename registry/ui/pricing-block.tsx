// 本文件由 scripts/generate-registry.mjs 从组件源码生成，请勿手工修改。
"use client";

/**
 * PricingBlock：组合 StretchSwitch 计费周期切换与 NumberFlow 滚动数字的套餐定价区块。
 * 套餐数据由使用者提供（data，可经 adapter 从自有接口数据转换），组件负责周期切换、价格滚动、
 * 加载 / 空 / 错误状态与选择套餐回调。
 */

import {
  DEFAULT_DATA_STATE_LABELS,
  DataState,
  resolveDataStatus,
  type DataSourceProps,
  type DataStateLabels,
  type DataStatusProps,
  useAdaptedData,
} from "@/components/ui/data-state";
import { NumberFlow } from "@/components/ui/number-flow";
import { StretchSwitch } from "@/components/ui/stretch-switch";
import { cn } from "@/lib/utils";
import { Check } from "lucide-react";
import { type ComponentProps, type ReactNode, useMemo, useState } from "react";

export const DEFAULT_PRICING_BLOCK_LABELS: PricingBlockLabels = {
  ...DEFAULT_DATA_STATE_LABELS,
  empty: "暂无可选套餐",
  monthly: "按月计费",
  yearly: "按年计费",
  recommended: "最受欢迎",
  period: "/月",
  freeNote: "永久免费使用",
  monthlyNote: "按月灵活订阅，随时取消",
  yearlyNote: "按年一次结算，随时可调整方案",
};

export const TIER_CARD_BASE =
  "relative flex flex-col rounded-[24px] border border-solid transition-[border-color,box-shadow,transform] duration-(--ui-duration-fast)";

export const TIER_CARD_STANDARD: Record<PricingBlockVariant, string> = {
  default:
    "border-border/80 bg-card text-card-foreground shadow-xs hover:border-foreground/20 hover:shadow-sm dark:border-white/10 dark:hover:border-white/20",
  spotlight:
    "border-border/80 bg-card text-card-foreground shadow-xs hover:border-foreground/20 dark:border-white/10 dark:hover:border-white/20",
  minimal:
    "border-border/75 bg-secondary/25 text-foreground shadow-none hover:border-foreground/20 dark:border-white/10 dark:bg-white/[0.02]",
};

export const TIER_CARD_FEATURED: Record<PricingBlockVariant, string> = {
  default:
    "border-primary bg-primary text-primary-foreground shadow-lg ring-1 ring-primary/15 dark:shadow-[0_18px_40px_rgba(0,0,0,0.45)]",
  spotlight:
    "border-signal/60 bg-card text-card-foreground shadow-md ring-1 ring-signal/20 dark:border-signal/55 dark:ring-signal/25",
  minimal:
    "border-foreground/30 bg-card text-card-foreground shadow-sm dark:border-white/22 dark:bg-card",
};

export const TIER_CTA_BASE =
  "inline-flex h-10.5 w-full cursor-pointer items-center justify-center rounded-full border border-solid font-sans text-sm font-medium transition-[background-color,border-color,transform,opacity] duration-(--ui-duration-fast) active:scale-[0.98] motion-reduce:active:scale-100 outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring focus-visible:outline-solid";

export const TIER_CTA_FEATURED: Record<PricingBlockVariant, string> = {
  default: "border-transparent bg-primary-foreground text-primary hover:opacity-92",
  spotlight:
    "border-transparent bg-signal text-signal-foreground shadow-[inset_0_1px_0_rgba(255,255,255,0.22)] hover:bg-signal/92",
  minimal: "border-transparent bg-primary text-primary-foreground hover:bg-primary/90",
};

export const TIER_CTA_STANDARD =
  "border-border/80 bg-secondary/75 text-foreground hover:border-foreground/20 hover:bg-accent dark:border-white/10 dark:bg-white/[0.06] dark:hover:bg-white/[0.11]";

export const TIER_BADGE_STYLE: Record<PricingBlockVariant, string> = {
  default: "bg-black/22 text-primary-foreground",
  spotlight: "bg-signal/12 text-info dark:bg-signal/22",
  minimal: "bg-secondary text-foreground",
};
export type BillingCycle = "monthly" | "yearly";
export type PricingBlockVariant = "default" | "spotlight" | "minimal";

/** 单个套餐档位：由使用者提供，或经 adapter 从自有接口数据转换 */
export interface PricingBlockItem {
  id: string;
  name: string;
  description?: string;
  monthlyPrice: number;
  yearlyPrice: number;
  features: string[];
  /** 套餐按钮文字；提供 onSelectPlan 时渲染 */
  ctaLabel: string;
  recommended?: boolean;
  /** 右上角角标文案；推荐档省略时显示 labels.recommended */
  badge?: string;
  /** 价格下方补充说明；省略时按价格与周期取 labels 中的默认说明 */
  highlightNote?: string;
  /** 价格周期后缀；省略时取 labels.period */
  periodLabel?: string;
}

/** 组件内部生成的全部文案 */
export interface PricingBlockLabels extends DataStateLabels {
  monthly: string;
  yearly: string;
  recommended: string;
  period: string;
  freeNote: string;
  monthlyNote: string;
  yearlyNote: string;
}

export interface PricingBlockBaseProps
  extends Omit<ComponentProps<"div">, "children" | "onChange">, DataStatusProps {
  /** 视觉风格：反色高光主推、品牌蓝描边聚焦或极简发丝 */
  variant?: PricingBlockVariant;
  /** 受控计费周期 */
  cycle?: BillingCycle;
  /** 非受控初始计费周期 */
  defaultCycle?: BillingCycle;
  onCycleChange?: (cycle: BillingCycle) => void;
  /** 货币前缀符号，默认 "¥"；提供 formatValue 时由其自行包含 */
  currency?: string;
  /** 覆盖价格格式化 */
  formatValue?: (value: number, cycle: BillingCycle) => string;
  /** 年付开关旁的优惠角标，省略时不渲染 */
  discountBadge?: ReactNode;
  /** 紧凑模式，减小卡片内边距与网格间距 */
  compact?: boolean;
  /** 覆盖组件内部文案 */
  labels?: Partial<PricingBlockLabels>;
  /** 点击套餐按钮时回调；未提供时不渲染套餐按钮 */
  onSelectPlan?: (tierId: string, cycle: BillingCycle, tier: PricingBlockItem) => void;
}

export type PricingBlockProps<TSource = PricingBlockItem[]> = PricingBlockBaseProps &
  DataSourceProps<PricingBlockItem[], TSource>;
const FeatureList = ({
  features,
  inverted,
  spotlightFeatured,
}: {
  features: string[];
  inverted: boolean;
  spotlightFeatured: boolean;
}) => (
  <ul
    data-slot="pricing-tier-features"
    className={cn(
      "m-0 flex flex-1 list-none flex-col gap-2.5 p-0 pt-2 text-[13px]",
      inverted ? "text-primary-foreground" : "text-muted-foreground",
    )}
  >
    {features.map((feat) => (
      <li key={feat} className="flex items-start gap-2.5 leading-snug">
        <span
          aria-hidden="true"
          className={cn(
            "mt-0.5 inline-flex size-4 shrink-0 items-center justify-center rounded-full",
            inverted
              ? "bg-black/22 text-primary-foreground"
              : spotlightFeatured
                ? "bg-signal/12 text-info dark:bg-signal/22"
                : "bg-secondary text-foreground/80",
          )}
        >
          <Check className="size-2.5 stroke-[2.5]" />
        </span>
        <span>{feat}</span>
      </li>
    ))}
  </ul>
);

interface TierHeaderProps {
  tier: PricingBlockItem;
  variant: PricingBlockVariant;
  featured: boolean;
  inverted: boolean;
  recommendedLabel: string;
}

const TierHeader = ({ tier, variant, featured, inverted, recommendedLabel }: TierHeaderProps) => {
  const badgeLabel = tier.badge ?? (featured ? recommendedLabel : undefined);
  return (
    <div data-slot="pricing-tier-header">
      <div className="flex items-center justify-between gap-2">
        <p
          className={cn(
            "m-0 font-sans text-base font-semibold tracking-[-0.02em]",
            inverted ? "text-primary-foreground" : "text-foreground",
          )}
        >
          {tier.name}
        </p>
        {badgeLabel && (
          <span
            className={cn(
              "rounded-full px-2.5 py-0.5 text-[11px] font-medium",
              featured
                ? TIER_BADGE_STYLE[variant]
                : "border border-solid border-border/80 bg-secondary text-muted-foreground dark:border-white/10",
            )}
          >
            {badgeLabel}
          </span>
        )}
      </div>
      {tier.description && (
        <p
          className={cn(
            "m-0 mt-1.5 text-xs leading-relaxed",
            inverted ? "text-primary-foreground" : "text-muted-foreground",
          )}
        >
          {tier.description}
        </p>
      )}
    </div>
  );
};

interface TierCardProps {
  tier: PricingBlockItem;
  cycle: BillingCycle;
  variant: PricingBlockVariant;
  currency: string;
  compact: boolean;
  labels: PricingBlockLabels;
  formatValue?: (value: number) => string;
  /** 未提供时不渲染套餐按钮 */
  onPick?: () => void;
}

const resolveBillingNote = (
  tier: PricingBlockItem,
  cycle: BillingCycle,
  price: number,
  labels: PricingBlockLabels,
) => {
  if (tier.highlightNote) return tier.highlightNote;
  if (price === 0) return labels.freeNote;
  return cycle === "yearly" ? labels.yearlyNote : labels.monthlyNote;
};

const TierPriceBlock = ({
  price,
  currency,
  periodLabel,
  note,
  compact,
  inverted,
  formatValue,
}: {
  price: number;
  currency: string;
  periodLabel: string;
  note: string;
  compact: boolean;
  inverted: boolean;
  formatValue?: (value: number) => string;
}) => (
  <div
    data-slot="pricing-tier-price"
    className={cn("flex flex-col gap-1", compact ? "my-4" : "my-6")}
  >
    <div className="flex items-baseline gap-1">
      <NumberFlow
        value={price}
        prefix={formatValue ? undefined : currency}
        formatValue={formatValue}
        suffix={periodLabel}
        className={cn(
          "font-semibold tracking-[-0.03em] tabular-nums",
          compact ? "text-3xl" : "text-4xl",
          inverted ? "text-primary-foreground" : "text-foreground",
        )}
        format={{ maximumFractionDigits: 0 }}
      />
    </div>
    <p
      className={cn(
        "m-0 text-[11px]",
        inverted ? "text-primary-foreground" : "text-muted-foreground",
      )}
    >
      {note}
    </p>
  </div>
);

const TierCta = ({
  label,
  compact,
  featured,
  variant,
  onPick,
}: {
  label: string;
  compact: boolean;
  featured: boolean;
  variant: PricingBlockVariant;
  onPick: () => void;
}) => (
  <button
    type="button"
    data-slot="pricing-tier-cta"
    onClick={onPick}
    className={cn(
      TIER_CTA_BASE,
      compact ? "mt-5 h-9.5 text-xs" : "mt-6",
      featured ? TIER_CTA_FEATURED[variant] : TIER_CTA_STANDARD,
    )}
  >
    {label}
  </button>
);

const TierCard = (props: TierCardProps) => {
  const { tier, cycle, variant, compact, labels, onPick } = props;
  const price = cycle === "yearly" ? tier.yearlyPrice : tier.monthlyPrice;
  const featured = Boolean(tier.recommended);
  const inverted = featured && variant === "default";
  const spotlightFeatured = featured && variant === "spotlight";

  return (
    <div
      data-slot="pricing-tier"
      data-featured={featured ? "" : undefined}
      className={cn(
        TIER_CARD_BASE,
        compact ? "p-5" : "p-6",
        featured ? TIER_CARD_FEATURED[variant] : TIER_CARD_STANDARD[variant],
      )}
    >
      <TierHeader
        tier={tier}
        variant={variant}
        featured={featured}
        inverted={inverted}
        recommendedLabel={labels.recommended}
      />
      <TierPriceBlock
        price={price}
        currency={props.currency}
        periodLabel={tier.periodLabel ?? labels.period}
        note={resolveBillingNote(tier, cycle, price, labels)}
        compact={compact}
        inverted={inverted}
        formatValue={props.formatValue}
      />
      <FeatureList
        features={tier.features}
        inverted={inverted}
        spotlightFeatured={spotlightFeatured}
      />
      {onPick && (
        <TierCta
          label={tier.ctaLabel}
          compact={compact}
          featured={featured}
          variant={variant}
          onPick={onPick}
        />
      )}
    </div>
  );
};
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
