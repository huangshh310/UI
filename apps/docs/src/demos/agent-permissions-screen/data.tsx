import type {
  AgentActionPolicy,
  AgentAutonomyLevel,
  AgentPermissionsScreenData,
} from "@matt-ui/screens";
import { APP_SHELL_SAMPLE_DATA } from "../app-shell-inset/data";

export { APP_SHELL_SAMPLE_DATA };

export const AGENT_PERMISSIONS_SAMPLE_DATA: AgentPermissionsScreenData = {
  title: "智能体自主权限配置",
  subtitle: "设定默认自主级别与不可逾越的安全红线，并按应用配置细粒度动作执行策略。",
  workspaceName: "nova-ops-prod",
  autonomyLevel: "balanced",
  redLines: [
    {
      id: "rl-data-purge",
      title: "执行生产数据删除或表结构裁剪",
      description: "涉及不可逆数据清除、批量归档或删除索引时必须暂停等待审批。",
      enabled: true,
      category: "数据安全",
    },
    {
      id: "rl-secret-rotate",
      title: "读取密钥凭据或修改访问令牌权限",
      description: "访问生产密钥库、轮换 API 令牌或调整成员角色前强制二次确认。",
      enabled: true,
      category: "身份与凭据",
    },
    {
      id: "rl-external-notify",
      title: "向外部客户或公开状态页发送通告",
      description: "外发故障通报与客户邮件前展示完整正文并等待人工签发。",
      enabled: true,
      category: "对外通信",
    },
    {
      id: "rl-cost-spike",
      title: "单次任务预估费用超过 $25",
      description: "高并发批量调用前先预估 Token 成本，超阈值时主动请求确认。",
      enabled: false,
      category: "成本风控",
    },
  ],
  apps: [
    {
      id: "repohub",
      name: "RepoHub 代码仓",
      category: "代码与研发",
      monogram: "R",
      accountLabel: "ops-agent@nova.example",
      status: "connected",
      lastUsedAt: "4 分钟前",
      actions: [
        {
          id: "read-diff",
          name: "读取提交记录与变更差异",
          description: "浏览仓库分支、构建日志与静态检查报告。",
          riskLevel: "low",
          policy: "auto",
        },
        {
          id: "open-pr",
          name: "创建修复分支与合并请求",
          description: "推送修复补丁到非保护分支并填写变更说明。",
          riskLevel: "medium",
          policy: "auto",
        },
        {
          id: "merge-release",
          name: "合并主干或发布分支",
          description: "将通过检查的变更正式合并入生产发布分支。",
          riskLevel: "high",
          policy: "ask",
        },
        {
          id: "force-push",
          name: "强制改写历史提交",
          description: "对共享远程分支执行强制推送或删除分支。",
          riskLevel: "high",
          policy: "deny",
        },
      ],
    },
    {
      id: "taskflow",
      name: "TaskFlow 工单台",
      category: "工单与值班",
      monogram: "T",
      accountLabel: "triage-bot@nova.example",
      status: "connected",
      lastUsedAt: "11 分钟前",
      actions: [
        {
          id: "triage-label",
          name: "归类标签并关联历史相似工单",
          description: "为新进告警自动打标、补充根因线索与优先级建议。",
          riskLevel: "low",
          policy: "auto",
        },
        {
          id: "assign-oncall",
          name: "分派值班负责人并升级优先级",
          description: "修改工单指派对象或升级为 P1 紧急事件。",
          riskLevel: "medium",
          policy: "ask",
        },
        {
          id: "close-incident",
          name: "关闭生产事故工单",
          description: "将生产故障工单标记为已解决并结束值班追踪。",
          riskLevel: "high",
          policy: "deny",
        },
      ],
    },
    {
      id: "deploydesk",
      name: "DeployDesk 发布台",
      category: "运维部署",
      monogram: "D",
      accountLabel: "release-runner@nova.example",
      status: "restricted",
      lastUsedAt: "35 分钟前",
      actions: [
        {
          id: "read-metrics",
          name: "查询发布健康度与灰度指标",
          description: "获取实例延迟、错误率与副本滚动状态。",
          riskLevel: "low",
          policy: "auto",
        },
        {
          id: "rollback-canary",
          name: "回滚灰度流量至上一稳定版",
          description: "指标异常时将灰度比例降为 0% 并恢复旧版镜像。",
          riskLevel: "high",
          policy: "ask",
        },
        {
          id: "scale-prod",
          name: "调整生产集群副本上限",
          description: "扩容或缩容核心交易服务生产节点规格。",
          riskLevel: "high",
          policy: "deny",
        },
      ],
    },
  ],
};

export interface RawPolicyConfigPayload {
  workspace: string;
  tier: AgentAutonomyLevel;
  mandatoryChecks: { code: string; name: string; note: string; active: boolean }[];
  services: {
    code: string;
    name: string;
    group: string;
    operations: { code: string; title: string; summary: string; mode: AgentActionPolicy }[];
  }[];
}

export const RAW_POLICY_CONFIG_PAYLOAD: RawPolicyConfigPayload = {
  workspace: "数据研发团队 · 权限策略快照",
  tier: "careful",
  mandatoryChecks: [
    {
      code: "chk-export",
      name: "导出含客户明细的报表文件",
      note: "跨工作区导出明细数据前须经负责人审批。",
      active: true,
    },
    {
      code: "chk-schema",
      name: "修改数仓核心维表字段",
      note: "影响下游 BI 报表的结构变更须人工确认。",
      active: true,
    },
  ],
  services: [
    {
      code: "wikidocs",
      name: "WikiDocs 知识库",
      group: "文档协作",
      operations: [
        {
          code: "read-doc",
          title: "检索内部架构文档",
          summary: "按关键词与目录读取团队公开知识页。",
          mode: "auto",
        },
        {
          code: "publish-doc",
          title: "发布正式规范文档",
          summary: "向全员空间发布定稿并发送变更通知。",
          mode: "ask",
        },
      ],
    },
  ],
};
