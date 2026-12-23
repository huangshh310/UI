/**
 * AgentChatRailScreen 视觉变体与静态 Tailwind 类名常量。
 * 全部样式基于 --ui-* 语义 Token，无硬编码色值，无动态类名拼接。
 */
import { cva } from "class-variance-authority";

export const agentChatRailRootVariants = cva(
  "@container relative box-border flex w-full min-w-0 overflow-hidden bg-background text-sm text-foreground antialiased",
  {
    variants: {
      inShell: {
        false: "h-[740px] min-h-[580px] rounded-xl shadow-[0_0_0_0.5px_var(--ui-border)]",
        true: "h-full min-h-[580px]",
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
        rail: "w-[50px] bg-background py-3",
        sidebar: "hidden w-[228px] bg-background @[760px]:flex",
        findings:
          "hidden w-[340px] my-2 mr-2 rounded-xl bg-card shadow-[0_0_0_0.5px_var(--ui-border),0_1px_2px_rgba(0,0,0,0.03)] @[1020px]:flex",
      },
    },
    defaultVariants: { pane: "sidebar" },
  },
);

export const agentChatRailBadgeVariants = cva(
  "box-border inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10.5px] font-medium leading-none",
  {
    variants: {
      tone: {
        neutral: "bg-secondary text-foreground",
        primary: "bg-signal/10 text-signal",
        success: "bg-success/12 text-success",
        warning: "bg-warning/14 text-warning",
        destructive: "bg-destructive/12 text-destructive",
      },
    },
    defaultVariants: { tone: "neutral" },
  },
);

export const railInsetCenterCardClass =
  "my-2 mr-2 flex min-h-0 min-w-0 flex-1 flex-col overflow-hidden rounded-xl bg-card shadow-[0_0_0_0.5px_var(--ui-border),0_1px_2px_rgba(0,0,0,0.03)]";

export const railHairlineCardClass =
  "rounded-xl bg-card shadow-[0_0_0_0.5px_var(--ui-border),0_1px_2px_rgba(0,0,0,0.025)]";

export const railComposerCardClass =
  "rounded-2xl bg-card px-3.5 pt-2.5 pb-2 shadow-[0_0_0_0.5px_var(--ui-border),0_1px_3px_rgba(0,0,0,0.03)] transition-shadow duration-(--ui-duration-fast) focus-within:shadow-[0_0_0_1px_var(--ui-ring),0_2px_8px_rgba(0,0,0,0.04)]";

export const railIconButtonClass =
  "box-border inline-flex size-8 shrink-0 cursor-pointer appearance-none items-center justify-center rounded-lg border-0 bg-transparent p-0 text-muted-foreground transition-all duration-(--ui-duration-fast) outline-none hover:bg-foreground/[0.05] hover:text-foreground focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring aria-[current=page]:bg-card aria-[current=page]:text-foreground aria-[current=page]:shadow-[0_0_0_0.5px_var(--ui-border),0_1px_2px_rgba(0,0,0,0.04)]";

export const railCompactButtonClass =
  "box-border inline-flex size-7 shrink-0 cursor-pointer appearance-none items-center justify-center rounded-lg border-0 bg-transparent p-0 text-muted-foreground transition-colors duration-(--ui-duration-fast) outline-none hover:bg-foreground/[0.05] hover:text-foreground focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring";

export const railSessionRowClass =
  "box-border flex min-w-0 flex-1 cursor-pointer appearance-none flex-col gap-0.5 rounded-lg border-0 bg-transparent px-2.5 py-1.5 text-left text-foreground/85 transition-colors duration-(--ui-duration-fast) outline-none hover:bg-foreground/[0.04] hover:text-foreground focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-1 focus-visible:outline-ring aria-[current=page]:bg-secondary/90 aria-[current=page]:font-medium aria-[current=page]:text-foreground";

export const railCitationPillClass =
  "box-border inline-flex max-w-full cursor-pointer appearance-none items-center gap-1.5 rounded-lg border-0 bg-card px-2 py-1 text-[11px] font-medium text-foreground shadow-[0_0_0_0.5px_var(--ui-border)] transition-colors duration-(--ui-duration-fast) outline-none hover:bg-secondary/70 focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-1 focus-visible:outline-ring";

export const railScrollContainerClass =
  "min-h-0 flex-1 overflow-y-auto outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:-outline-offset-2 focus-visible:outline-ring";

export const railSearchInputClass =
  "box-border h-8 w-full rounded-lg border-0 bg-card pr-2.5 pl-8 text-[12px] text-foreground shadow-[0_0_0_0.5px_var(--ui-border)] transition-shadow duration-(--ui-duration-fast) outline-none placeholder:text-muted-foreground focus:shadow-[0_0_0_1px_var(--ui-ring)]";

export const railComposerTextareaClass =
  "box-border max-h-28 min-h-[42px] w-full resize-none border-0 bg-transparent text-[13px] leading-relaxed text-foreground outline-none placeholder:text-muted-foreground";

export const railSendButtonClass =
  "box-border inline-flex size-7 shrink-0 cursor-pointer appearance-none items-center justify-center rounded-lg border-0 bg-primary text-primary-foreground transition-colors duration-(--ui-duration-fast) outline-none hover:bg-primary/90 focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring disabled:cursor-not-allowed disabled:bg-secondary disabled:text-muted-foreground";

export const railWebSearchToggleVariants = cva(
  "box-border inline-flex h-7 cursor-pointer appearance-none items-center gap-1.5 rounded-lg border-0 px-2 text-[11.5px] font-medium transition-colors duration-(--ui-duration-fast) outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-1 focus-visible:outline-ring",
  {
    variants: {
      active: {
        true: "bg-signal/10 text-signal",
        false: "bg-transparent text-muted-foreground hover:bg-secondary hover:text-foreground",
      },
    },
    defaultVariants: { active: false },
  },
);
