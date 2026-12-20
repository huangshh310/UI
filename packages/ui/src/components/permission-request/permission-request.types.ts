import type { ComponentProps, ReactNode } from "react";
import type { DataSourceProps, DataStateLabels, DataStatusProps } from "../data-state/index.js";

export type PermissionRisk = "safe" | "risky" | "destructive";

export type PermissionScope = "once" | "timed" | "always";

export type PermissionRequestSurface = "clean" | "classic";

export interface PermissionAgent {
  name: string;
  model?: string;
  avatar?: ReactNode;
}

export interface PermissionPreviewItem {
  id: string;
  label: string;
  meta?: ReactNode;
  icon?: ReactNode;
}

export interface PermissionDecision {
  allow: boolean;
  scope: PermissionScope;
  at: number;
  until?: number;
}

/** 组件数据模型：单条权限审批请求，由使用者提供或经 adapter 从自有事件结构转换 */
export interface PermissionRequestData {
  agent: PermissionAgent;
  action: string;
  target?: string;
  toolIcon?: ReactNode;
  risk?: PermissionRisk;
  reason?: string;
  preview?: readonly PermissionPreviewItem[];
  previewTitle?: string;
}

/** 组件内部生成的全部文案；含变量的文案为函数 */
export interface PermissionRequestLabels extends DataStateLabels {
  /** 请求标题连接词（默认："{agent} 请求 {action}" 中的 "请求"） */
  requestConnector: string;
  /** 风险徽章文案 */
  riskRisky: string;
  riskDestructive: string;
  /** 默认影响预览标题 */
  previewTitle: string;
  /** 展开其余预览项 */
  expandPreview: (hiddenCount: number) => string;
  /** 收起预览列表 */
  collapsePreview: string;
  /** 授权时长单选组无障碍名称 */
  scopeGroup: string;
  /** 授权时长选项标签 */
  scopeOnce: string;
  scopeAlways: string;
  durationMinutes: (minutes: number) => string;
  durationHours: (hours: number) => string;
  /** 破坏性操作提示 */
  destructiveHint: string;
  /** 操作按钮文案 */
  deny: string;
  allowOnce: string;
  allowTimed: (durationLabel: string) => string;
  allowAlways: string;
  /** 决策结果文案 */
  deniedHead: string;
  deniedNote: (agentName: string) => string;
  allowedAlwaysHead: string;
  allowedAlwaysNote: (agentName: string) => string;
  allowedOnceHead: string;
  allowedOnceNote: (time: string) => string;
  allowedTimedHead: (durationLabel: string) => string;
  allowedTimedNote: (minutes: number, untilTime: string) => string;
  expiredHead: string;
  expiredNote: (agentName: string) => string;
  /** 结果条动作按钮文案 */
  revoke: string;
  change: string;
  reRequest: string;
}

export interface PermissionRequestBaseProps
  extends Omit<ComponentProps<"div">, "children" | "title">, DataStatusProps {
  /** 预览默认展示条数阈值，默认 3 */
  previewLimit?: number;
  /** 可选授权时长范围 */
  scopes?: readonly PermissionScope[];
  /** 受控授权时长 */
  scope?: PermissionScope;
  /** 非受控初始授权时长，默认 "once" */
  defaultScope?: PermissionScope;
  /** 切换授权时长回调 */
  onScopeChange?: (scope: PermissionScope) => void;
  /** 限时授权分钟数，默认 60 */
  duration?: number;
  /** 受控审批决策 */
  decision?: PermissionDecision | null;
  /** 非受控初始审批决策 */
  defaultDecision?: PermissionDecision | null;
  /** 决策变化回调（允许、拒绝、撤销/更改均会触发） */
  onDecisionChange?: (decision: PermissionDecision | null) => void;
  /** 允许回调；与 onDecisionChange 均未提供时不渲染允许按钮 */
  onAllow?: (decision: PermissionDecision) => void;
  /** 拒绝回调；与 onDecisionChange 均未提供时不渲染拒绝按钮 */
  onDeny?: (decision: PermissionDecision) => void;
  /** 撤销/更改/重新请求回调；与 onDecisionChange 均未提供时不渲染重置按钮 */
  onReset?: () => void;
  /** 禁用审批操作 */
  disabled?: boolean;
  /** 当前时间戳（用于测试或外部时钟同步） */
  now?: number;
  /** 覆盖时间格式化（截止时间与允许时间） */
  formatDate?: (timestamp: number) => string;
  /** 视觉表面 */
  surface?: PermissionRequestSurface;
  /** 覆盖组件内部文案 */
  labels?: Partial<PermissionRequestLabels>;
}

export type PermissionRequestProps<TSource = PermissionRequestData> = PermissionRequestBaseProps &
  DataSourceProps<PermissionRequestData, TSource>;
