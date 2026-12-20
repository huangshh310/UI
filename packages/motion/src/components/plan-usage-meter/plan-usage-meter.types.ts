import type { ComponentProps } from "react";

export type PlanUsageMeterSurface = "clean" | "classic";

export type PlanUsageState = "ok" | "warn" | "limit";

export interface PlanUsageCategory {
  label: string;
  value: number;
  color?: string;
}

export interface PlanUsageLimit {
  label: string;
  used: number;
  /** 省略或传 null 表示无上限（展示 ∞ 斜纹轨道） */
  total?: number | null;
  unit?: string;
  decimals?: number;
}

export interface PlanUsagePeriod {
  id: string;
  label: string;
}

export interface PlanUsageDay {
  label: string;
  /** 未来日期传 null 显示为平底存根 */
  value: number | null;
}

export interface PlanUsageMeterProps extends Omit<ComponentProps<"article">, "title"> {
  total: number;
  used: PlanUsageCategory[];
  limits?: PlanUsageLimit[];
  periods?: PlanUsagePeriod[];
  period?: string;
  defaultPeriod?: string;
  onPeriodChange?: (id: string) => void;
  resetAt?: Date | string | number;
  daily?: PlanUsageDay[];
  onUpgrade?: (state: PlanUsageState) => void;
  title?: string;
  plan?: string;
  unit?: string;
  warnAt?: number;
  upgradeLabel?: string;
  topUpLabel?: string;
  surface?: PlanUsageMeterSurface;
}
