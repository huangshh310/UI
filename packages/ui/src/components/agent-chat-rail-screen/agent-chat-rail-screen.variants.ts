/**
 * AgentChatRailScreen 视觉变体与静态 Tailwind 类名常量。
 * 全部样式基于 --ui-* 语义 Token，无硬编码色值，无动态类名拼接。
 */
import { cva } from "class-variance-authority";

export const agentChatRailRootVariants = cva(
  "@container relative box-border flex w-full min-w-0 overflow-hidden text-sm text-foreground antialiased",
  {
    variants: {
      inShell: {
        false: "h-[680px] min-h-[540px] rounded-2xl border border-border bg-card shadow-xs",
        true: "h-[660px] min-h-[520px] bg-card",
      },
    },
    defaultVariants: { inShell: false },
  },
);

export const agentChatRailPaneVariants = cva(
  "box-border flex min-h-0 shrink-0 flex-col overflow-hidden",
  {
    variants: {
      pane: {
        rail: "w-12 border-r border-border bg-background/80 py-2.5",
        sidebar: "hidden w-60 border-r border-border bg-background/40 @[760px]:flex",
        findings: "hidden w-76 border-l border-border bg-background/40 @[1020px]:flex",
      },
    },
    defaultVariants: { pane: "sidebar" },
  },
);

export const agentChatRailBadgeVariants = cva(
  "box-border inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-medium leading-none",
  {
    variants: {
      tone: {
        neutral: "bg-secondary text-foreground",
        primary: "bg-info/12 text-info",
        success: "bg-success/12 text-success",
        warning: "bg-warning/14 text-warning",
        destructive: "bg-destructive/12 text-destructive",
      },
    },
    defaultVariants: { tone: "neutral" },
  },
);

export const railIconButtonClass =
  "box-border inline-flex size-8 shrink-0 cursor-pointer appearance-none items-center justify-center rounded-lg border-0 bg-transparent p-0 text-muted-foreground transition-colors duration-(--ui-duration-fast) outline-none hover:bg-accent hover:text-foreground focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring aria-[current=page]:bg-secondary aria-[current=page]:text-foreground";

export const railCompactButtonClass =
  "box-border inline-flex size-7 shrink-0 cursor-pointer appearance-none items-center justify-center rounded-lg border-0 bg-transparent p-0 text-muted-foreground transition-colors duration-(--ui-duration-fast) outline-none hover:bg-accent hover:text-foreground focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring";

export const railSessionRowClass =
  "box-border flex min-w-0 flex-1 cursor-pointer appearance-none flex-col gap-0.5 rounded-lg border-0 bg-transparent px-2.5 py-2 text-left text-foreground transition-colors duration-(--ui-duration-fast) outline-none hover:bg-accent focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-1 focus-visible:outline-ring aria-[current=page]:bg-secondary";

export const railCitationPillClass =
  "box-border inline-flex max-w-full cursor-pointer appearance-none items-center gap-1 rounded-full border border-border bg-background px-2 py-0.5 text-[11px] font-medium text-foreground transition-colors duration-(--ui-duration-fast) outline-none hover:bg-accent focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-1 focus-visible:outline-ring";

export const railScrollContainerClass =
  "min-h-0 flex-1 overflow-y-auto outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:-outline-offset-2 focus-visible:outline-ring";

export const railSearchInputClass =
  "box-border h-8 w-full rounded-lg border border-border bg-card pr-2.5 pl-8 text-xs text-foreground transition-colors duration-(--ui-duration-fast) outline-none placeholder:text-muted-foreground focus:border-ring/50 focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-1 focus-visible:outline-ring";

export const railComposerTextareaClass =
  "box-border max-h-32 min-h-[44px] w-full resize-none border-0 bg-transparent px-1 py-1 text-[13px] leading-relaxed text-foreground outline-none placeholder:text-muted-foreground";

export const railSendButtonClass =
  "box-border inline-flex h-8 shrink-0 cursor-pointer appearance-none items-center gap-1.5 rounded-lg border-0 bg-primary px-3 text-xs font-medium text-primary-foreground transition-colors duration-(--ui-duration-fast) outline-none hover:bg-primary/90 focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring disabled:cursor-not-allowed disabled:opacity-50";
