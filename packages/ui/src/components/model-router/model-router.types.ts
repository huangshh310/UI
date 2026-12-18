import type { ComponentProps, ReactNode } from "react";

export type ModelRouterSurface = "clean" | "classic";

export interface RouterModel {
  id: string;
  name: string;
  provider?: string;
  logo?: ReactNode;
  color?: string;
  /** P95 延迟（单位：秒） */
  p95: number;
  /** 每 1K tokens 价格（单位：美元） */
  cost: number;
}

export interface RouterStrategy {
  id: string;
  label: string;
  /** 按模型 ID 映射的流量权重，组件自动归一化为 100% */
  shares?: Record<string, number>;
}

export interface RouterFallback {
  enabled: boolean;
  from: string;
  to: string;
}

export interface RouterPolicy {
  strategy: string;
  fallback: RouterFallback;
}

export interface ModelRouterProps extends Omit<ComponentProps<"section">, "onChange" | "title"> {
  models: readonly RouterModel[];
  strategies: readonly RouterStrategy[];
  live: RouterPolicy;
  version?: number;
  environment?: string;
  onDeploy?: (policy: RouterPolicy) => void | Promise<void>;
  onChange?: (policy: RouterPolicy) => void;
  title?: string;
  surface?: ModelRouterSurface;
  currencySymbol?: string;
}
