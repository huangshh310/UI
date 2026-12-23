import type { AgentMemoryScreenData } from "@matt-ui/screens";
import { APP_SHELL_SAMPLE_DATA } from "../app-shell-inset/data";

export { APP_SHELL_SAMPLE_DATA };

export const AGENT_MEMORY_SAMPLE_DATA: AgentMemoryScreenData = {
  title: "智能体记忆管理",
  subtitle: "集中审阅待确认的新归纳记忆，并按适用范围维护长期生效的偏好、规范与项目背景。",
  workspaceName: "nova-ops-workspace",
  pendingMemories: [
    {
      id: "pend-rollout-checklist",
      content: "发布变更说明必须包含影响服务范围、观测指标阈值与一键回滚命令。",
      scope: "workspace",
      kind: "rule",
      sourceConversation: "周四核心支付网关发布复核",
      extractedAt: "12 分钟前",
      confidencePercent: 95,
      rationale: "近期 3 次发布对话中均要求补齐观测指标与回滚步骤。",
    },
    {
      id: "pend-table-format",
      content: "对比多套架构方案时，优先用紧凑对照表列出延迟、成本与复杂度，再给结论。",
      scope: "personal",
      kind: "preference",
      sourceConversation: "异地多活缓存选型评估",
      extractedAt: "46 分钟前",
      confidencePercent: 91,
      rationale: "你在回答反馈中两次偏好先看表格对比再看建议。",
    },
    {
      id: "pend-billing-window",
      content: "月末最后一日 22:00 至次日 02:00 为结账冻结窗口，禁止执行自动索引重建。",
      scope: "project",
      kind: "fact",
      sourceConversation: "清结算批处理告警排查",
      extractedAt: "2 小时前",
      confidencePercent: 97,
    },
  ],
  memories: [
    {
      id: "mem-ws-migration",
      content: "数据库结构变更必须拆分为向前兼容的扩展与收缩两阶段，严禁单步删列。",
      scope: "workspace",
      kind: "rule",
      source: "工作区工程手册 · 数据变更章节",
      lastUsedAt: "6 分钟前",
      usageCount: 38,
    },
    {
      id: "mem-ws-language",
      content: "对内事故复盘、研发评审文档与变更日志统一使用简体中文输出。",
      scope: "workspace",
      kind: "rule",
      source: "团队协作基线设定",
      lastUsedAt: "25 分钟前",
      usageCount: 64,
    },
    {
      id: "mem-personal-concise",
      content: "代码审查意见直接标注文件路径、问题原因与最小修复 diff，省略客套语。",
      scope: "personal",
      kind: "preference",
      source: "来自对话：核心网关 PR 评审",
      lastUsedAt: "18 分钟前",
      usageCount: 29,
    },
    {
      id: "mem-project-slo",
      content: "订单撮合引擎线上 P99 延迟目标为 45ms，单实例内存上限 4GiB。",
      scope: "project",
      kind: "fact",
      source: "来自对话：Q2 容量规划会议纪要",
      lastUsedAt: "1 小时前",
      usageCount: 17,
    },
    {
      id: "mem-project-branch",
      content: "生产热修复统一从 release/prod 分支切出并同步合回主干。",
      scope: "project",
      kind: "rule",
      source: "手动录入",
      lastUsedAt: "昨天 19:20",
      usageCount: 22,
    },
    {
      id: "mem-domain-ledger",
      content: "账务分录表遵循不可变账本原则，差错更正只允许追加冲正分录。",
      scope: "domain",
      kind: "rule",
      source: "资金核算领域规范 v4.2",
      lastUsedAt: "3 小时前",
      usageCount: 41,
    },
  ],
};

export interface RawMemoryStorePayload {
  title: string;
  candidates: {
    uid: string;
    body: string;
    bucket: "workspace" | "personal" | "project" | "domain";
    thread: string;
    capturedAt: string;
  }[];
  entries: {
    uid: string;
    body: string;
    bucket: "workspace" | "personal" | "project" | "domain";
    origin: string;
    recentUse: string;
    hits: number;
  }[];
}

export const RAW_MEMORY_STORE_PAYLOAD: RawMemoryStorePayload = {
  title: "客服编排智能体 · 记忆库快照",
  candidates: [
    {
      uid: "cand-1",
      body: "处理高优先级工单时先核对客户 SLA 等级，再给出响应时限。",
      bucket: "workspace",
      thread: "高优工单升级流程复盘",
      capturedAt: "15 分钟前",
    },
  ],
  entries: [
    {
      uid: "ent-1",
      body: "对外回复不得泄露内部集群节点名与内网追踪编号。",
      bucket: "domain",
      origin: "客户支持安全基线",
      recentUse: "9 分钟前",
      hits: 52,
    },
    {
      uid: "ent-2",
      body: "每条排查摘要控制在 5 行以内，首行直接给出当前状态与下一步动作。",
      bucket: "personal",
      origin: "来自对话：值班交接模板优化",
      recentUse: "34 分钟前",
      hits: 18,
    },
  ],
};
