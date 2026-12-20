import { Claude, Gemini, OpenAI } from "@lobehub/icons";
import type { AgentLanesData, LaneAgent, LaneTask } from "@matt-ui/motion";
import {
  BookOpen,
  CreditCard,
  GitBranch,
  MessageSquare,
  PenTool,
  Search,
  Users,
} from "lucide-react";

export const LANE_MINUTE = 60000;

export const DEMO_LANE_AGENTS: LaneAgent[] = [
  { id: "research", name: "调研助手", model: "Opus 5.5", avatar: <Claude.Color /> },
  { id: "writer", name: "文案助手", model: "Sonnet 5.5", avatar: <Claude.Color /> },
  { id: "review", name: "审核助手", model: "GPT-6 Sol", avatar: <OpenAI /> },
  { id: "ops", name: "运维助手", model: "Gemini 3.8 Flash", avatar: <Gemini.Color /> },
];

export const DEMO_LANE_TASKS: LaneTask[] = [
  {
    id: "price",
    agentId: "research",
    title: "竞品定价调研",
    start: -27 * LANE_MINUTE,
    end: -16 * LANE_MINUTE,
    status: "done",
    handoffTo: "draft",
    summary: ["对比了五家竞品的定价", "将结论交给文案助手"],
    tools: [<Search key="search" className="text-info" />, <BookOpen key="docs" />],
  },
  {
    id: "notes",
    agentId: "research",
    title: "客户访谈",
    start: -9 * LANE_MINUTE,
    status: "running",
    summary: ["已阅读 14 份访谈记录", "正在按主题整理用户反馈"],
    tools: [<BookOpen key="docs" />, <MessageSquare key="chat" className="text-success" />],
  },
  {
    id: "draft",
    agentId: "writer",
    title: "撰写定价页文案",
    start: -15 * LANE_MINUTE,
    status: "running",
    summary: ["已整理三个套餐的差异", "正在核对设计稿中的文字长度"],
    tools: [<PenTool key="design" className="text-destructive" />, <BookOpen key="docs" />],
  },
  {
    id: "pr",
    agentId: "review",
    title: "审核账单 PR #482",
    start: -29 * LANE_MINUTE,
    end: -19 * LANE_MINUTE,
    status: "done",
    summary: ["检查了计费逻辑", "已通过回归测试"],
    tools: [<GitBranch key="branch" />, <CreditCard key="pay" className="text-info" />],
  },
  {
    id: "sync",
    agentId: "ops",
    title: "同步客户数据",
    start: -27 * LANE_MINUTE,
    end: -20 * LANE_MINUTE,
    status: "failed",
    summary: ["客户系统请求超时", "已保存同步进度"],
    tools: [<Users key="crm" className="text-destructive" />],
  },
  {
    id: "keys",
    agentId: "ops",
    title: "轮换服务密钥",
    start: -12 * LANE_MINUTE,
    status: "waiting",
    ask: "现在轮换支付和模型服务的密钥？运行中的任务会在约 30 秒内重新连接。",
    tools: [<CreditCard key="pay" className="text-info" />, <GitBranch key="repo" />],
  },
];

export function buildLaneSnapshot(
  now: number,
  decisions: Record<string, "approved" | "rejected">,
): AgentLanesData {
  const baseTasks = DEMO_LANE_TASKS.map((task): LaneTask => {
    const decision = decisions[task.id];
    if (decision === "approved") return { ...task, status: "running", end: undefined };
    if (decision === "rejected") return { ...task, status: "failed", end: now };
    if (now >= 4 * LANE_MINUTE && task.id === "draft") {
      return {
        ...task,
        end: 4 * LANE_MINUTE,
        status: "done",
        handoffTo: "copy",
        summary: ["已完成三个套餐的文案", "已提交审核"],
      };
    }
    return task;
  });

  if (now >= 4 * LANE_MINUTE) {
    baseTasks.push({
      id: "copy",
      agentId: "review",
      start: 4.5 * LANE_MINUTE,
      title: "审核定价文案",
      status: "running",
      summary: ["核对套餐名称与价格", "检查支付页面的说明"],
      tools: [<PenTool key="design" className="text-info" />],
    });
  }
  return { agents: DEMO_LANE_AGENTS, tasks: baseTasks };
}

export interface PipelineScheduleResponse {
  windowMinutes: number;
  runners: { id: string; displayName: string; engine: string }[];
  executions: {
    execId: string;
    runnerId: string;
    label: string;
    phase: "done" | "running" | "waiting" | "failed";
    startedMs: number;
    finishedMs?: number;
    nextExecId?: string;
    question?: string;
    notes?: string[];
  }[];
}

export const SCHEDULE_API_RESPONSE: PipelineScheduleResponse = {
  windowMinutes: 30,
  runners: [
    { id: "r-plan", displayName: "Planner", engine: "Opus 5.5" },
    { id: "r-deploy", displayName: "Deployer", engine: "Sonnet 5.5" },
  ],
  executions: [
    {
      execId: "ex-1",
      runnerId: "r-plan",
      label: "Generate rollout plan",
      phase: "done",
      startedMs: -24 * LANE_MINUTE,
      finishedMs: -14 * LANE_MINUTE,
      nextExecId: "ex-2",
      notes: ["Checked 3 services", "Handed off to Deployer"],
    },
    {
      execId: "ex-2",
      runnerId: "r-deploy",
      label: "Promote canary to 100%",
      phase: "waiting",
      startedMs: -12 * LANE_MINUTE,
      question: "Promote EU canary cluster to 100% traffic?",
    },
  ],
};

export function toAgentLanesData(source: PipelineScheduleResponse): AgentLanesData {
  return {
    agents: source.runners.map((runner) => ({
      id: runner.id,
      name: runner.displayName,
      model: runner.engine,
    })),
    tasks: source.executions.map((exec) => ({
      id: exec.execId,
      agentId: exec.runnerId,
      title: exec.label,
      status: exec.phase,
      start: exec.startedMs,
      end: exec.finishedMs,
      handoffTo: exec.nextExecId,
      ask: exec.question,
      summary: exec.notes,
    })),
  };
}
