/**
 * AiApprovalCard 视觉变体与风险等级映射表。
 */
import { cva } from "class-variance-authority";
import type { AiApprovalCardLabels, AiApprovalRisk } from "./ai-approval-card.types.js";

export const approvalCardVariants = cva(
  "flex w-full flex-col overflow-hidden rounded-[22px] border border-solid border-border/85 bg-card text-card-foreground shadow-[0_14px_38px_-18px_rgba(15,23,42,0.18),0_1px_3px_rgba(15,23,42,0.05)] dark:border-white/12 dark:shadow-[0_20px_48px_-20px_rgba(0,0,0,0.72)]",
  {
    variants: {
      variant: {
        card: "",
        compact: "rounded-2xl",
      },
    },
    defaultVariants: {
      variant: "card",
    },
  },
);

export const DEFAULT_AI_APPROVAL_CARD_LABELS: AiApprovalCardLabels = {
  approve: "批准执行",
  reject: "拒绝",
  approved: "已批准执行",
  rejected: "已拒绝执行",
  resolvedAt: "刚刚",
  reset: "重审",
  expired: "已过期",
  always: "始终允许此操作",
  shell: "shell",
  copy: "复制",
  copied: "已复制",
  copyCommand: "复制命令",
  copiedCommand: "已复制命令",
  risk: (level) => ({ low: "低风险", medium: "需确认", high: "高危操作" })[level],
};

export const APPROVAL_RISK_META: Record<
  AiApprovalRisk,
  { dotClass: string; badgeClass: string; iconWrapClass: string }
> = {
  low: {
    dotClass: "bg-success",
    badgeClass: "bg-success/12 text-success",
    iconWrapClass: "bg-success/10 text-success",
  },
  medium: {
    dotClass: "bg-warning",
    badgeClass: "bg-warning/12 text-warning",
    iconWrapClass: "bg-warning/10 text-warning",
  },
  high: {
    dotClass: "bg-destructive",
    badgeClass: "bg-destructive/12 text-destructive",
    iconWrapClass: "bg-destructive/10 text-destructive",
  },
};
