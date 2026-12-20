/**
 * ScheduledRuns 示例数据。正式组件不内置任务与日历数据，这里的数据只服务于展示站示例。
 */
import type { ScheduledDay, ScheduledTask } from "@matt-ui/motion";

export const SCHEDULE_DAYS: readonly ScheduledDay[] = [
  { name: "周二", date: "27" },
  { name: "周三", date: "28" },
  { name: "周四", date: "29" },
];

export const SCHEDULE_SESSIONS = ["07:00", "12:00", "17:00"] as const;

export const SCHEDULED_TASKS: readonly ScheduledTask[] = [
  {
    id: "t1",
    title: "依赖漏洞扫描",
    usage: 38,
    agent: "安全审计",
    detail: "扫描全仓锁定文件",
    at: { day: 0, session: 0 },
  },
  {
    id: "t2",
    title: "日志归档压缩",
    usage: 42,
    agent: "数据管家",
    detail: "冷热分层转储",
    at: { day: 0, session: 0 },
  },
  {
    id: "t3",
    title: "全量回归测试",
    usage: 68,
    agent: "质量验证",
    detail: "Playwright E2E 巡检",
    at: { day: 0, session: 1 },
  },
  {
    id: "t4",
    title: "接口契约校验",
    usage: 45,
    agent: "质量验证",
    detail: "OpenAPI 变更比对",
    at: { day: 0, session: 2 },
  },
  {
    id: "t5",
    title: "知识库增量切片",
    usage: 62,
    agent: "数据管家",
    detail: "更新向量索引",
    at: { day: 1, session: 0 },
  },
  {
    id: "t6",
    title: "发布说明草拟",
    usage: 48,
    agent: "文档助手",
    detail: "汇总 PR 变更摘要",
    at: { day: 1, session: 1 },
  },
  { id: "t7", title: "账单对账任务", usage: 54, agent: "安全审计", detail: "核验渠道结算单" },
  { id: "t8", title: "索引冷备演练", usage: 76, agent: "数据管家", detail: "跨区恢复耗时测算" },
  { id: "t9", title: "多语种文档同步", usage: 44, agent: "文档助手", detail: "术语一致性校对" },
];

export const CLASSIC_SCHEDULED_TASKS: readonly ScheduledTask[] = [
  { id: "c1", title: "账单对账任务", usage: 48, agent: "财务核验", at: { day: 0, session: 1 } },
  { id: "c2", title: "知识库增量切片", usage: 64, agent: "检索索引" },
  { id: "c3", title: "性能基线回放", usage: 40, agent: "压测代理" },
];

/** 模拟业务后端返回的原始结构：字段命名与组件数据模型不同，由 adapter 负责转换 */
export interface BatchJobRecord {
  job_id: string;
  job_name: string;
  quota_percent: number;
  owner_agent: string;
  pinned_slot?: [day: number, session: number];
}

export const BATCH_JOBS_RESPONSE: BatchJobRecord[] = [
  {
    job_id: "b1",
    job_name: "Nightly ETL",
    quota_percent: 55,
    owner_agent: "Data",
    pinned_slot: [0, 0],
  },
  { job_id: "b2", job_name: "Model eval sweep", quota_percent: 120, owner_agent: "Research" },
  { job_id: "b3", job_name: "Docs sync", quota_percent: 30, owner_agent: "Docs" },
];

export const toScheduledTasks = (records: BatchJobRecord[]): ScheduledTask[] =>
  records.map((record) => ({
    id: record.job_id,
    title: record.job_name,
    usage: record.quota_percent,
    agent: record.owner_agent,
    at: record.pinned_slot
      ? { day: record.pinned_slot[0], session: record.pinned_slot[1] }
      : undefined,
  }));
