/**
 * PricingBlock 的类型定义。
 */
import type { DataSourceProps, DataStateLabels, DataStatusProps } from "@matt-ui/ui/data-state";
import type { ComponentProps, ReactNode } from "react";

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
