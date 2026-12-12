import type { ReactNode } from "react";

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

export interface AiApprovalCardProps {
  /** 审批主标题 */
  title: string;
  /** 补充背景说明 */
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
  /** 是否禁用操作（例如流式生成中或审批提交中） */
  disabled?: boolean;
  /** 已决定状态下是否显示“重审”按钮，默认 true */
  allowReset?: boolean;
  /** 授权策略可选项 */
  options?: AiApprovalOption[];
  /** 审批预览中的键值信息（主题、时间、收件人等） */
  details?: AiApprovalDetail[];
  /** 是否显示「始终允许」复选框，默认 false */
  allowAlways?: boolean;
  /** 受控的「始终允许」状态 */
  always?: boolean;
  /** 非受控的初始「始终允许」状态 */
  defaultAlways?: boolean;
  /** 「始终允许」复选框文案 */
  alwaysLabel?: string;
  /** 「始终允许」状态变化回调 */
  onAlwaysChange?: (always: boolean) => void;
  /** 批准回调 */
  onApprove?: (selectedOptionId: string) => void;
  /** 拒绝回调 */
  onReject?: () => void;
  /** 重审回调 */
  onReset?: () => void;
  /** 审批倒计时秒数；传入后顶部显示递减计时，hover 暂停，归零进入过期禁用态 */
  countdown?: number;
  /** 倒计时归零时触发 */
  onExpire?: () => void;
  /** 自定义类名 */
  className?: string;
}

/** 默认值解析后的稳定配置 */
export interface ApprovalCardConfig {
  description: string;
  command?: string;
  riskLevel: AiApprovalRisk;
  variant: AiApprovalCardVariant;
  impact?: string;
  disabled: boolean;
  allowReset: boolean;
  options: AiApprovalOption[];
  details: AiApprovalDetail[];
  allowAlways: boolean;
  alwaysLabel: string;
}

/** 审批决策状态机返回值 */
export interface ApprovalDecisionState {
  selectedId: string;
  setSelectedId: (id: string) => void;
  decision: AiApprovalDecision;
  always: boolean;
  setAlways: (next: boolean) => void;
  reset: () => void;
  reject: () => void;
  approve: () => void;
}
