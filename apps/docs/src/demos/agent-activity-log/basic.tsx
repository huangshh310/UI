"use client";

import {
  AgentActivityLog,
  type AgentActivityAgent,
  type AgentActivityAnswer,
  type AgentActivityEntry,
} from "@matt-ui/ui";
import {
  CodeXml,
  FileText,
  GitMerge,
  Package,
  Pause,
  Play,
  RotateCcw,
  SkipForward,
} from "lucide-react";
import { useEffect, useState, useSyncExternalStore } from "react";

const agents: AgentActivityAgent[] = [
  { id: "lead", name: "主代理" },
  { id: "ui", name: "前端代理", color: "var(--ui-chart-3)" },
  { id: "docs", name: "文档代理", color: "var(--ui-chart-4)" },
  { id: "me", name: "我", person: true },
];

const events: AgentActivityEntry[] = [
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
const start = 7;
const approval = events.length - 1;
const time = (index: number) => Date.UTC(2026, 11, 12, 9, 12 + index);
const formatTime = (at: Date) => at.toISOString().slice(11, 16);

const logEntries = (count: number, answer: AgentActivityAnswer | undefined): AgentActivityEntry[] =>
  events.slice(0, count).map((event, index) => {
    const running = count < approval && index === count - 1 && !event.status;
    return {
      ...event,
      at: time(index),
      status: running ? "running" : event.status,
      answer: event.kind === "ask" ? answer : undefined,
    };
  });

const control =
  "inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-lg px-2 text-xs font-medium text-muted-foreground outline-none hover:bg-muted hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring";

const reducedMotion = () => window.matchMedia("(prefers-reduced-motion: reduce)");
const subscribe = (update: () => void) => {
  const query = reducedMotion();
  query.addEventListener("change", update);
  return () => query.removeEventListener("change", update);
};

const usePlayback = () => {
  const reduced = useSyncExternalStore(
    subscribe,
    () => reducedMotion().matches,
    () => false,
  );
  const [position, setCount] = useState(start);
  const [paused, setPaused] = useState(false);
  const [answer, setAnswer] = useState<AgentActivityAnswer>();
  const count = reduced || answer ? Math.max(position, approval) : position;
  useEffect(() => {
    if (paused || count >= approval) return;
    const timer = window.setTimeout(() => setCount((value) => value + 1), 1600);
    return () => window.clearTimeout(timer);
  }, [count, paused]);
  return { count, paused, answer, reduced, setCount, setPaused, setAnswer };
};

const Playback = ({ replay }: { replay: () => void }) => {
  const { count, paused, answer, reduced, setCount, setPaused, setAnswer } = usePlayback();
  return (
    <div className="w-full min-w-0 max-w-[35rem]">
      <AgentActivityLog
        entries={logEntries(count, answer)}
        agents={agents}
        task="日期选择器 · 版本发布"
        formatTime={formatTime}
        onAnswer={(_, value) => {
          setAnswer(value);
          if (value === "approved") setCount(events.length);
        }}
      />
      <div className="mt-2 flex flex-wrap items-center gap-1">
        {count < approval && (
          <>
            <button type="button" className={control} onClick={() => setPaused(!paused)}>
              {paused ? (
                <Play aria-hidden="true" className="size-3.5" />
              ) : (
                <Pause aria-hidden="true" className="size-3.5" />
              )}
              {paused ? "继续" : "暂停"}
            </button>
            <button type="button" className={control} onClick={() => setCount(approval)}>
              <SkipForward aria-hidden="true" className="size-3.5" />
              跳到审批
            </button>
          </>
        )}
        {(!reduced || answer) && (
          <button type="button" className={`${control} ml-auto`} onClick={replay}>
            <RotateCcw aria-hidden="true" className="size-3.5" />
            重播
          </button>
        )}
      </div>
    </div>
  );
};

export const AgentActivityLogBasic = () => {
  const [run, setRun] = useState(0);
  return <Playback key={run} replay={() => setRun((value) => value + 1)} />;
};
