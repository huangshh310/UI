import type { AutonomyDialItem } from "@matt-ui/motion";
import { GoogleDriveLogo } from "@phosphor-icons/react";
import { BookOpen, Database, FileSearch, GitPullRequest, Rocket, Trash2 } from "lucide-react";
import { GmailLogo, HubSpotLogo, StripeLogo } from "../agent-mailroom/logos";

export const SALES_ACTIONS: AutonomyDialItem[] = [
  {
    id: "read",
    label: "读取文件与文档",
    risk: "safe",
    icon: <BookOpen className="size-4 text-foreground" />,
  },
  {
    id: "draft",
    label: "起草跟进邮件",
    risk: "safe",
    icon: <GmailLogo />,
  },
  {
    id: "crm",
    label: "更新 CRM 客户记录",
    risk: "risky",
    icon: <HubSpotLogo />,
  },
  {
    id: "send",
    label: "发送客户邮件",
    risk: "risky",
    icon: <GmailLogo />,
  },
  {
    id: "delete",
    label: "删除云盘文件",
    risk: "destructive",
    icon: <GoogleDriveLogo weight="duotone" className="size-4 text-success" />,
  },
  {
    id: "spend",
    label: "发起付款",
    risk: "destructive",
    icon: <StripeLogo />,
  },
];

export const OPS_ACTIONS: AutonomyDialItem[] = [
  {
    id: "logs",
    label: "读取运行日志与指标",
    detail: "只读 · 近 24 小时",
    risk: "safe",
    icon: <FileSearch className="size-4" />,
  },
  {
    id: "pr",
    label: "提交修复 Pull Request",
    detail: "仅推送至特性分支",
    risk: "safe",
    icon: <GitPullRequest className="size-4" />,
  },
  {
    id: "deploy",
    label: "发布预发环境",
    detail: "staging 集群 · 自动回滚",
    risk: "risky",
    icon: <Rocket className="size-4" />,
  },
  {
    id: "migrate",
    label: "执行数据库迁移",
    detail: "生产主库 · 需锁表",
    risk: "destructive",
    icon: <Database className="size-4" />,
  },
  {
    id: "purge",
    label: "清理过期缓存卷",
    detail: "释放 120 GB 存储",
    risk: "destructive",
    icon: <Trash2 className="size-4" />,
  },
];

export interface AgentPolicyResponse {
  agentName: string;
  rules: {
    code: string;
    title: string;
    scope: string;
    impact: "low" | "medium" | "high";
  }[];
}

export const POLICY_API_RESPONSE: AgentPolicyResponse = {
  agentName: "Support Copilot",
  rules: [
    {
      code: "kb.search",
      title: "Search help center",
      scope: "Read-only · public docs",
      impact: "low",
    },
    {
      code: "ticket.tag",
      title: "Tag support tickets",
      scope: "Internal metadata",
      impact: "low",
    },
    {
      code: "customer.reply",
      title: "Send customer reply",
      scope: "External email",
      impact: "medium",
    },
    {
      code: "billing.refund",
      title: "Issue invoice refund",
      scope: "Up to $500",
      impact: "high",
    },
  ],
};

export const toAutonomyItems = (res: AgentPolicyResponse): AutonomyDialItem[] =>
  res.rules.map((rule) => ({
    id: rule.code,
    label: rule.title,
    detail: rule.scope,
    risk: rule.impact === "high" ? "destructive" : rule.impact === "medium" ? "risky" : "safe",
  }));
