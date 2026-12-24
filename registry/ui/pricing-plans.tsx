// 本文件由 scripts/generate-registry.mjs 从组件源码生成，请勿手工修改。
import {
  DataState,
  resolveDataStatus,
  type DataSourceProps,
  type DataStateLabels,
  type DataStatusProps,
  useAdaptedData,
} from "@/components/ui/data-state";
import { cn } from "@/lib/utils";
import { Check, ChevronUp } from "lucide-react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import {
  type CSSProperties,
  type ComponentProps,
  type ReactNode,
  useId,
  useMemo,
  useState,
} from "react";

export const pricingRootClass = (variant: PricingPlansStyleVariant) =>
  cn(
    "@container relative box-border flex w-full max-w-[920px] min-w-0 flex-col items-center text-foreground antialiased",
    variant === "classic"
      ? "rounded-2xl bg-secondary/55 px-4 py-7 shadow-[0_0_0_0.5px_var(--ui-border)] @[640px]:px-6"
      : "bg-transparent",
  );

export const pricingTitleClass = (variant: PricingPlansStyleVariant) =>
  cn(
    "m-0 text-center text-foreground",
    variant === "classic"
      ? "text-xl leading-7 font-semibold tracking-[-0.015em]"
      : "text-2xl leading-8 font-medium tracking-[-0.02em]",
  );

export const pricingSubtitleClass = (variant: PricingPlansStyleVariant) =>
  cn(
    "m-0 mt-1.5 text-center text-muted-foreground",
    variant === "classic" ? "text-[15px] leading-6" : "text-[13px] leading-5",
  );

export const pricingGridClass = (count: number) => {
  if (count <= 1) return "grid w-full max-w-[340px] grid-cols-1 gap-4";
  if (count === 2) return "grid w-full max-w-[680px] grid-cols-1 gap-4 @[580px]:grid-cols-2";
  if (count === 4) return "grid w-full max-w-[680px] grid-cols-1 gap-4 @[580px]:grid-cols-2";
  return "grid w-full max-w-[420px] grid-cols-1 gap-4 @[780px]:max-w-none @[780px]:grid-cols-3";
};

export const pricingCardClass = (variant: PricingPlansStyleVariant, featured: boolean) =>
  cn(
    "box-border flex min-w-0 flex-col self-start bg-card text-left transition-shadow duration-(--ui-duration-fast) motion-reduce:transition-none",
    variant === "classic" ? "rounded-[14px] p-4" : "rounded-[12px] p-5",
    variant === "classic" &&
      (featured
        ? "border border-signal shadow-[0_0_0_3px_var(--ui-info-soft)]"
        : "border border-border shadow-[0_1px_2px_rgba(0,0,0,0.04)]"),
    variant === "clean" &&
      (featured
        ? "shadow-[0_0_0_0.5px_var(--ui-signal),0_2px_10px_-2px_rgba(0,112,214,0.12)]"
        : "shadow-[0_0_0_0.5px_var(--ui-border),0_1px_2px_rgba(0,0,0,0.05)]"),
  );

export const pricingCtaClass = (variant: PricingPlansStyleVariant, featured: boolean) => {
  const solid = variant === "classic" || featured;
  return cn(
    "box-border inline-flex w-full cursor-pointer appearance-none items-center justify-center rounded-lg border-0 px-3 text-xs font-medium transition-all duration-(--ui-duration-fast) outline-none active:scale-[0.99] focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring motion-reduce:transition-none motion-reduce:active:scale-100",
    variant === "classic"
      ? "h-7 [@media(pointer:coarse)]:h-9"
      : "h-8 [@media(pointer:coarse)]:h-10",
    solid
      ? "bg-primary text-primary-foreground hover:bg-primary/90"
      : "bg-card text-foreground shadow-[0_0_0_0.5px_var(--ui-border),0_1px_2px_rgba(0,0,0,0.04)] hover:bg-secondary/60",
  );
};

export const pricingBillingTrackClass = (variant: PricingPlansStyleVariant) =>
  cn(
    "m-0 mt-5 border-0 relative box-border p-0.5 select-none",
    variant === "classic"
      ? "grid w-[188px] grid-cols-2 rounded-[10px] bg-card shadow-[0_0_0_0.5px_var(--ui-border)]"
      : "inline-flex items-center rounded-lg bg-secondary/80",
  );
export type PricingPlansStyleVariant = "clean" | "classic";
export type PricingBillingCycle = "monthly" | "yearly";

export interface PricingLimitItem {
  label: string;
  value: string;
  icon?: ReactNode;
}

export interface PricingIntegrationIcon {
  name: string;
  icon: ReactNode;
  accent?: string;
  filled?: boolean;
}

export interface PricingIntegrationsMeta {
  heading?: string;
  cadence: string;
  syncLabel?: string;
  selectionNote: string;
  items: readonly PricingIntegrationIcon[];
}

export interface PricingFeatureItem {
  label: string;
  included: boolean;
}

export interface PricingPlanItem {
  id: string;
  name: string;
  badge?: string;
  monthlyPrice: number | "custom";
  yearlyPrice: number | "custom";
  ctaLabel?: string;
  limits: readonly PricingLimitItem[];
  integrations?: PricingIntegrationsMeta;
  features: readonly PricingFeatureItem[];
  onSelect?: (billing: PricingBillingCycle) => void;
}

export interface PricingPlansData {
  title?: string;
  subtitle?: string;
  currency?: string;
  plans: readonly PricingPlanItem[];
}

export interface PricingPlansLabels extends DataStateLabels {
  regionLabel: string;
  billingGroupLabel: string;
  monthlyLabel: string;
  yearlyLabel: string;
  perMonthSuffix: string;
  billedYearlyNote: string;
  billedMonthlyNote: string;
  customPriceLabel: string;
  defaultCtaLabel: string;
  showDetailsLabel: string;
  hideDetailsLabel: string;
  integrationsHeading: string;
  nativeSyncLabel: string;
  featureExcludedSr: string;
}

export interface PricingPlansBaseProps
  extends Omit<ComponentProps<"section">, "title">, DataStatusProps {
  variant?: PricingPlansStyleVariant;
  title?: string;
  subtitle?: string;
  currency?: string;
  plans?: readonly PricingPlanItem[];
  defaultBilling?: PricingBillingCycle;
  billing?: PricingBillingCycle;
  defaultExpanded?: boolean;
  labels?: Partial<PricingPlansLabels>;
  onBillingChange?: (billing: PricingBillingCycle) => void;
  onSelectPlan?: (plan: PricingPlanItem, billing: PricingBillingCycle) => void;
}

export type PricingPlansProps<TSource = PricingPlansData> = PricingPlansBaseProps &
  DataSourceProps<PricingPlansData, TSource>;
const DEFAULT_PRICING_LABELS: PricingPlansLabels = {
  loading: "正在加载定价方案",
  empty: "暂无定价方案",
  error: "定价方案加载失败",
  retry: "重试",
  regionLabel: "订阅定价方案",
  billingGroupLabel: "计费周期",
  monthlyLabel: "月付",
  yearlyLabel: "年付",
  perMonthSuffix: "每月",
  billedYearlyNote: "按年计费",
  billedMonthlyNote: "按月计费",
  customPriceLabel: "定制报价",
  defaultCtaLabel: "开始免费试用",
  showDetailsLabel: "展开详情",
  hideDetailsLabel: "收起详情",
  integrationsHeading: "集成能力",
  nativeSyncLabel: "原生同步",
  featureExcludedSr: "当前方案不包含：",
};

const ISO_CODE_PATTERN = /^[A-Za-z]{3}$/;

const formatPlanPrice = (amount: number, currency: string): string => {
  const hasCents = Math.abs(amount % 1) > 0.001;
  const trimmed = currency.trim() || "$";
  if (ISO_CODE_PATTERN.test(trimmed)) {
    try {
      return new Intl.NumberFormat("en-US", {
        style: "currency",
        currency: trimmed.toUpperCase(),
        minimumFractionDigits: hasCents ? 2 : 0,
        maximumFractionDigits: hasCents ? 2 : 0,
      }).format(amount);
    } catch {
      // 回退到前缀拼接格式
    }
  }
  const formatted = new Intl.NumberFormat("en-US", {
    minimumFractionDigits: hasCents ? 2 : 0,
    maximumFractionDigits: hasCents ? 2 : 0,
  }).format(amount);
  return `${trimmed}${formatted}`;
};

const computeMaxYearlyDiscount = (plans: readonly PricingPlanItem[]): number => {
  let maxDiscount = 0;
  for (const plan of plans) {
    if (typeof plan.monthlyPrice !== "number" || typeof plan.yearlyPrice !== "number") continue;
    if (plan.monthlyPrice <= 0 || plan.yearlyPrice >= plan.monthlyPrice) continue;
    const pct = Math.round(((plan.monthlyPrice - plan.yearlyPrice) / plan.monthlyPrice) * 100);
    if (pct > maxDiscount) maxDiscount = pct;
  }
  return maxDiscount;
};
interface PricingHeaderProps {
  title: string;
  subtitle?: string;
  billing: PricingBillingCycle;
  discountPercent: number;
  variant: PricingPlansStyleVariant;
  labels: PricingPlansLabels;
  onBillingChange: (next: PricingBillingCycle) => void;
}

const BILLING_CYCLES: readonly PricingBillingCycle[] = ["monthly", "yearly"];

function BillingOption({
  cycle,
  active,
  groupId,
  discountPercent,
  variant,
  labels,
  transition,
  onSelect,
}: {
  cycle: PricingBillingCycle;
  active: boolean;
  groupId: string;
  discountPercent: number;
  variant: PricingPlansStyleVariant;
  labels: PricingPlansLabels;
  transition: { duration: number; ease?: readonly [number, number, number, number] };
  onSelect: () => void;
}) {
  const showDiscount = cycle === "yearly" && variant === "clean" && discountPercent > 0;
  return (
    <label
      className={`relative z-10 inline-flex h-7 cursor-pointer items-center justify-center gap-1.5 rounded-md px-3 text-xs font-medium transition-colors duration-(--ui-duration-fast) motion-reduce:transition-none [@media(pointer:coarse)]:h-9 ${
        active ? "text-foreground" : "text-muted-foreground hover:text-foreground"
      }`}
    >
      <input
        type="radio"
        name={`pp-billing-${groupId}`}
        value={cycle}
        checked={active}
        onChange={onSelect}
        className="peer sr-only"
      />
      {active ? (
        <motion.span
          layoutId={`pp-billing-thumb-${groupId}`}
          transition={transition}
          className="pointer-events-none absolute inset-0 -z-10 rounded-[6px] bg-card shadow-[0_0_0_0.5px_var(--ui-border),0_1px_2px_rgba(0,0,0,0.06)] peer-focus-visible:outline-2 peer-focus-visible:outline-solid peer-focus-visible:outline-offset-1 peer-focus-visible:outline-ring"
        />
      ) : null}
      <span>{cycle === "monthly" ? labels.monthlyLabel : labels.yearlyLabel}</span>
      {showDiscount ? (
        <span className="inline-flex h-4 items-center rounded bg-info-soft px-1 text-[10px] leading-none font-medium text-info tabular-nums">
          −{discountPercent}%
        </span>
      ) : null}
    </label>
  );
}

function PricingHeader({
  title,
  subtitle,
  billing,
  discountPercent,
  variant,
  labels,
  onBillingChange,
}: PricingHeaderProps) {
  const groupId = useId();
  const reducedMotion = useReducedMotion();
  const transition = reducedMotion
    ? { duration: 0 }
    : { duration: 0.36, ease: [0.32, 0.72, 0.24, 1] as const };

  return (
    <header className="mb-6 flex w-full flex-col items-center">
      <h2 className={pricingTitleClass(variant)}>{title}</h2>
      {subtitle ? <p className={pricingSubtitleClass(variant)}>{subtitle}</p> : null}

      <fieldset aria-label={labels.billingGroupLabel} className={pricingBillingTrackClass(variant)}>
        {BILLING_CYCLES.map((cycle) => (
          <BillingOption
            key={cycle}
            cycle={cycle}
            active={billing === cycle}
            groupId={groupId}
            discountPercent={discountPercent}
            variant={variant}
            labels={labels}
            transition={transition}
            onSelect={() => onBillingChange(cycle)}
          />
        ))}
      </fieldset>
    </header>
  );
}
function PlanLimitsList({ limits }: { limits: readonly PricingLimitItem[] }) {
  return (
    <ul className="m-0 flex list-none flex-col gap-2.5 p-0">
      {limits.map((limit) => (
        <li
          key={limit.label}
          className="flex items-center justify-between gap-2 text-xs leading-4.5"
        >
          <span
            title={limit.label}
            className="inline-flex min-w-0 items-center gap-2 text-muted-foreground"
          >
            {limit.icon ? (
              <span
                aria-hidden="true"
                className="inline-flex size-3.5 shrink-0 items-center justify-center [&>svg]:size-3.5"
              >
                {limit.icon}
              </span>
            ) : null}
            <span className="truncate">{limit.label}</span>
          </span>
          <span className="shrink-0 font-medium text-foreground tabular-nums">{limit.value}</span>
        </li>
      ))}
    </ul>
  );
}

function PlanDetailsToggle({
  detailsId,
  expanded,
  labels,
  onToggle,
}: {
  detailsId: string;
  expanded: boolean;
  labels: PricingPlansLabels;
  onToggle: () => void;
}) {
  return (
    <button
      type="button"
      aria-expanded={expanded}
      aria-controls={detailsId}
      onClick={onToggle}
      className="mt-3.5 inline-flex w-full cursor-pointer appearance-none items-center justify-center gap-1 rounded-md border-0 bg-transparent py-1 text-xs font-medium text-muted-foreground transition-colors duration-(--ui-duration-fast) outline-none hover:text-foreground focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring motion-reduce:transition-none [@media(pointer:coarse)]:py-2"
    >
      <span>{expanded ? labels.hideDetailsLabel : labels.showDetailsLabel}</span>
      <ChevronUp
        aria-hidden="true"
        strokeWidth={1.7}
        className={`size-3.5 transition-transform duration-300 ease-(--ui-ease-standard) motion-reduce:transition-none ${
          expanded ? "rotate-0" : "rotate-180"
        }`}
      />
    </button>
  );
}

interface PricingPlanCardProps {
  plan: PricingPlanItem;
  billing: PricingBillingCycle;
  currency: string;
  variant: PricingPlansStyleVariant;
  defaultExpanded: boolean;
  labels: PricingPlansLabels;
  onSelectPlan?: (plan: PricingPlanItem, billing: PricingBillingCycle) => void;
}

function PlanCardHeader({ name, badge }: { name: string; badge?: string }) {
  return (
    <div className="flex items-center justify-between gap-2">
      <h3 title={name} className="m-0 truncate text-[13px] leading-5 font-medium text-foreground">
        {name}
      </h3>
      {badge ? (
        <span
          title={badge}
          className="inline-flex h-5 max-w-[45%] shrink-0 items-center truncate rounded bg-info-soft px-1.5 text-[11px] leading-4 font-medium text-info"
        >
          {badge}
        </span>
      ) : null}
    </div>
  );
}

function PlanCardCtaAndLimits({
  variant,
  featured,
  ctaText,
  limits,
  onSelect,
}: {
  variant: PricingPlansStyleVariant;
  featured: boolean;
  ctaText: string;
  limits: readonly PricingLimitItem[];
  onSelect: () => void;
}) {
  const cta = (
    <button
      type="button"
      data-primary={featured || variant === "classic" ? "true" : undefined}
      title={ctaText}
      onClick={onSelect}
      className={pricingCtaClass(variant, featured)}
    >
      <span className="truncate">{ctaText}</span>
    </button>
  );
  if (variant === "classic") {
    return (
      <>
        <hr className="my-3.5 border-0 border-t border-border" />
        <PlanLimitsList limits={limits} />
        <div className="mt-4">{cta}</div>
      </>
    );
  }
  return (
    <>
      <div className="mt-4">{cta}</div>
      <div className="mt-4 pt-4 shadow-[inset_0_0.5px_0_0_var(--ui-border)]">
        <PlanLimitsList limits={limits} />
      </div>
    </>
  );
}

function PricingPlanCard(props: PricingPlanCardProps) {
  const { plan, billing, currency, variant, defaultExpanded, labels, onSelectPlan } = props;
  const detailsId = useId();
  const [expanded, setExpanded] = useState(defaultExpanded);
  const featured = Boolean(plan.badge);
  const activePrice = billing === "yearly" ? plan.yearlyPrice : plan.monthlyPrice;

  const handleSelect = () => {
    plan.onSelect?.(billing);
    onSelectPlan?.(plan, billing);
  };

  return (
    <article data-pp-card={plan.id} className={pricingCardClass(variant, featured)}>
      <PlanCardHeader name={plan.name} badge={plan.badge} />
      <PricingPriceBlock
        price={activePrice}
        billing={billing}
        currency={currency}
        variant={variant}
        labels={labels}
      />
      <PlanCardCtaAndLimits
        variant={variant}
        featured={featured}
        ctaText={plan.ctaLabel ?? labels.defaultCtaLabel}
        limits={plan.limits}
        onSelect={handleSelect}
      />
      <PlanDetailsToggle
        detailsId={detailsId}
        expanded={expanded}
        labels={labels}
        onToggle={() => setExpanded((prev) => !prev)}
      />
      <PricingCardDetails
        detailsId={detailsId}
        expanded={expanded}
        integrations={plan.integrations}
        features={plan.features}
        variant={variant}
        labels={labels}
      />
    </article>
  );
}
interface PricingPriceBlockProps {
  price: number | "custom";
  billing: PricingBillingCycle;
  currency: string;
  variant: PricingPlansStyleVariant;
  labels: PricingPlansLabels;
}

const priceValueClass = (variant: PricingPlansStyleVariant) =>
  variant === "classic"
    ? "text-xl leading-7 font-semibold tracking-[-0.02em] text-foreground tabular-nums"
    : "text-2xl leading-8 font-medium tracking-[-0.02em] text-foreground tabular-nums";

function AnimatedPriceDigits({
  formatted,
  billing,
  variant,
}: {
  formatted: string;
  billing: PricingBillingCycle;
  variant: PricingPlansStyleVariant;
}) {
  const reducedMotion = useReducedMotion();

  return (
    <span className={`inline-flex overflow-hidden ${priceValueClass(variant)}`}>
      <span className="sr-only">{formatted}</span>
      <span aria-hidden="true" className="inline-flex">
        <AnimatePresence initial={false} mode="popLayout">
          {Array.from(formatted).map((char, index) => (
            <motion.span
              key={`${billing}-${index}-${char}`}
              initial={reducedMotion ? false : { y: 7, opacity: 0, filter: "blur(2px)" }}
              animate={{ y: 0, opacity: 1, filter: "blur(0px)" }}
              transition={
                reducedMotion
                  ? { duration: 0 }
                  : { duration: 0.46, delay: index * 0.025, ease: [0.22, 1, 0.36, 1] }
              }
              className="inline-block"
            >
              {char}
            </motion.span>
          ))}
        </AnimatePresence>
      </span>
    </span>
  );
}

function PricingPriceBlock({ price, billing, currency, variant, labels }: PricingPriceBlockProps) {
  const isCustom = typeof price !== "number";
  const formatted = isCustom ? labels.customPriceLabel : formatPlanPrice(price, currency);
  const subline = isCustom
    ? "\u00A0"
    : billing === "yearly"
      ? labels.billedYearlyNote
      : labels.billedMonthlyNote;

  return (
    <div className="mt-2.5 flex flex-col">
      <div className="flex items-baseline gap-1.5">
        {isCustom ? (
          <span className={priceValueClass(variant)}>{formatted}</span>
        ) : (
          <AnimatedPriceDigits formatted={formatted} billing={billing} variant={variant} />
        )}
        {!isCustom ? (
          <span className="text-xs leading-4 text-muted-foreground">
            {variant === "classic" ? `/${labels.perMonthSuffix}` : labels.perMonthSuffix}
          </span>
        ) : null}
      </div>
      {variant === "clean" ? (
        <span className="mt-0.5 text-xs leading-4 text-muted-foreground">{subline}</span>
      ) : null}
    </div>
  );
}
function IntegrationIconStrip({
  items,
  variant,
}: {
  items: PricingIntegrationsMeta["items"];
  variant: PricingPlansStyleVariant;
}) {
  return (
    <div
      className={`mt-0.5 flex flex-wrap items-center ${variant === "classic" ? "gap-2" : "gap-1.5"}`}
    >
      {items.map((item) => {
        const style: CSSProperties | undefined = item.accent
          ? item.filled
            ? { backgroundColor: item.accent, color: "#ffffff" }
            : { color: item.accent }
          : undefined;
        return (
          <span
            key={item.name}
            title={item.name}
            aria-label={item.name}
            style={style}
            className={`inline-flex shrink-0 items-center justify-center rounded-[5px] shadow-[0_0_0_0.5px_var(--ui-border)] ${
              variant === "classic" ? "size-7 [&>svg]:size-3.5" : "size-5 [&>svg]:size-3"
            } ${item.filled ? "" : "bg-card text-foreground"}`}
          >
            {item.icon}
          </span>
        );
      })}
    </div>
  );
}

function IntegrationsBlock({
  integrations,
  variant,
  labels,
}: {
  integrations: PricingIntegrationsMeta;
  variant: PricingPlansStyleVariant;
  labels: PricingPlansLabels;
}) {
  const heading = integrations.heading ?? labels.integrationsHeading;
  const syncLabel = integrations.syncLabel ?? labels.nativeSyncLabel;

  return (
    <div className="mb-3.5 flex flex-col gap-2">
      <div className="flex items-center justify-between gap-2">
        <span className="truncate text-[10px] leading-4 font-medium tracking-[0.05em] text-muted-foreground uppercase">
          {heading}
        </span>
        <span
          className={
            variant === "classic"
              ? "shrink-0 rounded bg-secondary px-1.5 py-0.5 text-[11px] leading-none font-medium text-muted-foreground"
              : "shrink-0 text-[11px] leading-4 text-muted-foreground"
          }
        >
          {integrations.cadence}
        </span>
      </div>
      <div className="flex items-center justify-between gap-2">
        <span
          title={syncLabel}
          className="inline-flex h-5 max-w-[60%] items-center truncate rounded bg-info-soft px-1.5 text-[11px] leading-4 font-medium text-info"
        >
          {syncLabel}
        </span>
        <span className="shrink-0 text-[11px] leading-4 text-muted-foreground tabular-nums">
          {integrations.selectionNote}
        </span>
      </div>
      <IntegrationIconStrip items={integrations.items} variant={variant} />
    </div>
  );
}

function FeatureChecklist({
  features,
  labels,
}: {
  features: readonly PricingFeatureItem[];
  labels: PricingPlansLabels;
}) {
  return (
    <ul className="m-0 flex list-none flex-col gap-2 p-0">
      {features.map((feature) => (
        <li
          key={feature.label}
          data-included={feature.included ? "true" : undefined}
          className={`flex items-start gap-2 text-xs leading-4.5 ${
            feature.included ? "text-foreground" : "text-muted-foreground"
          }`}
        >
          {feature.included ? (
            <Check
              aria-hidden="true"
              strokeWidth={1.8}
              className="mt-0.5 size-3.5 shrink-0 text-foreground"
            />
          ) : (
            <span
              aria-hidden="true"
              className="mt-0.5 inline-flex size-3.5 shrink-0 items-center justify-center"
            >
              —
            </span>
          )}
          <span>
            {feature.included ? null : <span className="sr-only">{labels.featureExcludedSr}</span>}
            {feature.label}
          </span>
        </li>
      ))}
    </ul>
  );
}

interface PricingCardDetailsProps {
  detailsId: string;
  expanded: boolean;
  integrations?: PricingIntegrationsMeta;
  features: readonly PricingFeatureItem[];
  variant: PricingPlansStyleVariant;
  labels: PricingPlansLabels;
}

function PricingCardDetails({
  detailsId,
  expanded,
  integrations,
  features,
  variant,
  labels,
}: PricingCardDetailsProps) {
  return (
    <div
      id={detailsId}
      aria-hidden={!expanded}
      inert={!expanded ? true : undefined}
      className={`grid transition-[grid-template-rows,opacity] duration-[440ms] ease-(--ui-ease-standard) motion-reduce:transition-none ${
        expanded ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0"
      }`}
    >
      <div className="overflow-hidden">
        <div className="pt-3.5 shadow-[inset_0_0.5px_0_0_var(--ui-border)]">
          {integrations ? (
            <IntegrationsBlock integrations={integrations} variant={variant} labels={labels} />
          ) : null}
          <FeatureChecklist features={features} labels={labels} />
        </div>
      </div>
    </div>
  );
}
const EMPTY_PLANS: readonly PricingPlanItem[] = [];

const pickSectionAttrs = (
  props: PricingPlansProps<unknown>,
): Omit<ComponentProps<"section">, "title"> => {
  const {
    data: _d,
    adapter: _a,
    status: _st,
    error: _e,
    onRetry: _r,
    loadingState: _ls,
    emptyState: _es,
    errorState: _ers,
    variant: _v,
    title: _t,
    subtitle: _su,
    currency: _c,
    plans: _pl,
    defaultBilling: _db,
    billing: _bi,
    defaultExpanded: _de,
    labels: _lb,
    onBillingChange: _obc,
    onSelectPlan: _osp,
    className: _cn,
    ...rest
  } = props;
  return rest;
};

const pickText = (direct: string | undefined, fallback: string | undefined, def: string) =>
  direct ?? fallback ?? def;

function PricingCardsGrid({
  plans,
  billing,
  currency,
  variant,
  defaultExpanded,
  labels,
  onSelectPlan,
}: {
  plans: readonly PricingPlanItem[];
  billing: PricingBillingCycle;
  currency: string;
  variant: PricingPlansStyleVariant;
  defaultExpanded: boolean;
  labels: PricingPlansLabels;
  onSelectPlan?: (plan: PricingPlanItem, billing: PricingBillingCycle) => void;
}) {
  return (
    <div className={pricingGridClass(plans.length)}>
      {plans.map((plan) => (
        <PricingPlanCard
          key={plan.id}
          plan={plan}
          billing={billing}
          currency={currency}
          variant={variant}
          defaultExpanded={defaultExpanded}
          labels={labels}
          onSelectPlan={onSelectPlan}
        />
      ))}
    </div>
  );
}

const resolvePricingMeta = <TSource,>(
  props: PricingPlansProps<TSource>,
  adapted: PricingPlansData | undefined,
) => ({
  variant: props.variant ?? "clean",
  defaultExpanded: props.defaultExpanded ?? true,
  title: pickText(props.title, adapted?.title, "选择适合的方案"),
  subtitle: props.subtitle ?? adapted?.subtitle,
  currency: pickText(props.currency, adapted?.currency, "$"),
});

function usePricingPlansState<TSource>(props: PricingPlansProps<TSource>) {
  const adapted = useAdaptedData<PricingPlansData, TSource>(props);
  const [innerBilling, setInnerBilling] = useState<PricingBillingCycle>(
    props.defaultBilling ?? "yearly",
  );
  const billing = props.billing ?? innerBilling;
  const plans = props.plans ?? adapted?.plans ?? EMPTY_PLANS;
  const meta = resolvePricingMeta(props, adapted);
  const labels = useMemo(() => ({ ...DEFAULT_PRICING_LABELS, ...props.labels }), [props.labels]);
  const discountPercent = useMemo(() => computeMaxYearlyDiscount(plans), [plans]);

  const handleBillingChange = (next: PricingBillingCycle) => {
    setInnerBilling(next);
    props.onBillingChange?.(next);
  };

  return { ...meta, billing, plans, labels, discountPercent, handleBillingChange };
}

export function PricingPlans<TSource = PricingPlansData>(props: PricingPlansProps<TSource>) {
  const s = usePricingPlansState(props);

  return (
    <section
      aria-label={s.labels.regionLabel}
      data-billing={s.billing}
      className={cn(pricingRootClass(s.variant), props.className)}
      {...pickSectionAttrs(props as PricingPlansProps<unknown>)}
    >
      <DataState
        status={resolveDataStatus(props.status, s.plans.length === 0)}
        error={props.error}
        onRetry={props.onRetry}
        loadingState={props.loadingState}
        emptyState={props.emptyState}
        errorState={props.errorState}
        labels={s.labels}
        skeletonRows={3}
        className="flex w-full flex-col items-center"
      >
        <PricingHeader
          title={s.title}
          subtitle={s.subtitle}
          billing={s.billing}
          discountPercent={s.discountPercent}
          variant={s.variant}
          labels={s.labels}
          onBillingChange={s.handleBillingChange}
        />
        <PricingCardsGrid
          plans={s.plans}
          billing={s.billing}
          currency={s.currency}
          variant={s.variant}
          defaultExpanded={s.defaultExpanded}
          labels={s.labels}
          onSelectPlan={props.onSelectPlan}
        />
      </DataState>
    </section>
  );
}
