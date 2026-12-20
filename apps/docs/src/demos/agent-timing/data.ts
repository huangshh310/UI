import type { AgentTimingData } from "@matt-ui/ui";

export const REPLAY_DURATION = 46;

export const CART_FIX_TIMING_DATA: AgentTimingData = {
  participants: [
    { id: "you", name: "你", kind: "person" },
    { id: "lead", name: "协调员" },
    { id: "code", name: "开发" },
    { id: "test", name: "测试" },
    { id: "review", name: "审查" },
    { id: "docs", name: "文档" },
  ],
  segments: [
    { who: "lead", state: "thinking", start: 0.6, end: 4, label: "规划修复" },
    { who: "lead", state: "tool", start: 4, end: 8, label: "search_code" },
    { who: "lead", state: "thinking", start: 9, end: 10.5, label: "拆分任务" },
    { who: "code", state: "thinking", start: 9, end: 11.5, label: "阅读购物车逻辑" },
    { who: "code", state: "tool", start: 11.5, end: 15, label: "read_file" },
    { who: "code", state: "thinking", start: 15, end: 17, label: "定位舍入误差" },
    { who: "code", state: "tool", start: 17, end: 22.5, label: "edit_file" },
    { who: "test", state: "tool", start: 23.5, end: 29, label: "run_tests" },
    { who: "review", state: "thinking", start: 25, end: 26.5, label: "阅读变更" },
    { who: "review", state: "tool", start: 26.5, end: 29.5, label: "review_diff" },
    { who: "test", state: "thinking", start: 29, end: 30, label: "核对结果" },
    { who: "review", state: "thinking", start: 29.5, end: 31.2, label: "整理审查意见" },
    { who: "lead", state: "thinking", start: 30.5, end: 33, label: "核对修改" },
    { who: "lead", state: "waiting", start: 33.5, end: 39.5, label: "批准修复？" },
    { who: "lead", state: "tool", start: 40, end: 45, label: "open_pull_request" },
    { who: "docs", state: "thinking", start: 40.5, end: 41.5, label: "阅读变更" },
    { who: "docs", state: "tool", start: 41.5, end: 45, label: "update_changelog" },
  ],
  handoffs: [
    { from: "you", to: "lead", at: 0.2, label: "修复购物车总价错误" },
    { from: "lead", to: "code", at: 8.6, label: "修复 cart.ts 的舍入逻辑" },
    { from: "code", to: "test", at: 23, label: "运行购物车测试" },
    { from: "code", to: "review", at: 24.6, label: "审查舍入逻辑" },
    { from: "test", to: "lead", at: 30.2, label: "48 项测试全部通过" },
    { from: "review", to: "lead", at: 31.5, label: "审查通过，附一项建议" },
    { from: "lead", to: "you", at: 33.2, label: "是否批准修复？" },
    { from: "you", to: "lead", at: 39.6, label: "已批准" },
    { from: "lead", to: "docs", at: 40.2, label: "补充更新日志" },
  ],
};

export const NIGHTLY_INDEX_DATA: AgentTimingData = {
  participants: [
    { id: "plan", name: "调度" },
    { id: "index", name: "索引服务" },
    { id: "check", name: "质量检查" },
  ],
  segments: [
    { who: "plan", state: "thinking", start: 10, end: 420, label: "分配分片" },
    { who: "index", state: "tool", start: 450, end: 3450, label: "build_index" },
    { who: "check", state: "tool", start: 1500, end: 2450, label: "sample_check" },
    { who: "check", state: "tool", start: 3500, end: 4040, label: "verify_index" },
    { who: "plan", state: "thinking", start: 4070, end: 4600, label: "归档报告" },
  ],
  handoffs: [
    { from: "plan", to: "index", at: 435, label: "启动索引任务" },
    { from: "index", to: "check", at: 1480, label: "抽查第一批数据" },
    { from: "index", to: "check", at: 3480, label: "核对分片总数" },
    { from: "check", to: "plan", at: 4050, label: "校验通过" },
  ],
};

/** 模拟后端执行轨迹接口的原始响应 */
export interface ExecutionTraceResponse {
  runId: string;
  actors: { actorId: string; displayName: string; isHuman?: boolean }[];
  spans: {
    spanId: string;
    actorId: string;
    phase: "thinking" | "tool" | "waiting";
    startMs: number;
    endMs?: number;
    title: string;
  }[];
  transfers: { id: string; source: string; target: string; atMs: number; note: string }[];
}

export const EXECUTION_TRACE_RESPONSE: ExecutionTraceResponse = {
  runId: "run_9821",
  actors: [
    { actorId: "usr", displayName: "Operator", isHuman: true },
    { actorId: "planner", displayName: "Planner" },
    { actorId: "runner", displayName: "Runner" },
  ],
  spans: [
    {
      spanId: "s1",
      actorId: "planner",
      phase: "thinking",
      startMs: 400,
      endMs: 4200,
      title: "Parse request",
    },
    {
      spanId: "s2",
      actorId: "runner",
      phase: "tool",
      startMs: 4800,
      endMs: 11500,
      title: "run_migrations",
    },
    {
      spanId: "s3",
      actorId: "planner",
      phase: "waiting",
      startMs: 12000,
      endMs: 16500,
      title: "Confirm rollout",
    },
    {
      spanId: "s4",
      actorId: "runner",
      phase: "tool",
      startMs: 17000,
      endMs: 22000,
      title: "deploy_prod",
    },
  ],
  transfers: [
    { id: "t1", source: "usr", target: "planner", atMs: 200, note: "Trigger release" },
    { id: "t2", source: "planner", target: "runner", atMs: 4500, note: "Execute DB migration" },
    { id: "t3", source: "planner", target: "usr", atMs: 11800, note: "Need approval" },
  ],
};

export const toAgentTimingData = (res: ExecutionTraceResponse): AgentTimingData => ({
  participants: res.actors.map((actor) => ({
    id: actor.actorId,
    name: actor.displayName,
    kind: actor.isHuman ? "person" : "agent",
  })),
  segments: res.spans.map((span) => ({
    id: span.spanId,
    who: span.actorId,
    state: span.phase,
    start: span.startMs / 1000,
    end: span.endMs !== undefined ? span.endMs / 1000 : undefined,
    label: span.title,
  })),
  handoffs: res.transfers.map((item) => ({
    id: item.id,
    from: item.source,
    to: item.target,
    at: item.atMs / 1000,
    label: item.note,
  })),
});
