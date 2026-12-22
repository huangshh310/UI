import type {
  AgentActivityAgent,
  AgentActivityAnswer,
  AgentActivityEntry,
  AgentActivityLogData,
} from "@matt-ui/ui";
import { CodeXml, FileText, GitMerge, Package } from "lucide-react";

export const ACTIVITY_AGENTS: AgentActivityAgent[] = [
  { id: "lead", name: "主代理", color: "var(--ui-palette-blue)" },
  { id: "ui", name: "前端代理", color: "var(--ui-palette-teal)" },
  { id: "docs", name: "文档代理", color: "var(--ui-palette-purple)" },
  { id: "me", name: "我", person: true },
];

export const ACTIVITY_EVENTS: AgentActivityEntry[] = [
  {
    id: "brief",
    kind: "message",
    agent: "me",
    action: "发起任务",
    group: "准备",
    quote: "为日期选择器补上键盘导航，更新用法示例后再发布。",
  },
  {
    id: "spec",
    kind: "read",
    agent: "lead",
    action: "查阅",
    group: "准备",
    chip: {
      label: "日期选择器规范",
      icon: <FileText />,
      href: "https://www.w3.org/WAI/ARIA/apg/patterns/dialog-modal/examples/datepicker-dialog/",
    },
  },
  { id: "assign", kind: "tool", agent: "lead", action: "分配了前端和文档任务", group: "准备" },
  {
    id: "inspect",
    kind: "read",
    agent: "ui",
    thread: "ui",
    action: "检查焦点管理",
    group: "开发",
    chip: { label: "calendar.tsx", icon: <CodeXml /> },
  },
  {
    id: "example",
    kind: "edit",
    agent: "docs",
    thread: "docs",
    action: "补充键盘操作示例",
    group: "开发",
    chip: { label: "usage.mdx" },
  },
  { id: "cases", kind: "edit", agent: "lead", action: "新增 6 个键盘测试", group: "开发" },
  {
    id: "fix",
    kind: "edit",
    agent: "ui",
    thread: "ui",
    action: "更新",
    group: "开发",
    chip: { label: "date-picker.tsx", icon: <CodeXml /> },
    after: <span className="font-mono text-xs">+42 −8</span>,
  },
  {
    id: "note",
    kind: "message",
    agent: "docs",
    thread: "docs",
    action: "留下备注",
    group: "开发",
    quote: "已补充跨月选择示例。按 Escape 关闭日历后，焦点应回到日期输入框。",
  },
  {
    id: "merge",
    kind: "tool",
    agent: "lead",
    action: "合并两项更改至",
    group: "开发",
    merges: ["ui", "docs"],
    chip: { label: "release/2.4", icon: <GitMerge /> },
  },
  {
    id: "test",
    kind: "test",
    agent: "lead",
    action: "运行键盘测试",
    status: "failed",
    group: "验证",
    badge: "1 项失败",
  },
  {
    id: "patch",
    kind: "edit",
    agent: "lead",
    action: "修复关闭后的焦点位置",
    group: "验证",
    chip: { label: "focus.ts" },
    after: "+4 −1",
  },
  {
    id: "retry",
    kind: "test",
    agent: "lead",
    action: "重新运行测试",
    group: "验证",
    badge: "6 项通过",
  },
  {
    id: "ask",
    kind: "ask",
    agent: "lead",
    action: "请求发布",
    group: "发布",
    chip: { label: "v2.4.0", icon: <Package /> },
    quote: "键盘测试全部通过，文档也已更新。现在发布到生产环境吗？",
  },
  { id: "done", kind: "done", action: "已发布到生产环境", group: "发布", badge: "发布成功" },
];

export const ACTIVITY_TIME = (index: number) => Date.UTC(2026, 11, 12, 9, 12 + index);

export const buildLogEntries = (
  count: number,
  answer: AgentActivityAnswer | undefined,
): AgentActivityEntry[] => {
  const approvalIndex = ACTIVITY_EVENTS.length - 1;
  return ACTIVITY_EVENTS.slice(0, count).map((event, index) => {
    const running = count < approvalIndex && index === count - 1 && !event.status;
    return {
      ...event,
      at: ACTIVITY_TIME(index),
      status: running ? "running" : event.status,
      answer: event.kind === "ask" ? answer : undefined,
    };
  });
};

export const STATIC_ACTIVITY_DATA: AgentActivityLogData = {
  agents: ACTIVITY_AGENTS,
  entries: buildLogEntries(6, undefined),
};

export interface PipelineAuditPayload {
  actors: { actor_id: string; display_name: string; is_human?: boolean }[];
  records: {
    seq: string;
    event_type: "read" | "edit" | "tool" | "test" | "ask" | "done";
    actor_id: string;
    summary: string;
    stage: string;
    branch?: string;
    joined?: string[];
    timestamp: string;
    result_badge?: string;
  }[];
}

export const PIPELINE_AUDIT_PAYLOAD: PipelineAuditPayload = {
  actors: [
    { actor_id: "planner", display_name: "Release Lead" },
    { actor_id: "verifier", display_name: "QA Runner" },
    { actor_id: "owner", display_name: "Maintainer", is_human: true },
  ],
  records: [
    {
      seq: "r1",
      event_type: "tool",
      actor_id: "planner",
      summary: "Dispatched release verification checks",
      stage: "Prepare",
      timestamp: "2026-12-12T14:02:00Z",
    },
    {
      seq: "r2",
      event_type: "test",
      actor_id: "verifier",
      summary: "Completed contract & a11y suite",
      stage: "Verify",
      branch: "qa",
      timestamp: "2026-12-12T14:05:00Z",
      result_badge: "42 passed",
    },
    {
      seq: "r3",
      event_type: "ask",
      actor_id: "planner",
      summary: "Promote artifact to production?",
      stage: "Publish",
      joined: ["qa"],
      timestamp: "2026-12-12T14:06:00Z",
    },
  ],
};

export const toActivityLogData = (payload: PipelineAuditPayload): AgentActivityLogData => ({
  agents: payload.actors.map((actor) => ({
    id: actor.actor_id,
    name: actor.display_name,
    person: actor.is_human,
  })),
  entries: payload.records.map((record) => ({
    id: record.seq,
    kind: record.event_type,
    agent: record.actor_id,
    action: record.summary,
    group: record.stage,
    thread: record.branch,
    merges: record.joined,
    at: new Date(record.timestamp),
    badge: record.result_badge,
  })),
});
