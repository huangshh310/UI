/**
 * AiApprovalCard 示例数据。正式组件不内置任何授权策略或说明文案，这里的数据只服务于展示站示例。
 */
import type { AiApprovalOption } from "@matt-ui/ui";

export const REGISTRY_CHECK_OPTIONS: AiApprovalOption[] = [
  { id: "once", label: "单次授权并记录审计日志", description: "仅对本次 Agent 调用生效。" },
  {
    id: "session",
    label: "当前会话内自动放行同类命令",
    description: "会话结束后自动回收权限。",
  },
];

export const MIGRATION_OPTIONS: AiApprovalOption[] = [
  {
    id: "snapshot",
    label: "先创建全量快照再执行迁移（推荐）",
    description: "异常时可在 5 秒内无损回滚。",
  },
  {
    id: "dryrun",
    label: "仅执行 Dry-Run 预检并输出变更报告",
    description: "不修改线上实际数据。",
  },
];

export const EMAIL_OPTIONS: AiApprovalOption[] = [
  { id: "once", label: "仅发送这一次", description: "下一次发送仍会请求确认。" },
  {
    id: "session",
    label: "本会话内允许同类邮件",
    description: "会话结束后自动回收权限。",
  },
];

export const EMAIL_RECIPIENTS = ["Mia", "Jonas", "Sara", "Alex"];
