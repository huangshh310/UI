import type { ComponentProps, ReactNode } from "react";
import type { DataSourceProps, DataStateLabels, DataStatusProps } from "../data-state/index.js";

export type ModelRouterSurface = "clean" | "classic";

export interface RouterModel {
  id: string;
  name: string;
  provider?: string;
  logo?: ReactNode;
  color?: string;
  /** P95 延迟（单位：秒） */
  p95: number;
  /** 每 1K tokens 价格 */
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

/** 组件数据模型：由使用者直接提供，或经 adapter 从自有网关接口转换 */
export interface ModelRouterData {
  models: readonly RouterModel[];
  strategies: readonly RouterStrategy[];
  live: RouterPolicy;
  version?: number;
  environment?: string;
}

/** 组件内部生成的全部文案；含变量的文案为函数 */
export interface ModelRouterLabels extends DataStateLabels {
  title: string;
  strategyGroup: string;
  blendedCost: string;
  costUnit: string;
  liveStrategy: string;
  unsavedChanges: string;
  deltaVsLive: (delta: number) => string;
  routeColumn: string;
  shareColumn: string;
  p95Column: string;
  costColumn: (currencySymbol: string) => string;
  latencyUnit: string;
  fallbackSwitch: string;
  fallbackLabel: string;
  fallbackFromLabel: string;
  fallbackFromHeading: string;
  fallbackToLabel: string;
  fallbackToHeading: string;
  revert: string;
  deploy: string;
  deploying: string;
  deployed: string;
  footerDeploying: (version: number) => string;
  footerDirty: (version: number) => string;
  footerDeployed: (version: number, environment?: string) => string;
  footerLive: (version: number, environment?: string) => string;
  announceStrategy: (label: string) => string;
  announceFallbackEnabled: string;
  announceFallbackDisabled: string;
  announceFallbackFrom: string;
  announceFallbackTo: string;
  announceReverted: string;
  announceDeploying: string;
  announceDeployed: string;
}

export interface ModelRouterBaseProps
  extends Omit<ComponentProps<"section">, "onChange" | "title" | "children">, DataStatusProps {
  /** 面板标题 */
  title?: ReactNode;
  /** 运行环境标识（缺省时读取 data.environment） */
  environment?: string;
  /** 视觉表面 */
  surface?: ModelRouterSurface;
  /** 价格币种符号 */
  currencySymbol?: string;
  /** 模型未指定 color 时依次使用的颜色 */
  palette?: readonly string[];
  /** 覆盖每 1K tokens 价格格式化 */
  formatValue?: (cost: number, currencySymbol: string) => string;
  /** 受控的编辑中策略草稿 */
  policy?: RouterPolicy;
  /** 非受控的初始策略草稿（缺省时取 data.live） */
  defaultPolicy?: RouterPolicy;
  /** 策略或故障回退变更回调 */
  onPolicyChange?: (policy: RouterPolicy) => void;
  /** 部署策略回调；未提供时不渲染部署按钮 */
  onDeploy?: (policy: RouterPolicy) => void | Promise<void>;
  /** 覆盖组件内部文案 */
  labels?: Partial<ModelRouterLabels>;
}

export type ModelRouterProps<TSource = ModelRouterData> = ModelRouterBaseProps &
  DataSourceProps<ModelRouterData, TSource>;
