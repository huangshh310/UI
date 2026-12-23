import { cva } from "class-variance-authority";

export const agentSchedulesRootVariants = cva(
  "@container relative box-border flex w-full min-w-0 flex-col overflow-hidden bg-card text-sm text-foreground antialiased",
  {
    variants: {
      inShell: {
        true: "h-full min-h-0 bg-card",
        false: "min-h-[680px] rounded-2xl shadow-[0_0_0_0.5px_var(--ui-border)]",
      },
    },
    defaultVariants: { inShell: false },
  },
);

export const agentSchedulesStatusBadgeVariants = cva(
  "inline-flex shrink-0 items-center gap-1 rounded-[5px] px-1.5 py-0.5 text-[10.5px] font-medium leading-none",
  {
    variants: {
      status: {
        succeeded: "bg-success/12 text-success",
        running: "bg-info/12 text-info",
        failed: "bg-destructive/12 text-destructive",
        paused: "bg-secondary text-muted-foreground",
        idle: "bg-secondary/80 text-foreground",
      },
    },
    defaultVariants: { status: "idle" },
  },
);

export const agentSchedulesTimelineDotVariants = cva(
  "box-border flex cursor-pointer appearance-none items-center justify-center rounded-full border-2 transition-colors duration-(--ui-duration-fast) outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring motion-reduce:transition-none",
  {
    variants: {
      status: {
        completed: "size-3 border-card bg-success",
        failed: "size-3 border-card bg-destructive",
        upcoming: "size-3 border-border bg-card hover:border-foreground/45",
      },
      selected: {
        true: "ring-1 ring-signal ring-offset-2 ring-offset-card",
        false: "",
      },
    },
    defaultVariants: { status: "upcoming", selected: false },
  },
);

export const agentSchedulesTimelinePillVariants = cva(
  "relative box-border inline-flex h-6 cursor-pointer appearance-none items-center gap-1.5 overflow-hidden rounded-[5px] border-0 bg-card px-2 text-[10.5px] font-medium text-foreground shadow-[0_0_0_0.5px_var(--ui-border)] transition-shadow duration-(--ui-duration-fast) outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring motion-reduce:transition-none",
  {
    variants: {
      selected: {
        true: "ring-1 ring-signal",
        false: "hover:bg-secondary/50",
      },
    },
    defaultVariants: { selected: false },
  },
);

export const agentSchedulesFilterChipVariants = cva(
  "box-border inline-flex h-7 shrink-0 cursor-pointer appearance-none items-center gap-1.5 rounded-lg border-0 px-2.5 text-[11.5px] font-medium transition-colors duration-(--ui-duration-fast) outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring motion-reduce:transition-none",
  {
    variants: {
      active: {
        true: "bg-primary text-primary-foreground",
        false:
          "bg-card text-foreground shadow-[0_0_0_0.5px_var(--ui-border)] hover:bg-secondary/60",
      },
    },
    defaultVariants: { active: false },
  },
);

export const agentSchedulesRowVariants = cva(
  "box-border flex flex-col justify-between gap-2.5 border-0 border-b border-border/50 bg-card px-4 py-2.5 transition-colors duration-(--ui-duration-fast) last:border-b-0 @[760px]:flex-row @[760px]:items-center motion-reduce:transition-none",
  {
    variants: {
      selected: {
        true: "bg-signal/[0.04] ring-1 ring-inset ring-signal/35",
        false: "hover:bg-secondary/35",
      },
    },
    defaultVariants: { selected: false },
  },
);

export const agentSchedulesSwitchTrackVariants = cva(
  "relative box-border inline-flex h-4.5 w-8 shrink-0 cursor-pointer appearance-none items-center rounded-full border-0 p-0.5 transition-colors duration-(--ui-duration-fast) outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring motion-reduce:transition-none",
  {
    variants: {
      checked: {
        true: "bg-primary",
        false: "bg-secondary shadow-[inset_0_0_0_0.5px_var(--ui-border)]",
      },
    },
    defaultVariants: { checked: false },
  },
);

export const agentSchedulesSwitchThumbVariants = cva(
  "pointer-events-none block size-3.5 rounded-full bg-card shadow-xs transition-transform duration-(--ui-duration-fast) motion-reduce:transition-none",
  {
    variants: {
      checked: {
        true: "translate-x-3.5",
        false: "translate-x-0",
      },
    },
    defaultVariants: { checked: false },
  },
);

export const agentSchedulesHeaderClass =
  "box-border flex min-h-10 shrink-0 flex-wrap items-center justify-between gap-2 border-b border-border/60 bg-card px-4 py-1.5";

export const agentSchedulesScrollClass =
  "flex min-h-0 flex-1 flex-col overflow-y-auto bg-card outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:-outline-offset-2 focus-visible:outline-ring";

export const agentSchedulesCardClass = "box-border flex min-w-0 flex-col bg-card";

export const agentSchedulesPrimaryBtnClass =
  "box-border inline-flex h-7 shrink-0 cursor-pointer appearance-none items-center justify-center gap-1.5 rounded-lg border-0 bg-primary px-2.5 text-[11.5px] font-medium text-primary-foreground transition-colors duration-(--ui-duration-fast) outline-none hover:bg-primary/90 focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring disabled:cursor-not-allowed disabled:bg-secondary disabled:text-muted-foreground motion-reduce:transition-none";

export const agentSchedulesSecondaryBtnClass =
  "box-border inline-flex h-7 shrink-0 cursor-pointer appearance-none items-center justify-center gap-1.5 rounded-lg border-0 bg-card px-2.5 text-[11.5px] font-medium text-foreground shadow-[0_0_0_0.5px_var(--ui-border)] transition-colors duration-(--ui-duration-fast) outline-none hover:bg-secondary/60 focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring disabled:cursor-not-allowed disabled:bg-secondary disabled:text-muted-foreground motion-reduce:transition-none";

export const agentSchedulesInputClass =
  "box-border h-7 w-full rounded-lg border-0 bg-card px-2.5 text-xs text-foreground shadow-[0_0_0_0.5px_var(--ui-border)] outline-none placeholder:text-muted-foreground focus-visible:shadow-[0_0_0_1px_var(--ui-ring)]";

export const agentSchedulesDialogBackdropClass =
  "absolute inset-0 z-(--ui-z-modal) flex items-center justify-center bg-foreground/20 p-4 backdrop-blur-[1px]";

export const agentSchedulesDialogClass =
  "relative m-0 box-border flex w-full max-w-md flex-col gap-3.5 rounded-2xl border-0 bg-card p-5 text-foreground shadow-[0_0_0_0.5px_var(--ui-border),0_12px_32px_rgba(0,0,0,0.08)]";
