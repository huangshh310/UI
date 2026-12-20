import type { AiSubagentItem } from "@matt-ui/ui";

export const RUNNING_SUBAGENTS: AiSubagentItem[] = [
  {
    id: "sub-1",
    role: "Explore",
    task: "追踪会话创建链路",
    activity: '正在检索 "createSession"',
    status: "running",
    model: "Haiku 4.5",
    toolUses: 3,
    duration: "1.2s",
    steps: [
      {
        id: "s1",
        label: "读取 src/auth/session.ts",
        detail: "定位 Cookie 写入与 TTL 过期时间配置",
        status: "done",
      },
      {
        id: "s2",
        label: '搜索引用 "createSession"',
        detail: "已匹配 4 处登录与刷新调用入口",
        status: "running",
      },
    ],
  },
  {
    id: "sub-2",
    role: "Explore",
    task: "映射令牌刷新流程",
    activity: '正在检索 "/auth/refresh"',
    status: "running",
    model: "Haiku 4.5",
    toolUses: 2,
    duration: "0.9s",
    steps: [
      {
        id: "s3",
        label: "扫描 middleware/refresh.ts",
        detail: "检查并发刷新互斥锁与 401 重试竞态",
        status: "running",
      },
    ],
  },
  {
    id: "sub-3",
    role: "General",
    task: "排查近期鉴权变更",
    activity: "等待前序检索汇总",
    status: "queued",
    model: "Sonnet 4.5",
    steps: [
      {
        id: "s4",
        label: "等待前序探索结果汇总",
        detail: "将比对最近 10 次 auth 目录提交记录",
        status: "running",
      },
    ],
  },
];

export const COMPLETED_SUBAGENTS: AiSubagentItem[] = [
  {
    id: "sub-1",
    role: "Explore",
    task: "追踪会话创建链路",
    activity: "已确认 Cookie 写入与 TTL 策略",
    status: "completed",
    model: "Haiku 4.5",
    toolUses: 4,
    duration: "1.8s",
    summary: "会话默认有效期 7 天，但刷新接口未同步续期 SameSite Cookie。",
  },
  {
    id: "sub-2",
    role: "Explore",
    task: "映射令牌刷新流程",
    activity: "定位到并发 401 竞态刷新",
    status: "completed",
    model: "Haiku 4.5",
    toolUses: 3,
    duration: "1.4s",
    summary: "多请求同时触发 /auth/refresh 时旧 Token 立即失效导致随机登出。",
  },
  {
    id: "sub-3",
    role: "General",
    task: "排查近期鉴权变更",
    activity: "已核对最近 10 次提交记录",
    status: "completed",
    model: "Sonnet 4.5",
    toolUses: 2,
    duration: "2.1s",
    summary: "确认问题由周二开启的 refresh token rotation 策略引入。",
  },
];

export interface OrchestratorWorkerDto {
  workerId: string;
  agentType: string;
  objective: string;
  currentAction: string;
  phase: AiSubagentItem["status"];
  modelId: string;
  invocations: number;
  elapsedText?: string;
}

export const RAW_ORCHESTRATOR_WORKERS: OrchestratorWorkerDto[] = [
  {
    workerId: "wk-101",
    agentType: "Audit",
    objective: "Verify CORS and CSP headers",
    currentAction: "Inspecting edge gateway rules",
    phase: "running",
    modelId: "Sonnet 4.5",
    invocations: 5,
    elapsedText: "1.9s",
  },
  {
    workerId: "wk-102",
    agentType: "Perf",
    objective: "Benchmark cold start latency",
    currentAction: "Collected 120 sample traces",
    phase: "completed",
    modelId: "Haiku 4.5",
    invocations: 7,
    elapsedText: "2.6s",
  },
];

export const adaptOrchestratorWorkers = (
  workers: readonly OrchestratorWorkerDto[],
): AiSubagentItem[] =>
  workers.map((worker) => ({
    id: worker.workerId,
    role: worker.agentType,
    task: worker.objective,
    activity: worker.currentAction,
    status: worker.phase,
    model: worker.modelId,
    toolUses: worker.invocations,
    duration: worker.elapsedText,
  }));
