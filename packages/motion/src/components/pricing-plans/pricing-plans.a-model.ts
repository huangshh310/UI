import type { PricingPlanItem, PricingPlansLabels } from "./pricing-plans.types.js";

export const DEFAULT_PRICING_LABELS: PricingPlansLabels = {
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

export const formatPlanPrice = (amount: number, currency: string): string => {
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

export const computeMaxYearlyDiscount = (plans: readonly PricingPlanItem[]): number => {
  let maxDiscount = 0;
  for (const plan of plans) {
    if (typeof plan.monthlyPrice !== "number" || typeof plan.yearlyPrice !== "number") continue;
    if (plan.monthlyPrice <= 0 || plan.yearlyPrice >= plan.monthlyPrice) continue;
    const pct = Math.round(((plan.monthlyPrice - plan.yearlyPrice) / plan.monthlyPrice) * 100);
    if (pct > maxDiscount) maxDiscount = pct;
  }
  return maxDiscount;
};
