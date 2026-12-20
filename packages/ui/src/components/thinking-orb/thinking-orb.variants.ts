/**
 * ThinkingOrb 的样式定义：无框悬浮、柔和凹槽托盘、轻盈呼吸光环与极简状态胶囊。
 */
import { cva } from "class-variance-authority";
import type { ThinkingOrbLabels, ThinkingOrbState } from "./thinking-orb.types.js";

export const DEFAULT_THINKING_ORB_LABELS: ThinkingOrbLabels = {
  working: "处理中",
  searching: "检索中",
  solving: "求解中",
  listening: "聆听中",
  connecting: "连接中",
  weaving: "编织上下文",
  composing: "组织回答",
  breathing: "静候待命",
  shaping: "构思塑形",
  ariaLabel: (label) => `智能体状态球：${label}`,
};

export interface OrbThemeAccent {
  dot: string;
  glow: string;
  haloTint: string;
}

/** 与 WebGL 流体球色温严格对齐的克制指示点与氛围光晕色 */
export const ORB_STATE_ACCENTS: Record<ThinkingOrbState, OrbThemeAccent> = {
  working: { dot: "#3b82f6", glow: "rgba(59,130,246,0.28)", haloTint: "rgba(96,165,250,0.18)" },
  searching: { dot: "#0ea5e9", glow: "rgba(14,165,233,0.28)", haloTint: "rgba(56,189,248,0.18)" },
  solving: { dot: "#4f6df5", glow: "rgba(79,109,245,0.26)", haloTint: "rgba(99,132,246,0.17)" },
  listening: { dot: "#2563eb", glow: "rgba(37,99,235,0.28)", haloTint: "rgba(147,197,253,0.22)" },
  connecting: {
    dot: "#64748b",
    glow: "rgba(100,116,139,0.24)",
    haloTint: "rgba(148,163,184,0.16)",
  },
  weaving: { dot: "#14b8a6", glow: "rgba(20,184,166,0.26)", haloTint: "rgba(45,212,191,0.17)" },
  composing: { dot: "#d97706", glow: "rgba(217,119,6,0.26)", haloTint: "rgba(251,191,36,0.16)" },
  breathing: { dot: "#94a3b8", glow: "rgba(148,163,184,0.22)", haloTint: "rgba(168,194,224,0.16)" },
  shaping: { dot: "#10b981", glow: "rgba(16,185,129,0.26)", haloTint: "rgba(52,211,153,0.17)" },
};

export const thinkingOrbFrameVariants = cva(
  "relative inline-flex shrink-0 items-center justify-center rounded-full transition-[transform,box-shadow,border-color] duration-(--ui-duration-fast)",
  {
    variants: {
      variant: {
        minimal: "",
        framed:
          "border border-solid border-foreground/[0.08] bg-secondary/75 shadow-[inset_0_2px_8px_rgba(15,23,42,0.07),0_1px_2px_rgba(15,23,42,0.04)] dark:border-white/[0.1] dark:bg-white/[0.04] dark:shadow-[inset_0_2px_10px_rgba(0,0,0,0.48),0_1px_0_rgba(255,255,255,0.06)]",
        halo: "border border-solid border-foreground/[0.07] bg-card/65 shadow-[0_10px_30px_-14px_rgba(15,23,42,0.16)] backdrop-blur-md dark:border-white/[0.1] dark:bg-white/[0.03] dark:shadow-[0_14px_34px_-14px_rgba(0,0,0,0.68)]",
      },
      interactive: {
        true: "cursor-pointer hover:scale-[1.035] active:scale-[0.985]",
        false: "",
      },
    },
    defaultVariants: {
      variant: "minimal",
      interactive: false,
    },
  },
);

export const thinkingOrbRootVariants = cva("inline-flex shrink-0 items-center justify-center", {
  variants: {
    hasLabel: {
      true: "",
      false: "relative",
    },
    placement: {
      bottom: "flex-col gap-3",
      right: "flex-row gap-2.5",
    },
  },
  defaultVariants: {
    hasLabel: false,
    placement: "bottom",
  },
});

export const thinkingOrbLabelVariants = cva(
  "inline-flex items-center gap-2 font-sans text-xs font-medium tracking-tight text-foreground/85",
  {
    variants: {
      placement: {
        bottom:
          "rounded-full border border-solid border-border/90 bg-card/90 px-3 py-1 shadow-xs backdrop-blur-sm dark:border-white/10 dark:bg-card/80",
        right: "text-foreground/90",
      },
    },
    defaultVariants: {
      placement: "bottom",
    },
  },
);
