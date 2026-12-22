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
        false: "h-[760px] min-h-[620px] rounded-2xl border border-border shadow-xs",
        true: "h-full min-h-[620px]",
      },
    },
    defaultVariants: { embedded: false },
  },
);

export const agentToolNodeCardVariants = cva(
  "box-border flex h-[142px] w-[216px] flex-col justify-between rounded-xl border p-3 text-left shadow-xs transition-colors duration-(--ui-duration-fast) motion-reduce:transition-none",
  {
    variants: {
      status: {
        connected: "border-border bg-card",
        calling: "border-border bg-secondary/75 ring-1 ring-ring/45 ring-2 ring-ring",
        paused: "border-border bg-muted",
        failed: "border-destructive bg-destructive/12",
      },
      filtered: {
        false: "",
        true: "ring-2 ring-ring",
      },
    },
    defaultVariants: { status: "connected", filtered: false },
  },
);

export const agentToolStatusBadgeVariants = cva(
  "box-border inline-flex shrink-0 items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-medium leading-none",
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
  "box-border inline-flex shrink-0 items-center gap-1 rounded-md px-1.5 py-0.5 text-[10px] font-medium leading-none",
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
  "box-border inline-flex h-6 shrink-0 cursor-pointer appearance-none items-center justify-center gap-1 rounded-md border-0 bg-destructive px-2 text-[11px] font-medium text-destructive-foreground transition-colors duration-(--ui-duration-fast) outline-none hover:bg-destructive/90 focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-1 focus-visible:outline-ring motion-reduce:transition-none";

export const toolToggleButtonClass =
  "box-border inline-flex h-6 shrink-0 cursor-pointer appearance-none items-center justify-center gap-1 rounded-md border border-border bg-card px-2 text-[11px] font-medium text-foreground transition-colors duration-(--ui-duration-fast) outline-none hover:bg-accent focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-1 focus-visible:outline-ring motion-reduce:transition-none";

export const toolCallsScrollAreaClass =
  "min-h-0 flex-1 overflow-auto outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:-outline-offset-2 focus-visible:outline-ring";
