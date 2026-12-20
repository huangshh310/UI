/**
 * AiApprovalCard 的类型定义：审批请求内容、授权选项、决策状态、文案与 Props。
 */
import type { CSSProperties, ReactNode } from "react";

export type AiApprovalRisk = "low" | "medium" | "high";
export type AiApprovalCardVariant = "card" | "compact";
export type AiApprovalDecision = "pending" | "approved" | "rejected";

export interface AiApprovalOption {
  id: string;
  label: string;
  description?: string;
}

/** 审批预览中的一行键值信息 */
export interface AiApprovalDetail {
  label: string;
  value: ReactNode;
}

/** 组件内部生成的全部文案 */
export interface AiApprovalCardLabels {
  approve: string;
  reject: string;
  approved: string;
  rejected: string;
  resolvedAt: string;
  reset: string;
  expired: string;
  always: string;
  shell: string;
  copy: string;
  copied: string;
  copyCommand: string;
  copiedCommand: string;
  risk: (level: AiApprovalRisk) => string;
}

export interface AiApprovalCardProps {
  /** 审批主标题 */
  title: string;
  /** 补充背景说明；省略时不渲染 */
  description?: string;
  /** 发起请求的智能体或工具来源 */
  agentName?: string;
  /** 命令执行工作目录 */
  workingDir?: string;
  /** 影响范围说明（显示在底部左栏） */
  impact?: string;
  /** 待执行的终端命令或目标摘要 */
  command?: string;
  /** 风险等级 */
  riskLevel?: AiApprovalRisk;
  /** 密度与布局变体 */
  variant?: AiApprovalCardVariant;
  /** 受控审批状态（传入时交由外部决定是否进入已批准/已拒绝态） */
  decision?: AiApprovalDecision;
  /** 非受控的初始审批状态，默认 "pending" */
  defaultDecision?: AiApprovalDecision;
  /** 批准、拒绝或重审导致审批状态变化时触发 */
  onDecisionChange?: (decision: AiApprovalDecision) => void;
  /** 是否禁用操作（例如流式生成中） */
  disabled?: boolean;
  /** 审批提交中：批准与拒绝按钮显示加载指示并忽略操作 */
  loading?: boolean;
  /** 已决定状态下是否显示“重审”按钮，默认 true */
  allowReset?: boolean;
  /** 授权策略可选项；省略时不渲染策略列表 */
  options?: AiApprovalOption[];
  /** 受控的已选授权策略 id */
  option?: string;
  /** 非受控的初始授权策略 id，默认第一项 */
  defaultOption?: string;
  /** 切换授权策略时触发 */
  onOptionChange?: (optionId: string) => void;
  /** 审批预览中的键值信息（主题、时间、收件人等） */
  details?: AiApprovalDetail[];
  /** 是否显示「始终允许」复选框，默认 false */
  allowAlways?: boolean;
  /** 受控的「始终允许」状态 */
  always?: boolean;
  /** 非受控的初始「始终允许」状态 */
  defaultAlways?: boolean;
  /** 「始终允许」状态变化回调 */
  onAlwaysChange?: (always: boolean) => void;
  /** 批准回调；参数为已选授权策略 id，未提供 options 时为 undefined */
  onApprove?: (selectedOptionId: string | undefined) => void;
  /** 拒绝回调 */
  onReject?: () => void;
  /** 重审回调 */
  onReset?: () => void;
  /** 审批倒计时秒数；传入后顶部显示递减计时，hover 暂停，归零进入过期禁用态 */
  countdown?: number;
  /** 倒计时归零时触发 */
  onExpire?: () => void;
  /** 覆盖组件内部文案 */
  labels?: Partial<AiApprovalCardLabels>;
  /** 自定义类名 */
  className?: string;
  /** 根节点内联样式 */
  style?: CSSProperties;
}

/** 默认值解析后的稳定配置 */
export interface ApprovalCardConfig {
  description?: string;
  command?: string;
  riskLevel: AiApprovalRisk;
  variant: AiApprovalCardVariant;
  impact?: string;
  disabled: boolean;
  loading: boolean;
  allowReset: boolean;
  options: AiApprovalOption[];
  details: AiApprovalDetail[];
  allowAlways: boolean;
  labels: AiApprovalCardLabels;
}

/** 审批决策状态机返回值 */
export interface ApprovalDecisionState {
  selectedId: string | undefined;
  setSelectedId: (id: string) => void;
  decision: AiApprovalDecision;
  always: boolean;
  setAlways: (next: boolean) => void;
  reset: () => void;
  reject: () => void;
  approve: () => void;
}
