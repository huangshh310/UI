import { Claude, Gemini, OpenAI } from "@lobehub/icons";
import type { AgentFleetData, FleetAgent, FleetStatus, FleetStep } from "@matt-ui/motion";
import {
  BookOpen,
  ChartColumn,
  CreditCard,
  GitBranch,
  MessagesSquare,
  PenTool,
  Search,
  Terminal,
} from "lucide-react";

const TOOLS = {
  chat: <MessagesSquare className="text-success" />,
  wiki: <BookOpen />,
  repo: <GitBranch />,
  design: <PenTool className="text-destructive" />,
  search: <Search className="text-info" />,
  pay: <CreditCard className="text-info" />,
  cli: <Terminal />,
  report: <ChartColumn className="text-success" />,
};

const MODELS = {
  "Opus 5.5": <Claude.Color />,
  "Sonnet 5.5": <Claude.Color />,
  "GPT-6 Sol": <OpenAI />,
  "GPT-6 Mini": <OpenAI />,
  "Gemini 3.8 Pro": <Gemini.Color />,
};

type ToolKey = keyof typeof TOOLS;
type ModelKey = keyof typeof MODELS;

function job(
  name: string,
  model: ModelKey,
  task: string,
  status: FleetStatus,
  cost: number,
  minutes: number,
  icons: ToolKey[],
  tasks: string[],
  extra?: Partial<FleetAgent>,
): FleetAgent {
  const started = -minutes * 60000;
  const ended = status === "done" ? started + Math.min(minutes, 7) * 60000 : undefined;
  const steps: FleetStep[] = tasks.map((title, i) => {
    const state = i === tasks.length - 1 ? status : "done";
    return {
      title,
      status: state,
      tool: TOOLS[icons[i % icons.length]!],
      took: state === "done" ? 42000 + i * 34000 : undefined,
    };
  });
  return {
    id: name,
    name,
    model,
    avatar: MODELS[model],
    task,
    tools: icons.map((icon) => TOOLS[icon]),
    status,
    cost,
    started,
    ended,
    steps,
    ...extra,
  };
}

const LAUNCH_CHILDREN: FleetAgent[] = [
  job(
    "调研助手",
    "Sonnet 5.5",
    "对比五家竞品的订阅价格",
    "done",
    0.31,
    13,
    ["wiki", "search"],
    ["读取竞品名单", "收集订阅方案", "整理对比表"],
  ),
  job(
    "文案助手",
    "Sonnet 5.5",
    "撰写三个订阅方案的介绍",
    "waiting",
    0.18,
    12,
    ["wiki", "design"],
    ["起草方案名称和宣传语", "按设计稿调整文案长度", "确认三个方案的命名"],
    { ask: "是否采用“入门、进阶、团队”作为方案名称？批准后将同步到定价页。" },
  ),
  job(
    "开发助手",
    "GPT-6 Sol",
    "实现定价页并接入支付流程",
    "running",
    0.67,
    11,
    ["repo", "pay", "design"],
    ["读取页面设计稿", "生成价格卡片", "检查支付回调"],
    {
      children: [
        job(
          "测试助手",
          "GPT-6 Mini",
          "验证结账流程",
          "running",
          0.08,
          3,
          ["repo", "pay"],
          ["准备测试订单", "运行端到端测试"],
        ),
      ],
    },
  ),
];

const SUPPORT_CHILDREN: FleetAgent[] = [
  job(
    "工单分类",
    "GPT-6 Mini",
    "标记优先级并按主题分组",
    "done",
    0.16,
    24,
    ["chat", "report"],
    ["去除重复工单", "分配优先级"],
  ),
  job(
    "回复助手",
    "Sonnet 5.5",
    "起草退款问题答复",
    "running",
    0.21,
    16,
    ["chat", "pay"],
    ["查找交易记录", "起草工单答复"],
  ),
];

const RELEASE_CHILDREN: FleetAgent[] = [
  job(
    "更新日志",
    "Sonnet 5.5",
    "根据合并记录撰写发布说明",
    "done",
    0.09,
    37,
    ["repo", "wiki"],
    ["收集变更记录", "生成版本说明"],
  ),
  job("iOS 构建", "GPT-6 Mini", "签名并上传 iOS 安装包", "failed", 0.28, 32, ["repo", "cli"], [], {
    error: "签名证书已过期。钥匙串中已有新证书，可重试签名并上传安装包。",
    ended: -120000,
    steps: [
      { title: "归档发布版本", status: "done", took: 132000, tool: TOOLS.repo },
      { title: "使用分发证书签名", status: "failed", tool: TOOLS.cli },
      { title: "上传至应用商店", status: "queued", tool: TOOLS.repo },
    ],
  }),
  job(
    "发布通知",
    "Sonnet 5.5",
    "等待构建完成后通知团队",
    "queued",
    0,
    0,
    ["chat"],
    ["发送发布通知"],
    {
      started: undefined,
    },
  ),
];

export const INITIAL_FLEET: FleetAgent[] = [
  job(
    "上线负责人",
    "Opus 5.5",
    "周五前上线新版定价页",
    "running",
    0.42,
    14,
    ["chat", "wiki", "repo"],
    [],
    {
      children: LAUNCH_CHILDREN,
    },
  ),
  job(
    "客服负责人",
    "Sonnet 5.5",
    "处理队列中的 48 张工单",
    "running",
    0.12,
    26,
    ["chat", "wiki"],
    [],
    {
      children: SUPPORT_CHILDREN,
    },
  ),
  job(
    "发布负责人",
    "GPT-6 Sol",
    "将 2.4 版发布到应用商店",
    "running",
    0.2,
    38,
    ["repo", "chat"],
    [],
    {
      children: RELEASE_CHILDREN,
    },
  ),
];

export interface OrchestratorClusterResponse {
  cluster: string;
  squads: {
    uid: string;
    leadName: string;
    objective: string;
    phase: FleetStatus;
    spendCents: number;
    members: {
      uid: string;
      name: string;
      objective: string;
      phase: FleetStatus;
      spendCents: number;
      prompt?: string;
    }[];
  }[];
}

export const FLEET_API_RESPONSE: OrchestratorClusterResponse = {
  cluster: "eu-prod-orchestrator",
  squads: [
    {
      uid: "sq-release",
      leadName: "Release Coordinator",
      objective: "Ship billing v3 rollout",
      phase: "running",
      spendCents: 64,
      members: [
        {
          uid: "wk-diff",
          name: "Migration Auditor",
          objective: "Verify schema backward compatibility",
          phase: "done",
          spendCents: 28,
        },
        {
          uid: "wk-flag",
          name: "Feature Flag Bot",
          objective: "Enable 25% canary traffic",
          phase: "waiting",
          spendCents: 14,
          prompt: "Proceed with 25% canary rollout in EU?",
        },
      ],
    },
    {
      uid: "sq-qa",
      leadName: "QA Verifier",
      objective: "Run checkout regression suite",
      phase: "done",
      spendCents: 42,
      members: [
        {
          uid: "wk-e2e",
          name: "Playwright Runner",
          objective: "Execute 64 payment specs",
          phase: "done",
          spendCents: 31,
        },
      ],
    },
  ],
};

export function toAgentFleetData(source: OrchestratorClusterResponse): AgentFleetData {
  return source.squads.map((squad) => ({
    id: squad.uid,
    name: squad.leadName,
    task: squad.objective,
    status: squad.phase,
    cost: squad.spendCents / 100,
    children: squad.members.map((member) => ({
      id: member.uid,
      name: member.name,
      task: member.objective,
      status: member.phase,
      cost: member.spendCents / 100,
      ask: member.prompt,
    })),
  }));
}
