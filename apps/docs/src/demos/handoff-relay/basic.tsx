"use client";

import { HandoffRelay, type RelayAgent, type RelayEvent } from "@matt-ui/ui";
import { Database, FileText, FolderSearch, MessageSquare, ShieldCheck } from "lucide-react";

const AGENTS: RelayAgent[] = [
  { id: "triage", name: "分诊", role: "路由", model: "Mini 4", doing: "归类工单意图" },
  { id: "researcher", name: "调研", role: "分析", model: "Pro 5", doing: "检索二季度工单" },
  { id: "writer", name: "撰写", role: "执笔", model: "Pro 5", doing: "起草流失归因摘要" },
  { id: "reviewer", name: "审核", role: "审批", model: "Review 5", doing: "核对引用与合规" },
];

const EVENTS: RelayEvent[] = [
  {
    at: 0,
    agent: "triage",
    text: "从客服工单队列启动任务",
    logo: <MessageSquare className="size-3 text-trail-strong" />,
    cost: 0.004,
  },
  { at: 1800, agent: "triage", to: "researcher", text: "判定为深度调研", cost: 0.016 },
  {
    at: 3000,
    agent: "researcher",
    text: "检索二季度工单归档库",
    logo: <Database className="size-3 text-trail-strong" />,
    cost: 0.05,
  },
  {
    at: 3500,
    agent: "researcher",
    text: "命中 214 条流失相关工单",
    logo: <Database className="size-3 text-trail-strong" />,
    cost: 0.04,
  },
  { at: 4100, agent: "researcher", text: "聚类高频流失主题", cost: 0.05 },
  {
    at: 4600,
    agent: "researcher",
    text: "筛选出 6 份核心证据文档",
    logo: <FolderSearch className="size-3 text-success" />,
    cost: 0.03,
  },
  { at: 5100, agent: "researcher", to: "writer", text: "附带 6 份证据来源", cost: 0.02 },
  {
    at: 6400,
    agent: "writer",
    text: "标注工单数据与来源引用",
    logo: <FileText className="size-3 text-commit-fix" />,
    cost: 0.06,
  },
  { at: 7300, agent: "writer", text: "生成第 1 版归因报告草稿", cost: 0.05 },
  { at: 8000, agent: "writer", to: "reviewer", text: "附带第 1 版草稿", cost: 0.01 },
  { at: 9100, agent: "reviewer", text: "交叉核验数据引用", cost: 0.015 },
  {
    at: 9600,
    agent: "reviewer",
    text: "隐私与政策合规扫描通过",
    logo: <ShieldCheck className="size-3 text-info" />,
    cost: 0.015,
  },
  {
    at: 10000,
    agent: "reviewer",
    text: "推送摘要至 #客户洞察 频道",
    logo: <MessageSquare className="size-3 text-commit-release" />,
    cost: 0.005,
  },
  { at: 10500, agent: "reviewer", end: "approved", text: "审核签发完成", cost: 0.005 },
];

export function HandoffRelayBasic() {
  return (
    <HandoffRelay
      title="接力交接"
      task="总结二季度客户流失原因"
      agents={AGENTS}
      events={EVENTS}
      autoPlay
      speed={1}
    />
  );
}
