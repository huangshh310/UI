import type { DataSourceProps, DataStateLabels, DataStatusProps } from "@matt-ui/ui/data-state";
import type { ComponentProps, ReactNode } from "react";

export type TokenFlowSurface = "clean" | "classic";
export type TokenFlowUnit = "tokens" | "cost";
export type TokenSourceKind = "system" | "user" | "agent" | "tool" | "file" | "memory";
export type TokenOutcomeTone = "delivered" | "retried" | "wasted";

export interface TokenSource {
  id: string;
  label: string;
  kind?: TokenSourceKind;
  color?: string;
}

export interface TokenModel {
  id: string;
  label: string;
  price?: number;
  color?: string;
}

export interface TokenOutcome {
  id: string;
  label: string;
  tone?: TokenOutcomeTone;
  color?: string;
}

export interface TokenLink {
  from: string;
  to: string;
  tokens: number;
  cost?: number;
}

/** 组件数据模型：由使用者提供，或经 adapter 从自有接口数据转换 */
export interface TokenFlowData {
  sources: readonly TokenSource[];
  models: readonly TokenModel[];
  outcomes: readonly TokenOutcome[];
  links: readonly TokenLink[];
  previous?: { tokens?: number; cost?: number };
}

/** 组件内部生成的全部文案；含变量的文案为函数 */
export interface TokenFlowLabels extends DataStateLabels {
  defaultTitle: string;
  unitGroup: string;
  unitTokens: string;
  unitCost: string;
  tokensSuffix: string;
  columnSources: string;
  columnModels: string;
  columnOutcomes: string;
  deltaCompare: (signedPct: string) => string;
  nodeDetailTitle: (label: string) => string;
  nodeShare: (share: number) => string;
  closeDetail: string;
  inboundHeading: string;
  outboundHeading: string;
  pricePerThousand: (price: number) => string;
}

export interface TokenFlowBaseProps
  extends Omit<ComponentProps<"article">, "children" | "title">, DataStatusProps {
  /** 面板标题，非成功态下保持可见 */
  title?: ReactNode;
  /** 受控统计口径 */
  unit?: TokenFlowUnit;
  /** 非受控初始统计口径 */
  defaultUnit?: TokenFlowUnit;
  /** 切换统计口径时触发 */
  onUnitChange?: (unit: TokenFlowUnit) => void;
  /** 受控当前选中节点 ID */
  selectedNodeId?: string | null;
  /** 非受控初始选中节点 ID */
  defaultSelectedNodeId?: string | null;
  /** 点击节点切换选中状态时触发 */
  onSelectedNodeIdChange?: (nodeId: string | null) => void;
  /** 是否开启流式动效光带 */
  streaming?: boolean;
  /** 外观风格 */
  surface?: TokenFlowSurface;
  /** 覆盖 Token 数量与费用的格式化展示 */
  formatValue?: (value: number, unit: TokenFlowUnit) => string;
  /** 覆盖组件内部文案 */
  labels?: Partial<TokenFlowLabels>;
}

export type TokenFlowProps<TSource = TokenFlowData> = TokenFlowBaseProps &
  DataSourceProps<TokenFlowData, TSource>;
