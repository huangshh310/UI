/**
 * AgentScreen 的样式映射与默认文案：一体式沙盒视口框、虚拟浏览器顶栏与时间轴控制底栏。
 */
import { cva } from "class-variance-authority";
import type { AgentScreenLabels, AgentScreenStatus } from "./agent-screen.types.js";

export const DEFAULT_AGENT_SCREEN_LABELS: AgentScreenLabels = {
  title: "智能体屏幕",
  loading: "正在连接智能体屏幕",
  sandboxMode: (mode) => `sandbox · isolated ${mode}`,
  statusWorking: "实况运行",
  statusLoading: "连接中",
  statusPaused: "已暂停",
  statusTakeover: "人工接管",
  takeover: "接管控制",
  handBack: "交还智能体",
  takeoverBanner: "你正在手动控制屏幕 · 完成后点击右上角交还智能体",
  prevStep: "上一步",
  nextStep: "下一步",
  jumpToStep: (stepNumber, label) => `跳转至第 ${stepNumber} 步：${label}`,
  backToLive: "回到实况",
  switchWorking: "运行中",
  switchLoading: "连接中",
};

export const screenStatusLabel = (status: AgentScreenStatus, labels: AgentScreenLabels) =>
  ({
    working: labels.statusWorking,
    loading: labels.statusLoading,
    paused: labels.statusPaused,
    takeover: labels.statusTakeover,
  })[status];

export const AGENT_SCREEN_FOCUS_RING =
  "outline-none focus-visible:border-ring focus-visible:outline-2 focus-visible:outline-solid focus-visible:-outline-offset-2 focus-visible:outline-ring";

export const agentScreenShellVariants = cva(
  "flex w-full flex-col overflow-hidden rounded-2xl border border-solid bg-card shadow-md transition-colors duration-(--ui-duration-fast)",
  {
    variants: {
      takeover: {
        true: "border-warning/55 ring-1 ring-warning/20",
        false: "border-border",
      },
    },
    defaultVariants: {
      takeover: false,
    },
  },
);

export const agentScreenViewportVariants = cva(
  "relative w-full overflow-hidden bg-foreground/95 text-background",
);

export const agentScreenTabVariants = cva(
  "cursor-pointer rounded-full border border-solid px-2.5 py-0.5 font-sans text-[11px] font-medium transition-colors duration-(--ui-duration-fast)",
  {
    variants: {
      active: {
        true: "border-border bg-card text-foreground shadow-2xs",
        false: "border-transparent bg-transparent text-muted-foreground hover:text-foreground",
      },
    },
    defaultVariants: {
      active: false,
    },
  },
);

export const AGENT_STATUS_META: Record<AgentScreenStatus, { dotClass: string; pulse: boolean }> = {
  working: { dotClass: "bg-success", pulse: true },
  loading: { dotClass: "bg-info", pulse: true },
  paused: { dotClass: "bg-muted-foreground", pulse: false },
  takeover: { dotClass: "bg-warning", pulse: true },
};
