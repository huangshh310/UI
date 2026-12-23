/**
 * AgentInboxScreen 展示站示例共用数据。
 */
import type { AgentInboxScreenData } from "@matt-ui/screens";

export { APP_SHELL_SAMPLE_DATA } from "../app-shell-inset/data";

export const AGENT_INBOX_SAMPLE_DATA: AgentInboxScreenData = {
  title: "编排器决策收件箱",
  subtitle: "逐题确认关键分支与高风险变更",
  orchestratorName: "Orch-Control",
  items: [
    {
      id: "inbox-1",
      kind: "choice",
      title: "为高峰期检索链路选择降级策略",
      prompt: "向量索引副本在华东区出现 140ms 同步延迟，编排器已暂停自动切流，请选定兜底方案。",
      agentName: "检索协调智能体",
      agentRole: "搜索路由",
      workflowTitle: "早高峰流量护航",
      urgency: "high",
      contextChips: ["华东集群", "P99 360ms", "受影响流量 18%"],
      options: [
        {
          id: "hybrid-timeout",
          label: "保留混合召回并将向量超时收紧至 180ms",
          description: "单次请求超过 180ms 自动降级到倒排索引，兼顾语义精度与尾延迟。",
          recommended: true,
          impactHint: "预计 P99 降至 145ms · 相关性波动 -0.8%",
        },
        {
          id: "lexical-only",
          label: "全量切换至倒排索引并暂缓向量召回",
          description: "完全隔离异常副本，待延迟恢复至 30ms 内再切回。",
          impactHint: "预计 P99 降至 82ms · 长尾问答召回下降",
        },
        {
          id: "cross-region",
          label: "跨区路由至华北只读向量副本",
          description: "维持完整语义召回能力，但会增加跨区带宽与 35ms 网络往返。",
          impactHint: "预计 P99 210ms · 跨区带宽费用上升",
        },
      ],
    },
    {
      id: "inbox-2",
      kind: "variants",
      title: "选定面向客户门户的发版变更说明变体",
      prompt: "文档起草智能体产出了两版 v2.18 更新公告，请对比信息密度后拍板发布版本。",
      agentName: "发布文档智能体",
      agentRole: "技术写作",
      workflowTitle: "v2.18 发版准备",
      urgency: "normal",
      contextChips: ["v2.18.0", "对外门户公告"],
      variants: [
        {
          id: "variant-executive",
          title: "业务影响精简版",
          summary: "聚焦延迟改善、配额热更新与无感知升级说明，突出升级收益。",
          badge: "推荐",
          recommended: true,
          metrics: [
            { label: "预计阅读", value: "40 秒" },
            { label: "核心条目", value: "3 项" },
            { label: "技术深度", value: "概览" },
            { label: "适用读者", value: "全员" },
          ],
          preview: "v2.18 将检索 P99 延迟降低 12%，并支持租户级限流配额免重启生效。",
        },
        {
          id: "variant-engineering",
          title: "运维变更清单版",
          summary: "附带配置项差异、监控指标基线与一键回滚指令，适合运维与研发团队。",
          badge: "工程向",
          metrics: [
            { label: "预计阅读", value: "2.5 分钟" },
            { label: "核心条目", value: "9 项" },
            { label: "技术深度", value: "完整" },
            { label: "适用读者", value: "运维研发" },
          ],
          preview:
            "新增 gateway.burst_window=60s；兼容旧版配置，异常时执行 rollback --tag v2.17.6。",
        },
      ],
    },
    {
      id: "inbox-3",
      kind: "approval",
      title: "批准将生产网关灰度比例提升至 25%",
      prompt: "发布护航智能体已完成 5% 灰度 15 分钟健康观测（错误率 0.03%），申请扩大放量范围。",
      agentName: "发布护航智能体",
      agentRole: "灰度控制",
      workflowTitle: "v2.18 生产灰度",
      urgency: "critical",
      contextChips: ["prod-cn-east", "5xx 0.03%", "基线通过"],
      action: {
        actionName: "gateway.routing.setWeight",
        target: "prod-cn-east / api-gateway-main",
        riskLevel: "high",
        payloadPreview:
          '{\n  "stableWeight": 75,\n  "canaryWeight": 25,\n  "autoRollbackErrorRate": 0.005\n}',
        rollbackNote: "若核心接口 5xx 错误率连续 2 分钟超过 0.5%，自动回退至 stableWeight=100。",
      },
    },
    {
      id: "inbox-4",
      kind: "choice",
      title: "确定夜间回归测试集并发度上限",
      prompt: "测试编排智能体检测到预发集群内存占用已达 72%，需确认夜间全量端到端套件的并发槽位。",
      agentName: "质量保障智能体",
      agentRole: "回归测试",
      workflowTitle: "夜间质量门禁",
      urgency: "low",
      options: [
        {
          id: "concurrency-4",
          label: "限制并发为 4 槽位（稳健优先）",
          description: "内存峰值控制在 80% 以下，预计耗时 26 分钟。",
          recommended: true,
        },
        {
          id: "concurrency-8",
          label: "维持 8 槽位并临时扩容测试节点",
          description: "14 分钟内完成回归，但会触发按需算力计费。",
        },
      ],
    },
  ],
};

export interface RawOrchestratorTicket {
  boardTitle: string;
  entries: {
    ticketId: string;
    title: string;
    detail: string;
    agent: string;
    command: string;
    resource: string;
  }[];
}

export const RAW_ORCHESTRATOR_TICKET: RawOrchestratorTicket = {
  boardTitle: "值班安全审批队列",
  entries: [
    {
      ticketId: "tk-901",
      title: "批准导出脱敏审计日志",
      detail: "合规巡检智能体请求生成近 7 天权限变更汇总包并推送至内部审计目录。",
      agent: "合规巡检智能体",
      command: "audit.exportMaskedReport",
      resource: "sec-audit-vault / weekly-2026-w19",
    },
    {
      ticketId: "tk-902",
      title: "批准清理过期临时索引快照",
      detail: "存储优化智能体识别出 14 天前已归档的 12 份只读快照，可释放 180GB 空间。",
      agent: "存储治理智能体",
      command: "index.pruneSnapshots",
      resource: "search-cluster / cold-tier",
    },
  ],
};
