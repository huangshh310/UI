import type { AgentIslandData, IslandAgent, IslandStep } from "@matt-ui/motion";

export const LOGOUT_DEBUG_AGENT: IslandAgent = {
  id: "session-fixer",
  name: "会话排查助手",
  color: "var(--ui-palette-blue)",
};

export const LOGOUT_DEBUG_STEPS: readonly IslandStep[] = [
  { id: "step-1", kind: "think", label: "思考退出登录异常" },
  { id: "step-2", kind: "search", label: "检索“会话过期”", detail: "7 处命中" },
  { id: "step-3", kind: "read", label: "读取 session.ts", detail: "212 行" },
  { id: "step-4", kind: "read", label: "读取 middleware.ts", detail: "88 行" },
  { id: "step-5", kind: "edit", label: "编辑 session.ts", detail: "+12 −4" },
  { id: "step-6", kind: "run", label: "执行单元测试", detail: "48 通过" },
];

export const LOGOUT_DEBUG_SUMMARY = "已修复退出登录异常";

export const AGENT_ISLAND_WORKING_SAMPLE: AgentIslandData = {
  agent: LOGOUT_DEBUG_AGENT,
  steps: LOGOUT_DEBUG_STEPS.slice(0, 5),
  runStatus: "working",
  progress: 0.78,
  elapsed: 13,
};

export const AGENT_ISLAND_DONE_SAMPLE: AgentIslandData = {
  agent: LOGOUT_DEBUG_AGENT,
  steps: LOGOUT_DEBUG_STEPS,
  runStatus: "done",
  progress: 1,
  elapsed: 19,
  summary: LOGOUT_DEBUG_SUMMARY,
};
