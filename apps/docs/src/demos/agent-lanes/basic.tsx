"use client";
import { Claude, OpenAI, Gemini } from "@lobehub/icons";
import { AgentLanes, type LaneTask, type LaneAgent } from "@matt-ui/motion";
import {
  BookOpen,
  Search,
  GitBranch,
  MessageSquare,
  PenTool,
  CreditCard,
  Users,
} from "lucide-react";
import { useEffect, useState } from "react";
const agents: LaneAgent[] = [
  { id: "research", name: "调研助手", model: "Opus 5.5", avatar: <Claude.Color /> },
  { id: "writer", name: "文案助手", model: "Sonnet 5.5", avatar: <Claude.Color /> },
  { id: "review", name: "审核助手", model: "GPT-6 Sol", avatar: <OpenAI /> },
  { id: "ops", name: "运维助手", model: "Gemini 3.8 Flash", avatar: <Gemini.Color /> },
];
const minute = 60000;
const tasks: LaneTask[] = [
  {
    id: "price",
    agentId: "research",
    title: "竞品定价调研",
    start: -27 * minute,
    end: -16 * minute,
    status: "done",
    handoffTo: "draft",
    summary: ["对比了五家竞品的定价", "将结论交给文案助手"],
    tools: [<Search key="search" className="text-info" />, <BookOpen key="docs" />],
  },
  {
    id: "notes",
    agentId: "research",
    title: "客户访谈",
    start: -9 * minute,
    status: "running",
    summary: ["已阅读 14 份访谈记录", "正在按主题整理用户反馈"],
    tools: [<BookOpen key="docs" />, <MessageSquare key="chat" className="text-success" />],
  },
  {
    id: "draft",
    agentId: "writer",
    title: "撰写定价页文案",
    start: -15 * minute,
    status: "running",
    summary: ["已整理三个套餐的差异", "正在核对设计稿中的文字长度"],
    tools: [<PenTool key="design" className="text-destructive" />, <BookOpen key="docs" />],
  },
  {
    id: "pr",
    agentId: "review",
    title: "审核账单 PR #482",
    start: -29 * minute,
    end: -19 * minute,
    status: "done",
    summary: ["检查了计费逻辑", "已通过回归测试"],
    tools: [<GitBranch key="branch" />, <CreditCard key="pay" className="text-info" />],
  },
  {
    id: "sync",
    agentId: "ops",
    title: "同步客户数据",
    start: -27 * minute,
    end: -20 * minute,
    status: "failed",
    summary: ["客户系统请求超时", "已保存同步进度"],
    tools: [<Users key="crm" className="text-destructive" />],
  },
  {
    id: "keys",
    agentId: "ops",
    title: "轮换服务密钥",
    start: -12 * minute,
    status: "waiting",
    ask: "现在轮换支付和模型服务的密钥？运行中的任务会在约 30 秒内重新连接。",
    tools: [<CreditCard key="pay" className="text-info" />, <GitBranch key="repo" />],
  },
];
function snapshot(now: number) {
  if (now < 4 * minute) return tasks;
  const updated = tasks.map((task): LaneTask =>
    task.id === "draft"
      ? {
          ...task,
          end: 4 * minute,
          status: "done",
          handoffTo: "copy",
          summary: ["已完成三个套餐的文案", "已提交审核"],
        }
      : task,
  );
  updated.push({
    id: "copy",
    agentId: "review",
    start: 4.5 * minute,
    title: "审核定价文案",
    status: "running",
    summary: ["核对套餐名称与价格", "检查支付页面的说明"],
    tools: [<PenTool key="design" className="text-info" />],
  });
  return updated;
}
export function AgentLanesBasic() {
  const [now, setNow] = useState(0);
  useEffect(() => {
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    const timer = window.setInterval(() => {
      if (!media.matches && !document.hidden) setNow((time) => time + 4000);
    }, 250);
    return () => window.clearInterval(timer);
  }, []);
  return (
    <AgentLanes
      key={Math.floor(now / (15 * minute))}
      agents={agents}
      tasks={snapshot(now % (15 * minute))}
      now={now % (15 * minute)}
    />
  );
}
