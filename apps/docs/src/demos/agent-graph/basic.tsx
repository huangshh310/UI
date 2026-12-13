"use client";
import { Claude, OpenAI, Gemini } from "@lobehub/icons";
import { AgentGraph, type GraphNode, type GraphCall } from "@matt-ui/motion";
import {
  Search,
  Database,
  BookOpen,
  GitBranch,
  MessageSquareText,
  Users,
  Wallet,
} from "lucide-react";
import { useEffect, useState } from "react";
const agents: GraphNode[] = [
  {
    id: "lead",
    kind: "agent",
    name: "调度助手",
    short: "调度",
    detail: "Opus 5.5",
    icon: <Claude.Color />,
    lead: true,
    doing: "将新版定价页的上线任务分配给四个助手",
    cost: 0.22,
  },
  {
    id: "research",
    kind: "agent",
    name: "调研助手",
    short: "调研",
    detail: "Sonnet 5.5",
    icon: <Claude.Color />,
    doing: "对比五家竞品的订阅方案",
    cost: 0.13,
  },
  {
    id: "analyst",
    kind: "agent",
    name: "分析助手",
    short: "分析",
    detail: "Gemini 3.8 Pro",
    icon: <Gemini.Color />,
    doing: "统计各方案的订阅人数和升级率",
    cost: 0.09,
  },
  {
    id: "dev",
    kind: "agent",
    name: "开发助手",
    short: "开发",
    detail: "GPT-6 Sol",
    icon: <OpenAI />,
    doing: "在新分支开发定价页并运行测试",
    cost: 0.18,
  },
  {
    id: "writer",
    kind: "agent",
    name: "文案助手",
    short: "文案",
    detail: "Sonnet 5.5",
    icon: <Claude.Color />,
    doing: "根据调研结论撰写上线公告",
    cost: 0.08,
  },
];
const tools: GraphNode[] = [
  { id: "docs", kind: "tool", name: "知识库", icon: <BookOpen /> },
  {
    id: "search",
    kind: "tool",
    name: "网页搜索",
    short: "搜索",
    icon: <Search className="text-info" />,
  },
  {
    id: "db",
    kind: "tool",
    name: "数据库",
    short: "数据",
    icon: <Database className="text-success" />,
  },
  {
    id: "crm",
    kind: "tool",
    name: "客户管理",
    short: "客户",
    icon: <Users className="text-warning" />,
  },
  { id: "git", kind: "tool", name: "代码仓库", short: "仓库", icon: <GitBranch /> },
  {
    id: "pay",
    kind: "tool",
    name: "支付服务",
    short: "支付",
    icon: <Wallet className="text-info" />,
  },
  { id: "you", kind: "user", name: "你", doing: "提交定价页的上线请求" },
  {
    id: "chat",
    kind: "tool",
    name: "团队消息",
    short: "消息",
    icon: <MessageSquareText className="text-success" />,
  },
];
const requests = [
  ["lead", "research", "对比竞品方案"],
  ["lead", "analyst", "汇总升级率"],
  ["research", "search", "查询订阅价格"],
  ["writer", "chat", "同步文案初稿"],
  ["dev", "git", "读取最新提交"],
  ["analyst", "crm", "筛选付费客户"],
  ["analyst", "db", "查询订阅人数"],
  ["dev", "pay", "校验结账接口"],
  ["lead", "dev", "构建预览版本"],
  ["research", "docs", "整理调研笔记"],
  ["lead", "writer", "准备上线公告"],
  ["writer", "you", "确认公告内容"],
  ["writer", "docs", "补充方案介绍"],
  ["dev", "git", "提交修改"],
  ["you", "lead", "检查发布进度"],
  ["lead", "chat", "发送上线摘要"],
] as const;
const edges = requests.map(([a, b]) => [a, b] as const);
function recentCalls(tick: number) {
  const calls: GraphCall[] = [];
  for (let i = tick - 95; i <= tick; i++) {
    const [from, to, label] = requests[(i + 96) % requests.length]!;
    const age = tick - i;
    const status = age < 2 ? "pending" : (i + 96) % 48 === 7 ? "error" : "ok";
    calls.push({
      id: String(i),
      from,
      to,
      label,
      at: i * 550,
      status,
      ms: age < 2 ? undefined : 900 + ((i + 96) % 9) * 42,
    });
  }
  return calls;
}
function liveNode(node: GraphNode, tick: number): GraphNode {
  const phase = tick % 48;
  const current = { ...node, cost: (node.cost ?? 0) + tick * 0.001 };
  if (node.id === "writer" && phase >= 11 && phase < 23)
    return { ...current, status: "waiting", doing: "等待你确认：是否将公告发送至发布频道？" };
  if (node.id === "dev" && phase >= 9 && phase < 17)
    return { ...current, status: "error", doing: "结账接口校验失败，正在准备重新请求" };
  if (node.id === "research" && phase > 28)
    return { ...current, status: "done", doing: "已保存调研结果" };
  return { ...current, status: "working" };
}
export function AgentGraphBasic() {
  const [tick, setTick] = useState(0);
  useEffect(() => {
    const timer = window.setInterval(() => setTick((current) => current + 1), 550);
    return () => window.clearInterval(timer);
  }, []);
  const nodes = agents.map((node) => liveNode(node, tick)).concat(tools);
  return <AgentGraph nodes={nodes} calls={recentCalls(tick)} edges={edges} now={tick * 550} />;
}
