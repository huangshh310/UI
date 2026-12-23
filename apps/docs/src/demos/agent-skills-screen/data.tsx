import type { AgentSkillsScreenData } from "@matt-ui/screens";
import { APP_SHELL_SAMPLE_DATA } from "../app-shell-inset/data";

export { APP_SHELL_SAMPLE_DATA };

export const AGENT_SKILLS_SAMPLE_DATA: AgentSkillsScreenData = {
  title: "智能体技能库",
  subtitle: "管理工作区已安装技能并探索新能力，点击任意技能卡片在右侧抽屉核查触发条件与权限。",
  workspaceName: "nova-skills-hub",
  skills: [
    {
      id: "skill-incident-triage",
      name: "故障告警初筛分诊",
      monogram: "诊",
      category: "可观测运维",
      version: "2.4.0",
      author: "平台可靠性团队",
      description: "自动关联告警上下文、慢查询采样与近期变更单，快速输出首发根因假设与分派建议。",
      installed: true,
      enabled: true,
      triggers: [
        "监控告警平台产生 P1 或 P2 级别生产异常事件时自动介入",
        "值班频道内 5 分钟内出现连续 3 条同源错误摘要",
      ],
      permissions: [
        {
          id: "perm-metrics",
          name: "读取时序指标与日志采样",
          scope: "观测平台只读",
          riskLevel: "low",
        },
        {
          id: "perm-assign",
          name: "更新告警事件责任小组",
          scope: "告警单写操作",
          riskLevel: "medium",
        },
      ],
      dependencies: ["观测平台连接器", "值班排班服务"],
      recentRuns: [
        {
          id: "run-9024",
          summary: "分诊支付清分延迟告警 INC-9024 并定位索引切换变更",
          timeLabel: "16 分钟前",
          durationLabel: "3.8s",
          status: "succeeded",
        },
        {
          id: "run-9019",
          summary: "汇总华东边缘节点 502 瞬时抖动关联链路",
          timeLabel: "2 小时前",
          durationLabel: "5.1s",
          status: "succeeded",
        },
      ],
    },
    {
      id: "skill-sla-guard",
      name: "工单 SLA 逾期预警",
      monogram: "单",
      category: "客户支持",
      version: "1.6.2",
      author: "服务运营工程组",
      description:
        "监测高优客户工单剩余响应时长，在逼近 SLA 红线前自动推送升级提醒并草拟状态说明。",
      installed: true,
      enabled: true,
      triggers: [
        "重点客户工单距首次响应截止时间不足 20 分钟",
        "工单被标记为升级复核且超过 30 分钟无新跟进记录",
      ],
      permissions: [
        {
          id: "perm-ticket-read",
          name: "读取工单详情与客户等级",
          scope: "工单中心只读",
          riskLevel: "low",
        },
        {
          id: "perm-ticket-note",
          name: "写入内部协同备注",
          scope: "工单备注写操作",
          riskLevel: "medium",
        },
      ],
      dependencies: ["工单中心连接器", "客户合同等级表"],
      recentRuns: [
        {
          id: "run-tk-4821",
          summary: "为工单 #TK-4821 生成 SLA 升级摘要并通知值班经理",
          timeLabel: "42 分钟前",
          durationLabel: "2.4s",
          status: "succeeded",
        },
      ],
    },
    {
      id: "skill-sql-review",
      name: "数据迁移合规审查",
      monogram: "库",
      category: "数据治理",
      version: "1.2.0",
      author: "数据库架构组",
      description: "自动检查数据库变更脚本是否符合扩展-收缩两阶段规范并验证是否存在锁表风险。",
      installed: true,
      enabled: false,
      triggers: ["代码仓库中提交了包含 schema 变更目录的合并请求"],
      permissions: [
        { id: "perm-repo-diff", name: "读取代码变更差异", scope: "代码仓库只读", riskLevel: "low" },
      ],
      dependencies: ["代码仓库连接器"],
      recentRuns: [
        {
          id: "run-mig-12",
          summary: "拦截单步删列迁移脚本并附带向后兼容改写建议",
          timeLabel: "昨天 16:45",
          durationLabel: "6.0s",
          status: "failed",
        },
      ],
    },
    {
      id: "skill-release-notes",
      name: "发布说明与回滚单编排",
      monogram: "发",
      category: "研发交付",
      version: "1.3.0",
      author: "发布工程组",
      description:
        "自动聚合本次版本包含的提交记录、指标门禁与一键回滚命令，生成标准化发布评审文档。",
      installed: false,
      triggers: ["发版平台创建预发验收标签时自动触发", "研发负责人在对话中请求生成版本变更汇总"],
      permissions: [
        {
          id: "perm-rel-read",
          name: "读取版本标签与提交历史",
          scope: "代码仓库只读",
          riskLevel: "low",
        },
        {
          id: "perm-doc-write",
          name: "在文档空间创建发布说明草稿",
          scope: "文档空间写入",
          riskLevel: "medium",
        },
      ],
      dependencies: ["代码仓库连接器", "文档空间连接器"],
    },
    {
      id: "skill-cost-anomaly",
      name: "算力与调用成本异动巡检",
      monogram: "费",
      category: "成本治理",
      version: "0.9.4",
      author: "FinOps 工作组",
      description: "识别单日模型调用或集群资源异常飙升的工作流，定位高消耗任务并提出限流方案。",
      installed: false,
      triggers: ["单日工作区资源消耗环比超出基线 35% 时自动介入"],
      permissions: [
        {
          id: "perm-billing-read",
          name: "读取工作区计量汇总报表",
          scope: "计费中心只读",
          riskLevel: "low",
        },
        {
          id: "perm-quota-cap",
          name: "申请临时配额限流提案",
          scope: "需人工审批执行",
          riskLevel: "high",
        },
      ],
      dependencies: ["计费计量连接器"],
    },
  ],
};

export interface RawSkillCatalogPayload {
  heading: string;
  entries: {
    code: string;
    title: string;
    domain: string;
    brief: string;
    added: boolean;
    active: boolean;
    signals: string[];
    grants: string[];
  }[];
}

export const RAW_SKILL_CATALOG_PAYLOAD: RawSkillCatalogPayload = {
  heading: "平台工程团队 · 技能注册目录",
  entries: [
    {
      code: "sk-trace",
      title: "分布式链路热点定位",
      domain: "性能剖析",
      brief: "自动提取慢请求调用树中最耗时的 RPC 与数据库段落。",
      added: true,
      active: true,
      signals: ["接口 P99 延迟连续 5 分钟超过预设基线"],
      grants: ["链路追踪只读权限", "拓扑元数据读取"],
    },
    {
      code: "sk-oncall-handover",
      title: "跨班次值班交接摘要",
      domain: "运维协作",
      brief: "在交接班前汇总未闭环故障、静默规则与待跟进工单。",
      added: false,
      active: false,
      signals: ["每日 09:00 与 21:00 班次切换前 15 分钟自动介入"],
      grants: ["值班日历读取", "协作群消息发送"],
    },
  ],
};
