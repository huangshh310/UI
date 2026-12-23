/**
 * AgentsDirectoryScreen 展示站示例共用数据。
 */
import type { AgentsDirectoryData } from "@matt-ui/screens";
import { APP_SHELL_SAMPLE_DATA } from "../app-shell-inset/data";

export { APP_SHELL_SAMPLE_DATA };

export const AGENTS_DIRECTORY_SAMPLE_DATA: AgentsDirectoryData = {
  title: "智能体团队目录",
  subtitle: "沉静留白卡片网格呈现全部协作智能体与确定性像素徽标，支持详情巡检与即时创建",
  teamName: "智能体运维与质量中心",
  availableModels: ["Atlas-Reasoning-3", "Pulse-Fast-2", "Nova-Coder-4"],
  availableTools: ["kb.search", "ticket.read", "metrics.query", "config.diff", "notify.send"],
  agents: [
    {
      id: "agent-triage",
      name: "工单分诊智能体",
      role: "告警归类与值班派单",
      description: "自动汇总工单与告警上下文，按影响面评估 SLA 级别并匹配对应值班队列。",
      status: "active",
      model: "Atlas-Reasoning-3",
      owner: "林清晏",
      successRate: 98.4,
      totalRuns: 2480,
      lastActiveAt: "1 分钟前",
      config: {
        temperature: 0.2,
        maxTokens: 16384,
        timeoutSec: 45,
        tools: ["kb.search", "ticket.read", "notify.send"],
        systemPromptExcerpt: "先检索近 24 小时关联故障，再输出结构化分诊级别与派单建议。",
      },
      recentRuns: [
        {
          id: "RUN-8921",
          taskTitle: "支付回调 P95 升高告警分诊",
          status: "completed",
          durationLabel: "1.9s",
          timestamp: "15:18",
        },
        {
          id: "RUN-8918",
          taskTitle: "华东节点网关超时工单归并",
          status: "completed",
          durationLabel: "2.3s",
          timestamp: "15:04",
        },
      ],
    },
    {
      id: "agent-release-guard",
      name: "发布守护智能体",
      role: "灰度放量指标与门禁巡检",
      description: "持续对比灰度版本与基线的成功率、延迟及拦截率偏移，必要时建议回滚。",
      status: "active",
      model: "Atlas-Reasoning-3",
      owner: "周明远",
      successRate: 99.1,
      totalRuns: 1120,
      lastActiveAt: "4 分钟前",
      config: {
        temperature: 0.1,
        maxTokens: 32768,
        timeoutSec: 60,
        tools: ["metrics.query", "config.diff"],
        systemPromptExcerpt: "任意安全门禁触发阻断时禁止建议自动推进灰度，须附带差异依据。",
      },
      recentRuns: [
        {
          id: "RUN-8914",
          taskTitle: "v2.4.0-rc2 10% 灰度阶段复检",
          status: "running",
          durationLabel: "4.2s",
          timestamp: "15:15",
        },
      ],
    },
    {
      id: "agent-compliance",
      name: "合规稽核智能体",
      role: "出站载荷脱敏与策略核验",
      description: "在工具外呼与报表导出前检查敏感个人字段及外域白名单，生成可追溯审计单。",
      status: "idle",
      model: "Pulse-Fast-2",
      owner: "苏晚晴",
      successRate: 99.6,
      totalRuns: 3690,
      lastActiveAt: "16 分钟前",
      config: {
        temperature: 0,
        maxTokens: 8192,
        timeoutSec: 25,
        tools: ["kb.search", "notify.send"],
        systemPromptExcerpt: "对未脱敏手机号与证件号一律标记高危并转入人工复核队列。",
      },
      recentRuns: [
        {
          id: "RUN-8892",
          taskTitle: "月结供应商对账单外发核验",
          status: "completed",
          durationLabel: "0.9s",
          timestamp: "14:58",
        },
      ],
    },
    {
      id: "agent-code-review",
      name: "代码评审智能体",
      role: "变更风险与架构约束检查",
      description: "针对提交差异检查接口兼容、安全边界与测试覆盖缺口并输出行级评审建议。",
      status: "paused",
      model: "Nova-Coder-4",
      owner: "陈致远",
      successRate: 95.8,
      totalRuns: 845,
      lastActiveAt: "2 小时前",
      config: {
        temperature: 0.1,
        maxTokens: 32768,
        timeoutSec: 90,
        tools: ["config.diff", "kb.search"],
      },
      recentRuns: [
        {
          id: "RUN-8820",
          taskTitle: "网关鉴权中间件提交评审",
          status: "failed",
          durationLabel: "90.0s",
          timestamp: "13:12",
        },
      ],
    },
  ],
};

export interface RawTeamRosterSnapshot {
  workspaceTitle: string;
  squad: string;
  entries: {
    code: string;
    displayName: string;
    specialty: string;
    summary: string;
    state: "active" | "idle" | "paused" | "degraded";
    modelName: string;
    executions: number;
    recentAt: string;
    tools: string[];
  }[];
}

export const RAW_TEAM_ROSTER_SNAPSHOT: RawTeamRosterSnapshot = {
  workspaceTitle: "数据平台智能体花名册",
  squad: "数仓与质量研发组",
  entries: [
    {
      code: "dw-sql-lint",
      displayName: "查询优化智能体",
      specialty: "慢查询改写与索引建议",
      summary: "识别全表扫描与冗余连接并输出低成本等价查询方案。",
      state: "active",
      modelName: "Nova-Coder-4",
      executions: 520,
      recentAt: "5 分钟前",
      tools: ["metrics.query", "kb.search"],
    },
    {
      code: "dw-lineage",
      displayName: "血缘追踪智能体",
      specialty: "字段变更影响面分析",
      summary: "在表结构变更前扫描下游看板与报表任务依赖清单。",
      state: "idle",
      modelName: "Atlas-Reasoning-3",
      executions: 310,
      recentAt: "32 分钟前",
      tools: ["config.diff"],
    },
  ],
};
