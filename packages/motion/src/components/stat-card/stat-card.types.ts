import type { ComponentProps, ReactNode } from "react";

export type StatCardSurface = "clean" | "classic";

export type StatCardLayout = "stacked" | "inline";

export interface StatSparklinePoint {
  label: string;
  value: number;
}

export interface StatSparklineProps {
  data: readonly StatSparklinePoint[];
  variant?: "area" | "bar";
  color?: string;
  formatValue?: (n: number) => string;
  activeIndex?: number;
  onActiveIndexChange?: (index: number) => void;
  ariaLabel?: string;
  className?: string;
}

export interface StatCardProps extends Omit<ComponentProps<"article">, "onClick" | "title"> {
  label: string;
  value: number | string;
  format?: (n: number) => string;
  change?: number;
  changeFormat?: (n: number) => string;
  changeLabel?: string;
  lowerIsBetter?: boolean;
  icon?: ReactNode;
  chart?: ReactNode;
  layout?: StatCardLayout;
  footer?: ReactNode;
  loading?: boolean;
  href?: string;
  onClick?: () => void;
  action?: ReactNode;
  selected?: boolean;
  surface?: StatCardSurface;
}
