/**
 * AgentToolCallsScreen 视觉变体与静态 Tailwind 类名常量。
 * 全部样式基于 --ui-* 语义 Token，无硬编码色值，无动态类名拼接。
 */
import { cva } from "class-variance-authority";

export const agentToolCallsRootVariants = cva(
  "@container relative box-border flex w-full min-w-0 flex-col overflow-hidden bg-card text-sm text-foreground antialiased",
  {
    variants: {
      embedded: {
        false: "h-[760px] min-h-[620px] rounded-2xl shadow-[0_0_0_0.5px_var(--ui-border)]",
        true: "h-full min-h-0 bg-card",
      },
    },
    defaultVariants: { embedded: false },
  },
);

export const agentToolNodeCardVariants = cva(
  "box-border flex h-[142px] w-[216px] flex-col justify-between rounded-xl border-0 p-3 text-left transition-colors duration-(--ui-duration-fast) motion-reduce:transition-none",
  {
    variants: {
      status: {
        connected: "bg-card shadow-[0_0_0_0.5px_var(--ui-border)]",
        calling: "bg-card shadow-[0_0_0_1px_var(--ui-signal)]",
        paused: "bg-secondary/45 shadow-[0_0_0_0.5px_var(--ui-border)]",
        failed: "bg-destructive/[0.04] shadow-[0_0_0_0.5px_var(--ui-destructive)]",
      },
      filtered: {
        false: "",
        true: "ring-1 ring-signal",
      },
    },
    defaultVariants: { status: "connected", filtered: false },
  },
);

export const agentToolStatusBadgeVariants = cva(
  "box-border inline-flex shrink-0 items-center gap-1 rounded-[5px] px-1.5 py-0.5 text-[10px] font-medium leading-none",
  {
    variants: {
      status: {
        connected: "bg-success/12 text-success",
        calling: "bg-info/12 text-info",
        paused: "bg-secondary text-muted-foreground",
        failed: "bg-destructive/12 text-destructive",
      },
    },
    defaultVariants: { status: "connected" },
  },
);

export const agentToolCallStatusBadgeVariants = cva(
  "box-border inline-flex shrink-0 items-center gap-1 rounded-[5px] px-1.5 py-0.5 text-[10.5px] font-medium leading-none",
  {
    variants: {
      status: {
        running: "bg-info/12 text-info",
        success: "bg-success/12 text-success",
        failed: "bg-destructive/12 text-destructive",
      },
    },
    defaultVariants: { status: "success" },
  },
);

export const toolResolveButtonClass =
  "box-border inline-flex h-7 shrink-0 cursor-pointer appearance-none items-center justify-center gap-1 rounded-lg border-0 bg-primary px-2 text-[11px] font-medium text-primary-foreground transition-colors duration-(--ui-duration-fast) outline-none hover:bg-primary/90 focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-1 focus-visible:outline-ring motion-reduce:transition-none";

export const toolToggleButtonClass =
  "box-border inline-flex h-7 shrink-0 cursor-pointer appearance-none items-center justify-center gap-1 rounded-lg border-0 bg-card px-2 text-[11px] font-medium text-foreground shadow-[0_0_0_0.5px_var(--ui-border)] transition-colors duration-(--ui-duration-fast) outline-none hover:bg-secondary/60 focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-1 focus-visible:outline-ring motion-reduce:transition-none";

export const toolCallCodeBlockClass =
  "m-0 overflow-x-auto whitespace-pre-wrap break-words rounded-lg bg-secondary/45 p-2.5 font-mono text-[11px] leading-relaxed text-foreground shadow-[0_0_0_0.5px_var(--ui-border)]";

export const toolCallsScrollAreaClass =
  "min-h-0 flex-1 overflow-auto outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:-outline-offset-2 focus-visible:outline-ring";
