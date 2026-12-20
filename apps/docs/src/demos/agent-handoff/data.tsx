/**
 * AgentHandoff 示例数据：一篇发布文章在三位代理之间的接力，以及后端原始结构与 adapter。
 */
import type { AgentHandoffAgent, AgentHandoffData, AgentHandoffGroup } from "@matt-ui/ui";
import { Claude, Gemini, OpenAI } from "@lobehub/icons";

const AGENTS: AgentHandoffAgent[] = [
  {
    id: "researcher",
    name: "Researcher",
    model: "Opus 5.5",
    icon: <Claude.Color size={16} />,
    cost: 1.29,
    duration: 12.4,
    status: "working",
    tone: "amber",
    description: "找来源、抽取事实并决定叙事角度。",
    task: "Changelog v2",
  },
  {
    id: "writer",
    name: "Writer",
    model: "GPT-5",
    icon: <OpenAI size={16} />,
    cost: 0.57,
    duration: 8.1,
    status: "working",
    tone: "violet",
    description: "把简报写成团队语气的初稿。",
    task: "发布文章草稿",
  },
  {
    id: "reviewer",
    name: "Reviewer",
    model: "Gemini Pro",
    icon: <Gemini.Color size={16} />,
    cost: 0.3,
    status: "idle",
    tone: "sky",
    description: "逐条核对结论与来源后再交付。",
  },
];

const HANDOFFS: AgentHandoffGroup[] = [
  {
    id: "researcher-writer",
    from: "researcher",
    to: "writer",
    items: [
      { id: "brief", label: "发布简报", kind: "file", detail: "含 6 条核心结论" },
      { id: "sources", label: "4 份内部文档", kind: "source" },
      { id: "angle", label: "以迁移成本为叙事主线", kind: "decision" },
      { id: "claims", label: "2 条未经核实的说法", kind: "fact", lost: true },
    ],
  },
  {
    id: "writer-reviewer",
    from: "writer",
    to: "reviewer",
    items: [
      { id: "draft", label: "初稿 v1", kind: "file", detail: "1,240 字" },
      { id: "voice", label: "保持简洁、不用感叹号", kind: "note" },
      { id: "numbers", label: "转化率数据待复核", kind: "fact", lost: true },
    ],
  },
];

export const HANDOFF_DATA: AgentHandoffData = { agents: AGENTS, handoffs: HANDOFFS };

/** 业务接口返回的原始结构：流水线阶段与阶段之间传递的产物 */
export interface PipelineResponse {
  stages: {
    key: string;
    worker: string;
    llm: string;
    spendCents: number;
    state: "queued" | "running" | "finished";
    role: string;
    job?: string;
  }[];
  transfers: {
    key: string;
    source: string;
    target: string;
    artifacts: { key: string; title: string; dropped?: boolean }[];
  }[];
}

export const PIPELINE_RESPONSE: PipelineResponse = {
  stages: [
    {
      key: "triage",
      worker: "Triage",
      llm: "Haiku 4",
      spendCents: 12,
      state: "finished",
      role: "Classifies the incoming bug report.",
      job: "Issue #4821",
    },
    {
      key: "fixer",
      worker: "Fixer",
      llm: "Opus 5.5",
      spendCents: 184,
      state: "running",
      role: "Writes the patch and unit tests.",
      job: "Null check in parser",
    },
    {
      key: "qa",
      worker: "QA",
      llm: "GPT-5",
      spendCents: 0,
      state: "queued",
      role: "Runs the regression suite before merge.",
    },
  ],
  transfers: [
    {
      key: "triage-fixer",
      source: "triage",
      target: "fixer",
      artifacts: [
        { key: "repro", title: "Repro steps" },
        { key: "logs", title: "Crash logs", dropped: true },
      ],
    },
    {
      key: "fixer-qa",
      source: "fixer",
      target: "qa",
      artifacts: [{ key: "patch", title: "patch-4821.diff" }],
    },
  ],
};

const STAGE_STATUS = { queued: "idle", running: "working", finished: "done" } as const;

export const toAgentHandoff = (res: PipelineResponse): AgentHandoffData => ({
  agents: res.stages.map((stage) => ({
    id: stage.key,
    name: stage.worker,
    model: stage.llm,
    cost: stage.spendCents / 100,
    status: STAGE_STATUS[stage.state],
    description: stage.role,
    task: stage.job,
  })),
  handoffs: res.transfers.map((transfer) => ({
    id: transfer.key,
    from: transfer.source,
    to: transfer.target,
    items: transfer.artifacts.map((artifact) => ({
      id: artifact.key,
      label: artifact.title,
      kind: "file",
      lost: artifact.dropped,
    })),
  })),
});
