/**
 * MessageActions 示例数据：多版本回复文本与自定义点踩原因。
 */
import type { MessageFeedbackReason } from "@matt-ui/ui";

export const RELEASE_VERSIONS = [
  "2.4 版本新增共享工作区、同步耗时减半，并修复了 Windows 下批量导出异常。完整变更说明与升级指引已同步至发行日志。",
  "共享工作区已随 2.4 正式开放。核心同步链路耗时缩短约 50%，Windows 批量导出中断问题一并修复，原有项目配置无需迁移。",
  "本次 2.4 聚焦协作与稳定性：开放团队共享工作区，增量同步耗时压低一半，并解决了 Windows 环境大文件导出失败的问题。",
] as const;

export const AUDIT_VERSIONS = [
  "根因位于结算服务连接池耗尽：慢查询把 95 分位等待时间推高到 4.2 秒。建议先为订单明细表补齐联合索引，再将池上限从 32 调至 64。",
  "压测超时集中在结算服务等待数据库连接阶段（P95 达 4.2s）。优先级最高的改动是为订单明细表增加 (tenant_id, created_at) 联合索引，随后适度扩大连接池容量。",
] as const;

export const AUDIT_REASONS: readonly MessageFeedbackReason[] = [
  { id: "missing-source", label: "缺少指标依据" },
  { id: "too-brief", label: "建议过于简略" },
  { id: "wrong-priority", label: "优先级有误" },
  { id: "other", label: "其他", requiresInput: true },
];
