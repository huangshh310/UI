import type { AgentMonitorData, AgentRunStep } from "@matt-ui/motion";

export const RELEASE_AGENT_STEPS: readonly AgentRunStep[] = [
  {
    id: "collect-pr",
    label: "收集 v3.2 变更单",
    state: "done",
    kind: "search",
    since: 0,
    took: 4,
    tool: "changelog.collect",
    detail: "按里程碑标签汇总 18 份已合入变更单，并剔除内部测试提交。",
    output: "matched 18 changesets: feat=9, fix=6, perf=3\nskip: 4 internal-chore entries",
  },
  {
    id: "build-notes",
    label: "生成版本更新日志",
    state: "done",
    kind: "edit",
    since: 4,
    took: 6,
    tool: "release.notes",
    detail: "生成中英文双语发行说明，自动校对破坏性变更与升级指引链接。",
    output: "wrote CHANGELOG.md (+72 -8)\nverified 11 anchor links in 0.4s",
  },
  {
    id: "run-regression",
    label: "运行回归测试集",
    state: "done",
    kind: "run",
    since: 10,
    took: 9,
    tool: "test.runner",
    detail: "并行执行核心包单元测试、构建校验与端到端冒烟用例。",
    output: "unit: 184 passed (4.2s)\ne2e: 24 passed (4.8s)\ncoverage: 92.4%",
  },
  {
    id: "approve-publish",
    label: "等待审批：发布正式版 v3.2.0",
    state: "running",
    kind: "run",
    since: 19,
    took: 3,
    tool: "release.cli",
    detail: "向制品仓库写入正式版本包并切换 latest 标签，需人工确认后继续。",
    output: "dry-run ok: 6 packages ready\nawaiting confirmation: release publish v3.2.0 --latest",
  },
  {
    id: "push-image",
    label: "推送生产镜像",
    state: "queued",
    kind: "web",
    since: 22,
    took: 5,
    tool: "registry.push",
    detail: "构建多架构容器镜像并推送至生产集群镜像仓库。",
    output: "pushed release-api:v3.2.0 (linux/amd64, linux/arm64)",
  },
  {
    id: "verify-health",
    label: "核验线上健康检查",
    state: "queued",
    kind: "read",
    since: 27,
    took: 4,
    tool: "health.probe",
    detail: "轮询各区域网关探针与错误率指标，确认发布后首分钟稳定。",
    output: "regions healthy: 4/4 | p95=41ms | 5xx=0.00%",
  },
];

export const RELEASE_ASK = {
  title: "等待审批：发布正式版 v3.2.0",
  command: "release publish v3.2.0 --latest",
  detail: "将推送 6 个制品包并更新生产镜像标签。",
} as const;

const RELEASE_AGENT = {
  name: "发版智能体",
  role: "v3.2.0 发布管线",
  color: "var(--ui-palette-blue)",
} as const;

const sliceSteps = (runningIdx: number, runningTook: number): readonly AgentRunStep[] =>
  RELEASE_AGENT_STEPS.map((step, idx) => {
    if (idx < runningIdx) return { ...step, state: "done" };
    if (idx === runningIdx) return { ...step, state: "running", took: runningTook };
    return { ...step, state: "queued" };
  });

const STAGE_SNAPSHOTS: readonly AgentMonitorData[] = [
  { agent: RELEASE_AGENT, state: "running", elapsed: 6, cost: 0.009, steps: sliceSteps(1, 2) },
  { agent: RELEASE_AGENT, state: "running", elapsed: 14, cost: 0.018, steps: sliceSteps(2, 4) },
  {
    agent: RELEASE_AGENT,
    state: "waiting",
    elapsed: 22,
    cost: 0.024,
    ask: RELEASE_ASK,
    steps: RELEASE_AGENT_STEPS,
  },
  { agent: RELEASE_AGENT, state: "running", elapsed: 25, cost: 0.031, steps: sliceSteps(4, 3) },
  {
    agent: RELEASE_AGENT,
    state: "finished",
    elapsed: 31,
    cost: 0.038,
    outcome: { added: 142, removed: 28 },
    steps: RELEASE_AGENT_STEPS.map((step) => ({ ...step, state: "done" })),
  },
];

export const buildReleaseStageData = (stage: number): AgentMonitorData =>
  STAGE_SNAPSHOTS[Math.max(0, Math.min(STAGE_SNAPSHOTS.length - 1, stage))] ?? STAGE_SNAPSHOTS[0]!;

export const RELEASE_SAMPLE_DATA: AgentMonitorData = buildReleaseStageData(2);
