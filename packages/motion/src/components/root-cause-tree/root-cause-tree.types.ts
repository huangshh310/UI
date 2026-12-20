import type { DataSourceProps, DataStateLabels, DataStatusProps } from "@matt-ui/ui/data-state";
import type { ComponentProps, ReactNode } from "react";

export type CauseStatus = "open" | "checking" | "ruled-out" | "confirmed";
export type CauseGate = "or" | "and";
export type RootCauseSurface = "clean" | "classic";
export type RootCauseAction = "fix" | "retry";

export interface CauseEvidence {
  kind: string;
  source?: string;
  content: string;
}

export interface CauseNode {
  id: string;
  title: string;
  icon?: ReactNode;
  files?: readonly string[];
  gate?: CauseGate;
  status?: CauseStatus;
  verdict?: string;
  evidence?: CauseEvidence;
  at?: number;
  children?: readonly CauseNode[];
}

export interface FailureRoot extends CauseNode {
  detail?: string;
}

/** 组件数据模型：故障根节点与嵌套假设子树 */
export type RootCauseTreeData = FailureRoot;

/** 组件内部生成的全部文案；含变量的文案为函数 */
export interface RootCauseTreeLabels extends DataStateLabels {
  /** 默认顶栏标题 */
  title: string;
  /** 树容器的无障碍名称 */
  treeAriaLabel: (rootTitle: string) => string;
  /** 排查中状态徽标 */
  checking: string;
  /** 宽屏隐藏已排除按钮文字 */
  hideRuledOut: string;
  /** 窄屏隐藏已排除按钮文字 */
  filter: string;
  /** 宽屏统计摘要 */
  summaryDesktop: (total: number, ruledOut: number) => string;
  /** 窄屏统计摘要 */
  summaryCompact: (total: number, ruledOut: number) => string;
  /** 叶节点已确认根因标签 */
  rootCause: string;
  /** 中间节点已确认标签 */
  confirmed: string;
  /** 已排除状态标签 */
  ruledOut: string;
  /** 待排查状态标签 */
  open: string;
  /** 根节点失败徽标 */
  failure: string;
  /** 根节点已定位根因标签 */
  locatedRootCause: string;
  /** 根节点待定位标签 */
  pendingLocation: string;
  /** 逻辑门读屏提示 */
  gateHint: (gate: CauseGate, count: number) => string;
  /** 复制证据无障碍名称 */
  copyEvidence: string;
  /** 已复制证据无障碍名称 */
  copiedEvidence: string;
  /** 复制按钮文字 */
  copy: string;
  /** 已复制按钮文字 */
  copied: string;
  /** 重试动作按钮文字 */
  retryAction: string;
  /** 修复动作按钮文字 */
  fixAction: string;
  /** 根节点默认结论（已定位根因） */
  verdictResolved: (rootCount: number, ruledCount: number) => string;
  /** 根节点默认结论（待排查） */
  verdictPending: (total: number) => string;
  /** 排查中默认结论 */
  verdictChecking: string;
  /** 待排查默认结论 */
  verdictOpen: string;
  /** 兜底默认结论 */
  verdictDefault: string;
}

export interface RootCauseTreeBaseProps
  extends Omit<ComponentProps<"div">, "children" | "title">, DataStatusProps {
  /** 顶栏标题，在加载、空、错误态下保持可见 */
  title?: ReactNode;
  /** 视觉表面 */
  surface?: RootCauseSurface;
  /** 受控当前选中的节点 ID */
  selectedId?: string | null;
  /** 非受控初始选中节点 ID */
  defaultSelectedId?: string | null;
  /** 选中节点变化回调 */
  onSelectedIdChange?: (id: string | null) => void;
  /** 受控是否隐藏已排除分支 */
  hideRuledOut?: boolean;
  /** 非受控初始是否隐藏已排除分支 */
  defaultHideRuledOut?: boolean;
  /** 切换隐藏已排除分支回调 */
  onHideRuledOutChange?: (hide: boolean) => void;
  /** 覆盖节点排查耗时格式化 */
  formatTime?: (ms: number) => string;
  /** 覆盖组件内部文案与状态文案 */
  labels?: Partial<RootCauseTreeLabels>;
  /** 根因节点的修复/重试动作回调；未提供时不渲染动作按钮 */
  onAction?: (cause: CauseNode, action: RootCauseAction) => void;
}

export type RootCauseTreeProps<TSource = RootCauseTreeData> = RootCauseTreeBaseProps &
  DataSourceProps<RootCauseTreeData, TSource>;
