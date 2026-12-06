/**
 * AgentScreen 的样式映射：一体式精密沙盒视口框、虚拟浏览器顶栏与时间轴控制底栏。
 */
import { cva } from "class-variance-authority";
import type { AgentScreenStatus } from "./agent-screen.types.js";

export const AGENT_SCREEN_FOCUS_RING =
  "outline-none focus-visible:border-ring focus-visible:ring-1 focus-visible:ring-ring focus-visible:ring-inset";

export const agentScreenShellVariants = cva(
  "flex w-full flex-col overflow-hidden rounded-2xl border border-solid bg-card shadow-[0_1px_2px_rgba(15,23,42,0.04),0_12px_36px_-16px_rgba(15,23,42,0.16)] transition-colors duration-(--ui-duration-fast) dark:bg-card dark:shadow-[0_16px_42px_-16px_rgba(0,0,0,0.75)]",
  {
    variants: {
      takeover: {
        true: "border-amber-500/55 ring-1 ring-amber-500/20 dark:border-amber-400/45 dark:ring-amber-400/20",
        false: "border-border/90 dark:border-white/10",
      },
    },
    defaultVariants: {
      takeover: false,
    },
  },
);

export const agentScreenViewportVariants = cva(
  "relative w-full overflow-hidden bg-[#0c0c0f] text-neutral-100",
);

export const agentScreenTabVariants = cva(
  "cursor-pointer rounded-full border border-solid px-2.5 py-0.5 font-sans text-[11px] font-medium transition-colors",
  {
    variants: {
      active: {
        true: "border-border bg-card text-foreground shadow-2xs dark:border-white/14 dark:bg-white/12 dark:text-white",
        false: "border-transparent bg-transparent text-muted-foreground hover:text-foreground",
      },
    },
    defaultVariants: {
      active: false,
    },
  },
);

export const AGENT_STATUS_META: Record<
  AgentScreenStatus,
  { label: string; dotClass: string; pulse: boolean }
> = {
  working: { label: "实况运行", dotClass: "bg-emerald-500", pulse: true },
  loading: { label: "连接中", dotClass: "bg-sky-500", pulse: true },
  paused: { label: "已暂停", dotClass: "bg-zinc-400", pulse: false },
  takeover: { label: "人工接管", dotClass: "bg-amber-500", pulse: true },
};
