/**
 * AgentHandoff 的状态、条目类型与连接线样式。
 */
import type {
  AgentHandoffItemKind,
  AgentHandoffStatus,
  AgentHandoffTone,
} from "./agent-handoff.types.js";

export const AGENT_HANDOFF_STATUS_META: Record<
  AgentHandoffStatus,
  { label: string; chip: string; dot: string }
> = {
  idle: {
    label: "空闲",
    chip: "bg-muted text-muted-foreground",
    dot: "bg-muted-foreground",
  },
  working: {
    label: "工作中",
    chip: "bg-sky-500/12 text-sky-800 dark:bg-sky-500/15 dark:text-sky-200",
    dot: "bg-sky-500 animate-pulse motion-reduce:animate-none",
  },
  done: {
    label: "已完成",
    chip: "bg-emerald-500/12 text-emerald-800 dark:bg-emerald-500/15 dark:text-emerald-200",
    dot: "bg-emerald-500",
  },
};

/** 代理图标底色的语义映射（tailwind 50/100 pastel 系） */
export const AGENT_HANDOFF_TONE_META: Record<AgentHandoffTone, string> = {
  amber: "bg-amber-100 text-amber-800 dark:bg-amber-500/15 dark:text-amber-200",
  sky: "bg-sky-100 text-sky-800 dark:bg-sky-500/15 dark:text-sky-200",
  violet: "bg-violet-100 text-violet-800 dark:bg-violet-500/15 dark:text-violet-200",
  emerald: "bg-emerald-100 text-emerald-800 dark:bg-emerald-500/15 dark:text-emerald-200",
  rose: "bg-rose-100 text-rose-800 dark:bg-rose-500/15 dark:text-rose-200",
};

export const AGENT_HANDOFF_KIND_META: Record<
  AgentHandoffItemKind,
  { label: string; chip: string }
> = {
  file: { label: "文件", chip: "bg-sky-500/10 text-sky-800 dark:bg-sky-500/14 dark:text-sky-200" },
  source: {
    label: "来源",
    chip: "bg-violet-500/10 text-violet-800 dark:bg-violet-500/14 dark:text-violet-200",
  },
  fact: {
    label: "事实",
    chip: "bg-emerald-500/10 text-emerald-800 dark:bg-emerald-500/14 dark:text-emerald-200",
  },
  decision: {
    label: "决策",
    chip: "bg-amber-500/12 text-amber-800 dark:bg-amber-500/15 dark:text-amber-200",
  },
  note: { label: "笔记", chip: "bg-muted text-muted-foreground" },
};

export const AGENT_HANDOFF_CONNECTOR = "bg-sky-400/55 dark:bg-sky-400/45";

export const AGENT_HANDOFF_FOCUS_RING =
  "outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background";
