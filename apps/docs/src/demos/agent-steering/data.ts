import type { AgentSteeringData, SteerNote, SteerStep } from "@matt-ui/motion";

export const MIGRATION_PLAN: SteerStep[] = [
  { id: "schema", title: "读取表结构和 14 条迁移记录", status: "done", duration: 1400 },
  { id: "plan", title: "规划账户表和个人资料表的拆分", status: "active" },
  { id: "write", title: "编写迁移脚本 0042_split_users" },
  { id: "dry", title: "在预发布环境试运行" },
  { id: "review", title: "提交合并请求，等待审查" },
];

export const SYNTAX_NOTE: SteerNote = {
  id: "syntax",
  text: "使用 PostgreSQL 16 语法，生产环境还没升级",
};

export const VIEW_NOTE: SteerNote = {
  id: "view",
  text: "保留旧的 users 视图一周",
};

export const STEER_TIMELINE_MS = [2600, 4600, 7200, 8200, 13500, 16100, 17900];

export const MANUAL_INITIAL_QUEUE: SteerNote[] = [{ id: "summary", text: "在摘要中列出数据来源" }];

export const STATES_SAMPLE_DATA: AgentSteeringData = {
  agent: "Opus 5.5",
  runState: "running",
  steps: [
    { id: "s1", title: "扫描迁移历史", status: "done", duration: 1200 },
    { id: "s2", title: "生成拆分脚本", status: "active" },
    { id: "s3", title: "预发布试运行", status: "pending" },
  ],
  queue: [{ id: "q1", text: "保留旧表视图兼容性" }],
};

export interface PipelineRunPayload {
  workerName: string;
  phase: "running" | "paused" | "done";
  stages: {
    key: string;
    label: string;
    state: "done" | "active" | "pending";
    elapsedMs?: number;
  }[];
  pendingDirectives: { uid: string; content: string }[];
}

export const PIPELINE_API_PAYLOAD: PipelineRunPayload = {
  workerName: "Release-Bot",
  phase: "running",
  stages: [
    { key: "lint", label: "Run static checks", state: "done", elapsedMs: 3200 },
    { key: "build", label: "Build production bundle", state: "active" },
    { key: "canary", label: "Deploy canary traffic", state: "pending" },
  ],
  pendingDirectives: [{ uid: "d1", content: "Hold rollout if error rate exceeds 0.2%" }],
};

export function toAgentSteeringData(source: PipelineRunPayload): AgentSteeringData {
  return {
    agent: source.workerName,
    runState: source.phase,
    steps: source.stages.map((stage) => ({
      id: stage.key,
      title: stage.label,
      status: stage.state,
      duration: stage.elapsedMs,
    })),
    queue: source.pendingDirectives.map((item) => ({
      id: item.uid,
      text: item.content,
    })),
  };
}
