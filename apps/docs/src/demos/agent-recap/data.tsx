/**
 * AgentRecap 示例数据：夜间离线期间的智能体事件，以及后端原始结构与 adapter。
 */
import { Claude, Gemini, OpenAI } from "@lobehub/icons";
import type { AgentRecapItem } from "@matt-ui/ui";

export const RECAP_EVENTS: AgentRecapItem[] = [
  {
    id: "refund",
    kind: "needs",
    at: "2026-12-13T02:14",
    logo: <Gemini.Color size={13} />,
    title: "向远山科技退款 ¥240",
    detail: "超出 ¥200 自动审批上限",
    action: "批准",
    doneLabel: "已批准",
  },
  {
    id: "checkout",
    kind: "needs",
    at: "2026-12-13T04:37",
    logo: <OpenAI size={13} />,
    title: "合并结账页修复",
    detail: "212 项测试通过 · 待确认",
    action: "合并",
    doneLabel: "已合并",
  },
  {
    id: "sync",
    kind: "failed",
    at: "2026-12-13T03:02",
    logo: <Claude.Color size={13} />,
    title: "同步联系人到 CRM",
    detail: "令牌过期 · 1,284 / 3,900",
  },
  {
    id: "tickets",
    kind: "done",
    at: "2026-12-12T19:05",
    logo: <Gemini.Color size={13} />,
    title: "回复客户工单",
    detail: "首次响应用时 2 分钟",
    count: 38,
  },
  {
    id: "requests",
    kind: "done",
    at: "2026-12-12T20:10",
    logo: <OpenAI size={13} />,
    title: "关闭过期的合并请求",
    count: 6,
  },
  {
    id: "triage",
    kind: "done",
    at: "2026-12-12T22:30",
    logo: <Claude.Color size={13} />,
    title: "分类新问题",
    detail: "4 项标记为紧急",
    count: 17,
  },
];

export const RECAP_SINCE = "2026-12-12T18:40";
export const RECAP_UNTIL = "2026-12-13T08:10";

/** 业务接口返回的原始结构：自动化运行日志 */
export interface AutomationRun {
  run_id: string;
  finished_at: string;
  result: "approval_required" | "error" | "success";
  name: string;
  note?: string;
  affected?: number;
}

export const AUTOMATION_RUNS: AutomationRun[] = [
  {
    run_id: "r-1",
    finished_at: "2026-12-12T19:20",
    result: "success",
    name: "Archive closed tickets",
    affected: 52,
  },
  {
    run_id: "r-2",
    finished_at: "2026-12-12T23:45",
    result: "error",
    name: "Export invoices to S3",
    note: "Access denied",
  },
  {
    run_id: "r-3",
    finished_at: "2026-12-13T05:10",
    result: "approval_required",
    name: "Send renewal reminders",
    note: "312 recipients",
  },
];

const RUN_KIND = { approval_required: "needs", error: "failed", success: "done" } as const;

export const toRecapItems = (runs: AutomationRun[]): AgentRecapItem[] =>
  runs.map((run) => ({
    id: run.run_id,
    at: run.finished_at,
    kind: RUN_KIND[run.result],
    title: run.name,
    detail: run.note,
    count: run.affected,
    action: run.result === "approval_required" ? "Send" : undefined,
    doneLabel: run.result === "approval_required" ? "Sent" : undefined,
  }));
