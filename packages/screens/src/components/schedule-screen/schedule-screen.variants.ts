import { cva } from "class-variance-authority";

export const scheduleRootVariants = cva(
  "@container relative box-border flex w-full min-w-0 flex-col overflow-hidden bg-card text-sm text-foreground antialiased",
  {
    variants: {
      inShell: {
        true: "h-full min-h-0 bg-card",
        false: "h-[720px] min-h-[580px] rounded-xl bg-card shadow-[0_0_0_0.5px_var(--ui-border)]",
      },
    },
    defaultVariants: { inShell: false },
  },
);

export const scheduleScrollAreaClass =
  "flex min-h-0 flex-1 flex-col overflow-y-auto bg-card outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:-outline-offset-2 focus-visible:outline-ring";

export const scheduleUpcomingStripClass =
  "flex gap-2.5 overflow-x-auto px-0.5 py-0.5 outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring";

export const scheduleUpcomingCardVariants = cva(
  "box-border flex w-72 shrink-0 flex-col justify-between gap-2.5 rounded-xl border-0 bg-card p-3 shadow-[0_0_0_0.5px_var(--ui-border)] transition-all duration-(--ui-duration-fast) motion-reduce:transition-none",
  {
    variants: {
      selected: {
        true: "bg-signal/[0.03] ring-1 ring-signal",
        false: "hover:bg-secondary/25 hover:shadow-[0_0_0_0.5px_var(--ui-border-strong)]",
      },
    },
    defaultVariants: { selected: false },
  },
);

export const scheduleViewButtonVariants = cva(
  "box-border inline-flex h-6 cursor-pointer appearance-none items-center justify-center rounded-md border-0 px-2.5 text-xs font-medium transition-colors duration-(--ui-duration-fast) outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-1 focus-visible:outline-ring motion-reduce:transition-none",
  {
    variants: {
      active: {
        true: "bg-card text-foreground shadow-[0_0_0_0.5px_var(--ui-border)]",
        false: "bg-transparent text-muted-foreground hover:text-foreground",
      },
    },
    defaultVariants: { active: false },
  },
);

export const scheduleMeetingChipVariants = cva(
  "box-border flex w-full cursor-pointer appearance-none flex-col items-start gap-0.5 rounded-md border-0 border-l-[2.5px] px-2 py-1.5 text-left transition-colors duration-(--ui-duration-fast) outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-1 focus-visible:outline-ring motion-reduce:transition-none",
  {
    variants: {
      tone: {
        primary: "border-l-signal bg-info/10 text-foreground hover:bg-info/16",
        success: "border-l-success bg-success/10 text-foreground hover:bg-success/16",
        warning: "border-l-warning bg-warning/12 text-foreground hover:bg-warning/18",
        muted: "border-l-muted-foreground bg-secondary/75 text-foreground hover:bg-secondary",
      },
      selected: {
        true: "ring-1 ring-signal",
        false: "",
      },
    },
    defaultVariants: { tone: "primary", selected: false },
  },
);

export const scheduleMeetingToneBarVariants = cva("w-[2.5px] shrink-0 self-stretch rounded-full", {
  variants: {
    tone: {
      primary: "bg-signal",
      success: "bg-success",
      warning: "bg-warning",
      muted: "bg-muted-foreground",
    },
  },
  defaultVariants: { tone: "primary" },
});

export const scheduleCountdownBadgeVariants = cva(
  "inline-flex shrink-0 items-center gap-1 rounded-[5px] px-1.5 py-0.5 text-[11px] font-medium leading-tight",
  {
    variants: {
      tone: {
        primary: "bg-info/12 text-info",
        success: "bg-success/12 text-success",
        warning: "bg-warning/14 text-warning",
        muted: "bg-secondary text-muted-foreground",
      },
    },
    defaultVariants: { tone: "warning" },
  },
);

export const scheduleAvatarToneVariants = cva(
  "inline-flex shrink-0 items-center justify-center rounded-full font-semibold ring-1 ring-card",
  {
    variants: {
      tone: {
        primary: "bg-info/14 text-info",
        success: "bg-success/14 text-success",
        warning: "bg-warning/16 text-warning",
        muted: "bg-secondary text-foreground",
      },
    },
    defaultVariants: { tone: "muted" },
  },
);

export const scheduleAttendeeStatusVariants = cva(
  "inline-flex shrink-0 items-center rounded-[5px] px-1.5 py-0.5 text-[11px] font-medium leading-tight",
  {
    variants: {
      status: {
        accepted: "bg-success/12 text-success",
        pending: "bg-warning/14 text-warning",
        tentative: "bg-secondary text-muted-foreground",
        declined: "bg-destructive/12 text-destructive",
      },
    },
    defaultVariants: { status: "pending" },
  },
);

export const schedulePrimaryButtonClass =
  "box-border inline-flex h-7 shrink-0 cursor-pointer appearance-none items-center justify-center gap-1.5 rounded-md border-0 bg-primary px-2.5 text-xs font-medium text-primary-foreground no-underline transition-colors duration-(--ui-duration-fast) outline-none hover:bg-primary/90 focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring motion-reduce:transition-none";

export const scheduleOutlineButtonClass =
  "box-border inline-flex h-7 shrink-0 cursor-pointer appearance-none items-center justify-center gap-1 rounded-md border-0 bg-card px-2 text-xs font-medium text-foreground no-underline shadow-[0_0_0_0.5px_var(--ui-border)] transition-colors duration-(--ui-duration-fast) outline-none hover:bg-secondary/70 focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring motion-reduce:transition-none";

export const scheduleJoinChipClass =
  "box-border inline-flex h-6.5 shrink-0 cursor-pointer appearance-none items-center justify-center gap-1 rounded-md border-0 bg-card px-2 text-[11px] font-medium text-foreground no-underline shadow-[0_0_0_0.5px_var(--ui-border)] transition-colors duration-(--ui-duration-fast) outline-none hover:bg-secondary/70 focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring motion-reduce:transition-none";

export const scheduleToolbarSelectClass =
  "box-border h-7 cursor-pointer rounded-md border-0 bg-card px-2 text-xs text-foreground shadow-[0_0_0_0.5px_var(--ui-border)] outline-none hover:bg-secondary/50 focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-1 focus-visible:outline-ring";

export const scheduleDetailDrawerClass =
  "box-border flex w-full flex-col gap-4 overflow-y-auto border-t border-border/60 bg-card p-4 @[760px]:w-84 @[760px]:shrink-0 @[760px]:border-t-0 @[760px]:border-l";
