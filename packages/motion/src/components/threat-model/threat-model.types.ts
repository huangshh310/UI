import type { DataSourceProps, DataStateLabels, DataStatusProps } from "@matt-ui/ui/data-state";
import type { ComponentProps, ReactNode } from "react";

export type ThreatModelSurface = "clean" | "classic";
export type ThreatNodeKind = "person" | "agent" | "store" | "service";
export type ThreatDataKind = "pii" | "secret" | "internal" | "public";
export type ThreatRiskLevel = "high" | "medium";

export interface ThreatNode {
  id: string;
  name: string;
  detail?: string;
  kind: ThreatNodeKind;
  col: number;
  row: number;
  tags?: readonly string[];
}

export interface ThreatBoundary {
  id: string;
  label: string;
  nodes: readonly string[];
}

export interface ThreatRisk {
  level: ThreatRiskLevel;
  title: string;
  fix?: string;
}

export interface ThreatFlow {
  id: string;
  from: string;
  to: string;
  label: string;
  data?: ThreatDataKind;
  encrypted?: boolean;
  redacted?: boolean;
  risk?: ThreatRisk;
}

/** 组件数据模型：由使用者提供，或经 adapter 从自有接口数据转换 */
export interface ThreatModelData {
  nodes: readonly ThreatNode[];
  boundaries: readonly ThreatBoundary[];
  flows: readonly ThreatFlow[];
  /** 可选演示回放流 ID 序列 */
  trace?: readonly string[];
}

export type ThreatModelSelection =
  { type: "node"; id: string } | { type: "flow"; id: string } | null;

/** 组件内部生成的全部文案；含变量的文案为函数 */
export interface ThreatModelLabels extends DataStateLabels {
  defaultTitle: string;
  externalBoundary: string;
  encrypted: string;
  plaintext: string;
  piiRedacted: string;
  piiRaw: string;
  regularData: string;
  piiTag: string;
  riskHigh: string;
  riskMedium: string;
  resolveAction: string;
  resolvedPrefix: (title: string) => string;
  closeDetail: string;
  nodeBoundaryMeta: (boundary: string, receivesPii: boolean) => string;
  flowMeta: (
    label: string,
    fromZone: string,
    toZone: string,
    encrypted: string,
    dataDesc: string,
  ) => string;
  flowAriaLabel: (
    fromName: string,
    toName: string,
    label: string,
    riskLabel: string | null,
  ) => string;
}

export interface ThreatModelBaseProps
  extends Omit<ComponentProps<"article">, "children" | "title">, DataStatusProps {
  /** 面板标题，同时作为区域可访问名称，非成功态下保持可见 */
  title?: ReactNode;
  /** 画布横向滚动区域的无障碍名称 */
  canvasLabel?: string;
  /** 数据流轮播节拍（毫秒） */
  pace?: number;
  /** 外观风格 */
  surface?: ThreatModelSurface;
  /** 受控的当前选中节点或数据流 */
  selection?: ThreatModelSelection;
  /** 非受控的初始选中项 */
  defaultSelection?: ThreatModelSelection;
  /** 切换选中节点或数据流时触发 */
  onSelectionChange?: (selection: ThreatModelSelection) => void;
  /** 受控的已处置风险流 ID 列表 */
  resolvedIds?: readonly string[];
  /** 非受控的初始已处置风险流 ID 列表 */
  defaultResolvedIds?: readonly string[];
  /** 已处置风险流列表变更时触发 */
  onResolvedIdsChange?: (ids: string[]) => void;
  /** 点击「标记已修复」时回调；未提供时不渲染该动作按钮 */
  onResolve?: (flowId: string, flow: ThreatFlow) => void;
  /** 覆盖组件内部文案 */
  labels?: Partial<ThreatModelLabels>;
}

export type ThreatModelProps<TSource = ThreatModelData> = ThreatModelBaseProps &
  DataSourceProps<ThreatModelData, TSource>;
