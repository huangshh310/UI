/**
 * RunningNow 示例数据。正式组件不内置任何任务数据，这里的数据只服务于展示站示例。
 */
import type { RunningTask } from "@matt-ui/motion";

export const LIVE_STEPS: Record<string, readonly string[]> = {
  ingest: ["解析原始文档", "写入向量分块", "构建 HNSW 索引", "校验检索召回"],
  report: ["拉取指标明细", "聚合周度对比", "生成 4 组关键指标图表", "核验口径一致性", "归档发布"],
  leads: [
    "清洗联系人格式",
    "匹配行业标签",
    "补充营收区间",
    "校验去重",
    "校验 420 条客户主数据字段",
    "同步 CRM",
  ],
};

export const RUNNING_TASKS: RunningTask[] = [
  {
    id: "ingest",
    title: "数据导入管道",
    step: "写入向量分块",
    done: 1,
    total: 4,
    state: "running",
  },
  {
    id: "refund",
    title: "退款复核",
    step: "确认向客户退还 ¥1,680 的审批请求",
    done: 2,
    total: 3,
    state: "needs-you",
  },
  {
    id: "report",
    title: "周报汇总",
    step: "生成 4 组关键指标图表",
    done: 3,
    total: 5,
    state: "running",
  },
  {
    id: "deps",
    title: "依赖版本升级",
    step: "运行 212 项回归测试",
    done: 1,
    total: 4,
    state: "paused",
  },
  {
    id: "leads",
    title: "线索资料补全",
    step: "校验 420 条客户主数据字段",
    done: 5,
    total: 6,
    state: "running",
  },
];

export const CLASSIC_TASKS: RunningTask[] = [
  { id: "c1", title: "数据导入管道", step: "已完成", done: 4, total: 4, state: "done" },
  {
    id: "c2",
    title: "退款复核",
    step: "确认向客户退还 ¥1,680 的审批请求",
    done: 2,
    total: 3,
    state: "needs-you",
  },
  { id: "c3", title: "周报汇总", step: "已完成", done: 5, total: 5, state: "done" },
  {
    id: "c4",
    title: "依赖版本升级",
    step: "运行 212 项回归测试",
    done: 1,
    total: 4,
    state: "paused",
  },
  {
    id: "c5",
    title: "线索资料补全",
    step: "确认同步覆盖的 CRM 字段映射",
    done: 3,
    total: 6,
    state: "needs-you",
  },
];

/** 模拟业务后端返回的原始结构：字段命名与组件数据模型不同，由 adapter 负责转换 */
export interface AgentJobRecord {
  job_id: string;
  job_name: string;
  current_step: string;
  steps_done: number;
  steps_total: number;
  phase: "executing" | "awaiting_approval" | "suspended" | "finished";
}

export const AGENT_JOBS_RESPONSE: AgentJobRecord[] = [
  {
    job_id: "job_8821",
    job_name: "Nightly index rebuild",
    current_step: "Merging shard 3 of 5",
    steps_done: 3,
    steps_total: 5,
    phase: "executing",
  },
  {
    job_id: "job_8822",
    job_name: "Vendor invoice approval",
    current_step: "Approve $4,200 payout",
    steps_done: 2,
    steps_total: 3,
    phase: "awaiting_approval",
  },
  {
    job_id: "job_8823",
    job_name: "Dependency audit",
    current_step: "Scanning lockfile",
    steps_done: 1,
    steps_total: 4,
    phase: "suspended",
  },
];

const PHASE_TO_STATE: Record<AgentJobRecord["phase"], RunningTask["state"]> = {
  executing: "running",
  awaiting_approval: "needs-you",
  suspended: "paused",
  finished: "done",
};

export const toRunningTasks = (records: AgentJobRecord[]): RunningTask[] =>
  records.map((record) => ({
    id: record.job_id,
    title: record.job_name,
    step: record.current_step,
    done: record.steps_done,
    total: record.steps_total,
    state: PHASE_TO_STATE[record.phase],
  }));
