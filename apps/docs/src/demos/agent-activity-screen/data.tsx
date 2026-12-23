import type { AgentActivityScreenData } from "@matt-ui/screens";
import { APP_SHELL_SAMPLE_DATA } from "../app-shell-inset/data";

export { APP_SHELL_SAMPLE_DATA };

export const AGENT_ACTIVITY_SAMPLE_DATA: AgentActivityScreenData = {
  title: "智能体行为审计流",
  subtitle: "按日期回溯智能体在接入应用中的每步操作，核验批准人身份并对回滚窗口内变更执行撤销。",
  workspaceName: "nova-audit-prod",
  entries: [
    {
      id: "act-sla-upgrade",
      dateGroup: "今天 · 2026-04-21",
      dateOrder: 0,
      timeLabel: "14:32",
      summary: "在工单系统中更新了客户 SLA 等级",
      detail: "依据续约合同条款将华东重点客户工单 #TK-4821 的响应级别从 P2 提升为 P1。",
      appId: "ticket-center",
      appName: "工单中心",
      appMonogram: "工",
      targetLabel: "#TK-4821",
      approvalMode: "approved",
      approverName: "林澈",
      agentName: "客服编排智能体",
      canUndo: true,
      undoWindowLabel: "18 分钟内可撤销",
    },
    {
      id: "act-release-tag",
      dateGroup: "今天 · 2026-04-21",
      dateOrder: 0,
      timeLabel: "13:18",
      summary: "在发版平台为结算网关预发版本打上了灰度验收标签",
      detail: "核心链路压测 P99 为 38ms，自动核验通过后追加 canary-verified 标记。",
      appId: "release-hub",
      appName: "发版平台",
      appMonogram: "发",
      targetLabel: "rel-2026.04.21-rc2",
      approvalMode: "policy",
      approverName: "策略 · 预发质量门禁自动放行",
      agentName: "发布护航智能体",
      canUndo: true,
      undoWindowLabel: "42 分钟内可撤销",
    },
    {
      id: "act-alert-route",
      dateGroup: "今天 · 2026-04-21",
      dateOrder: 0,
      timeLabel: "10:45",
      summary: "在监控告警平台将支付清分延迟告警指派至值班主责小组",
      detail: "关联最近一次索引切换变更并附带了 3 条慢查询采样。",
      appId: "alert-center",
      appName: "监控告警",
      appMonogram: "监",
      targetLabel: "INC-9024",
      approvalMode: "auto",
      approverName: "自动授权 · 一线分诊",
      agentName: "值班巡检智能体",
      canUndo: false,
    },
    {
      id: "act-doc-archive",
      dateGroup: "昨天 · 2026-04-20",
      dateOrder: 1,
      timeLabel: "19:08",
      summary: "在文档空间归档了第一季度容量评审草稿并同步目录索引",
      detail: "原文档移至归档区，审批人随后触发回滚以继续补充压测附图。",
      appId: "docs-space",
      appName: "文档空间",
      appMonogram: "文",
      targetLabel: "DOC-314",
      approvalMode: "approved",
      approverName: "周砚",
      agentName: "知识整理智能体",
      canUndo: false,
      undone: true,
      undoneAt: "昨天 19:21 撤销",
    },
    {
      id: "act-ticket-merge",
      dateGroup: "昨天 · 2026-04-20",
      dateOrder: 1,
      timeLabel: "16:20",
      summary: "在工单系统中合并了 4 条重复提交的对账超时咨询单",
      detail: "统一关联至主单 #TK-4790 并向关联客户推送预计恢复时间说明。",
      appId: "ticket-center",
      appName: "工单中心",
      appMonogram: "工",
      targetLabel: "#TK-4790",
      approvalMode: "policy",
      approverName: "策略 · 重复工单归并规则",
      agentName: "客服编排智能体",
      canUndo: false,
    },
  ],
};

export interface RawAuditStreamPayload {
  title: string;
  records: {
    eventId: string;
    dayLabel: string;
    at: string;
    actionText: string;
    appCode: string;
    appTitle: string;
    authType: "auto" | "approved" | "policy";
    grantedBy: string;
    reversible: boolean;
  }[];
}

export const RAW_AUDIT_STREAM_PAYLOAD: RawAuditStreamPayload = {
  title: "研发运维智能体 · 审计流快照",
  records: [
    {
      eventId: "ev-101",
      dayLabel: "今天 · 2026-04-21",
      at: "15:06",
      actionText: "在代码仓库中为网关限流变更补齐了回滚检查清单",
      appCode: "repo-hub",
      appTitle: "代码仓库",
      authType: "approved",
      grantedBy: "林澈",
      reversible: true,
    },
    {
      eventId: "ev-102",
      dayLabel: "今天 · 2026-04-21",
      at: "11:42",
      actionText: "在监控告警平台创建了核心结算队列积压观察看板",
      appCode: "alert-center",
      appTitle: "监控告警",
      authType: "auto",
      grantedBy: "自动授权 · 只读观测",
      reversible: false,
    },
  ],
};
