/**
 * ApprovalCard 的公开类型：审批状态、风险、决策载荷、文案与 Props。
 */
import type { ComponentProps, ReactNode } from "react";

export type ApprovalRisk = "low" | "medium" | "high";
export type ApprovalStatus = "pending" | "approved" | "denied";
export type ApprovalDenyReason = "user" | "timeout";

export interface ApprovalDetail {
  label: string;
  value: ReactNode;
}
export interface ApprovalDecision {
  always: boolean;
}
export interface ApprovalDeny {
  reason: ApprovalDenyReason;
}

/** 组件内部生成的全部文案；含变量的文案为函数 */
export interface ApprovalCardLabels {
  approve: string;
  deny: string;
  edit: string;
  /** “始终允许”复选框文字 */
  always: string;
  /** 风险徽章的短名称 */
  risk: Record<ApprovalRisk, string>;
  /** 风险徽章后缀，窄容器下隐藏 */
  riskSuffix: string;
  /** 倒计时文字，参数为 m:ss */
  remaining: (clock: string) => string;
  /** 倒计时的读屏说明 */
  expiryNote: (seconds: number) => string;
  /** 结果行状态文字 */
  approved: string;
  denied: string;
  /** 结果行时间后缀，窄容器下隐藏 */
  resolvedAt: string;
  /** 决策后的 live region 播报 */
  announceApproved: (title: string) => string;
  announceDenied: (title: string) => string;
}

export interface ApprovalCardProps extends Omit<ComponentProps<"div">, "title" | "children"> {
  /** 审批标题，也是审批分组的可访问名称 */
  title: string;
  description?: ReactNode;
  risk?: ApprovalRisk;
  /** 头部图标，默认盾牌 */
  icon?: ReactNode;
  details?: readonly ApprovalDetail[];
  /** 自定义预览内容 */
  preview?: ReactNode;
  /** 未提供 preview 时作为预览内容 */
  children?: ReactNode;
  /** 受控的审批状态 */
  status?: ApprovalStatus;
  /** 非受控的初始审批状态，默认 "pending" */
  defaultStatus?: ApprovalStatus;
  /** 审批状态变化回调（批准承诺完成、拒绝或超时） */
  onStatusChange?: (status: ApprovalStatus) => void;
  /** 批准回调；返回 Promise 时进入忙碌态，reject 后回到待审批 */
  onApprove?: (decision: ApprovalDecision) => void | Promise<void>;
  onDeny?: (deny: ApprovalDeny) => void;
  /** 提供时渲染编辑按钮 */
  onEdit?: () => void;
  /** 自动拒绝倒计时（秒） */
  expiresIn?: number;
  onExpire?: () => void;
  /** 是否显示“始终允许”复选框，默认 true */
  allowAlways?: boolean;
  /** 是否显示快捷键提示，默认 true */
  shortcuts?: boolean;
  /** 卡片上方的小标签 */
  label?: ReactNode;
  /** 动作区位置：卡片内或卡片下方托盘 */
  actions?: "tray" | "card";
  /** 覆盖组件内部文案 */
  labels?: Partial<ApprovalCardLabels>;
}
