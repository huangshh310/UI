/**
 * IntegrationsScreen 视觉变体与静态类名常量。
 */
import { cva } from "class-variance-authority";

export const integrationsRootVariants = cva(
  "@container relative box-border flex w-full min-w-0 flex-col bg-card text-sm text-foreground antialiased",
  {
    variants: {
      inShell: {
        true: "h-full min-h-0 bg-card",
        false: "h-[740px] min-h-[580px] overflow-hidden rounded-2xl border border-border shadow-xs",
      },
    },
    defaultVariants: { inShell: false },
  },
);

export const integrationsScrollClass =
  "flex min-h-0 flex-1 flex-col overflow-y-auto outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:-outline-offset-2 focus-visible:outline-ring";

export const integrationsStickyBarClass =
  "sticky top-0 z-(--ui-z-sticky) bg-card/95 px-6 pt-6 pb-4 backdrop-blur-xs @[720px]:px-8 @[720px]:pt-7";

export const integrationsCategoryPillVariants = cva(
  "box-border inline-flex h-7 cursor-pointer appearance-none items-center gap-1 rounded-lg border-0 px-2.5 text-[12px] font-medium transition-colors duration-(--ui-duration-fast) outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring",
  {
    variants: {
      active: {
        true: "bg-secondary text-foreground",
        false: "bg-transparent text-muted-foreground hover:bg-secondary/60 hover:text-foreground",
      },
    },
    defaultVariants: { active: false },
  },
);

export const integrationsStatusBadgeVariants = cva(
  "inline-flex shrink-0 items-center gap-1 rounded-full px-1.5 py-0.5 text-[10px] font-medium leading-none",
  {
    variants: {
      status: {
        connected: "bg-success/12 text-success",
        disconnected: "bg-secondary text-muted-foreground",
        attention: "bg-warning/16 text-warning",
      },
    },
    defaultVariants: { status: "disconnected" },
  },
);

export const integrationsToneVariants = cva(
  "inline-flex size-9 shrink-0 items-center justify-center rounded-xl font-mono text-[11px] font-semibold shadow-[0_0_0_0.5px_var(--ui-border)]",
  {
    variants: {
      tone: {
        primary: "bg-palette-blue/12 text-palette-blue",
        info: "bg-palette-cyan/12 text-palette-cyan",
        success: "bg-palette-green/12 text-palette-green",
        warning: "bg-palette-amber/14 text-palette-amber",
        signal: "bg-palette-purple/12 text-palette-purple",
        neutral: "bg-secondary text-foreground",
      },
    },
    defaultVariants: { tone: "primary" },
  },
);

export const integrationsCardClass =
  "group box-border flex min-w-0 items-center justify-between gap-3 rounded-xl px-2.5 py-2.5 transition-colors duration-(--ui-duration-fast) hover:bg-secondary/45";

export const integrationsPrimaryBtnClass =
  "box-border inline-flex h-7 shrink-0 cursor-pointer appearance-none items-center justify-center gap-1 rounded-lg border-0 bg-card px-2.5 text-[11.5px] font-medium text-foreground shadow-[0_0_0_0.5px_var(--ui-border)] transition-colors duration-(--ui-duration-fast) outline-none hover:bg-secondary focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring";

export const integrationsSecondaryBtnClass =
  "box-border inline-flex h-7 shrink-0 cursor-pointer appearance-none items-center justify-center gap-1 rounded-lg border-0 bg-card px-2 text-[11.5px] font-medium text-foreground shadow-[0_0_0_0.5px_var(--ui-border)] transition-colors duration-(--ui-duration-fast) outline-none hover:bg-secondary focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring";

export const integrationsDangerBtnClass =
  "box-border inline-flex h-7 shrink-0 cursor-pointer appearance-none items-center justify-center gap-1 rounded-lg border-0 bg-primary px-2.5 text-[11.5px] font-medium text-primary-foreground transition-colors duration-(--ui-duration-fast) outline-none hover:bg-primary/90 focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring";
