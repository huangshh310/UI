import { cva } from "class-variance-authority";

export const scheduleRootVariants = cva(
  "@container relative box-border flex w-full min-w-0 flex-col bg-background text-sm text-foreground antialiased",
  {
    variants: {
      inShell: {
        true: "min-h-full bg-card",
        false: "min-h-[680px] overflow-hidden rounded-2xl border border-border",
      },
    },
    defaultVariants: { inShell: false },
  },
);

export const scheduleScrollAreaClass =
  "flex min-h-0 flex-1 flex-col gap-5 overflow-y-auto p-4 outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:-outline-offset-2 focus-visible:outline-ring @[640px]:p-6";

export const scheduleUpcomingStripClass =
  "flex gap-3 overflow-x-auto pb-1 outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring";

export const scheduleUpcomingCardVariants = cva(
  "box-border flex w-72 shrink-0 flex-col justify-between gap-3 rounded-2xl border bg-card p-3.5 transition-colors duration-(--ui-duration-fast)",
  {
    variants: {
      selected: {
        true: "border-ring/50 ring-2 ring-ring/25",
        false: "border-border hover:shadow-xs",
      },
    },
    defaultVariants: { selected: false },
  },
);

export const scheduleViewButtonVariants = cva(
  "box-border cursor-pointer appearance-none rounded-lg border px-2.5 py-1 text-xs font-medium transition-colors duration-(--ui-duration-fast) outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring",
  {
    variants: {
      active: {
        true: "border-border bg-secondary shadow-xs text-foreground",
        false:
          "border-transparent bg-transparent text-muted-foreground hover:bg-accent hover:text-foreground",
      },
    },
    defaultVariants: { active: false },
  },
);

export const scheduleMeetingChipVariants = cva(
  "box-border flex w-full cursor-pointer appearance-none flex-col items-start gap-0.5 rounded-lg border px-2 py-1.5 text-left transition-colors duration-(--ui-duration-fast) outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-1 focus-visible:outline-ring",
  {
    variants: {
      tone: {
        primary: "border-ring/50/25 bg-info/12 text-foreground hover:bg-info/12",
        success: "border-success/25 bg-success/12 text-foreground hover:bg-success/20",
        warning: "border-warning/30 bg-warning/14 text-foreground hover:bg-warning/20",
        muted: "border-border bg-muted text-foreground hover:bg-accent",
      },
      selected: {
        true: "ring-2 ring-ring",
        false: "",
      },
    },
    defaultVariants: { tone: "primary", selected: false },
  },
);

export const scheduleMeetingToneBarVariants = cva("h-full w-1 shrink-0 rounded-full", {
  variants: {
    tone: {
      primary: "bg-primary",
      success: "bg-success",
      warning: "bg-warning",
      muted: "bg-muted-foreground",
    },
  },
  defaultVariants: { tone: "primary" },
});

export const scheduleAttendeeStatusVariants = cva(
  "inline-flex shrink-0 items-center rounded-full px-2 py-0.5 text-[11px] font-medium",
  {
    variants: {
      status: {
        accepted: "bg-success/12 text-success",
        pending: "bg-warning/14 text-warning",
        tentative: "bg-secondary text-foreground",
        declined: "bg-destructive/12 text-destructive",
      },
    },
    defaultVariants: { status: "pending" },
  },
);

export const schedulePrimaryButtonClass =
  "box-border inline-flex h-8 shrink-0 cursor-pointer appearance-none items-center justify-center gap-1.5 rounded-lg border-0 bg-primary px-3 text-xs font-medium text-primary-foreground no-underline transition-colors duration-(--ui-duration-fast) outline-none hover:bg-primary/90 focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring";

export const scheduleOutlineButtonClass =
  "box-border inline-flex h-8 shrink-0 cursor-pointer appearance-none items-center justify-center gap-1.5 rounded-lg border border-border bg-card px-2.5 text-xs font-medium text-foreground no-underline transition-colors duration-(--ui-duration-fast) outline-none hover:bg-accent focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring";

export const scheduleDetailDrawerClass =
  "box-border flex w-full flex-col gap-4 rounded-2xl border border-border bg-card p-4 @[720px]:w-88 @[720px]:shrink-0";
