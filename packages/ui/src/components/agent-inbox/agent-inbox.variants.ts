/**
 * AgentInbox 的分栏、状态与卡片样式。
 * 状态色：需要你 = 紫罗兰，运行中 = 天蓝，已完成 = 翠绿。
 */
import { cva } from "class-variance-authority";
import type { AgentInboxStatus } from "./agent-inbox.types.js";

export const agentInboxVariants = cva(
  "@container flex w-full flex-col gap-4 rounded-2xl border border-solid border-border/70 bg-secondary/40 p-4 font-sans text-foreground dark:border-white/8 dark:bg-white/[0.03]",
);

export interface AgentInboxStatusMeta {
  /** 列名（中文） */
  label: string;
  /** 状态圆点 */
  dot: string;
  /** 状态徽章 */
  chip: string;
  /** 像素星号颜色 */
  sparkle: string;
}

export const AGENT_INBOX_STATUS_META: Record<AgentInboxStatus, AgentInboxStatusMeta> = {
  "needs-you": {
    label: "需要你",
    dot: "bg-violet-500",
    chip: "bg-violet-500/12 text-violet-800 dark:bg-violet-500/15 dark:text-violet-200",
    sparkle: "text-violet-500",
  },
  running: {
    label: "运行中",
    dot: "bg-sky-500",
    chip: "bg-sky-500/12 text-sky-800 dark:bg-sky-500/15 dark:text-sky-200",
    sparkle: "text-sky-500",
  },
  done: {
    label: "已完成",
    dot: "bg-emerald-500",
    chip: "bg-emerald-500/12 text-emerald-800 dark:bg-emerald-500/15 dark:text-emerald-200",
    sparkle: "text-emerald-500",
  },
};

/** 卡片进出动画与确认徽标的 keyframes，组件内联一次 */
export const AGENT_INBOX_STYLE_ID = "agent-inbox-keyframes";

export const AGENT_INBOX_CSS = `
@keyframes agent-inbox-slide-in {
  from { opacity: 0; transform: translateY(10px) scale(0.98); }
  to { opacity: 1; transform: translateY(0) scale(1); }
}
@keyframes agent-inbox-pop {
  0% { opacity: 0; transform: scale(0.6); }
  60% { opacity: 1; transform: scale(1.08); }
  100% { opacity: 1; transform: scale(1); }
}
@keyframes agent-inbox-dot {
  0%, 100% { opacity: 0.15; }
  50% { opacity: 1; }
}
.agent-inbox-enter { animation: agent-inbox-slide-in 320ms cubic-bezier(0.2, 0.8, 0.3, 1) both; }
.agent-inbox-confirm { animation: agent-inbox-pop 280ms ease-out both; }
.agent-inbox-live-dot { animation: agent-inbox-dot 1.2s ease-in-out infinite; }
@media (prefers-reduced-motion: reduce) {
  .agent-inbox-enter, .agent-inbox-confirm, .agent-inbox-live-dot { animation: none; }
}
`;

export const AGENT_INBOX_FOCUS_RING =
  "outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background";
