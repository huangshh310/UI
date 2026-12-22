import { cva } from "class-variance-authority";

export const agentSchedulesRootVariants = cva(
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

export const agentSchedulesStatusBadgeVariants = cva(
  "inline-flex shrink-0 items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-medium leading-none",
  {
    variants: {
      status: {
        succeeded: "bg-success/12 text-success",
        running: "bg-info/12 text-info",
        failed: "bg-destructive/12 text-destructive",
        paused: "bg-muted text-muted-foreground",
        idle: "bg-secondary text-foreground",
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
        completed: "size-3.5 border-card bg-success",
        failed: "size-3.5 border-card bg-destructive",
        upcoming: "size-3.5 border-border bg-card hover:border-ring/50",
      },
      selected: {
        true: "ring-2 ring-ring ring-offset-2 ring-offset-card",
        false: "",
      },
    },
    defaultVariants: { status: "upcoming", selected: false },
  },
);

export const agentSchedulesTimelinePillVariants = cva(
  "relative box-border inline-flex h-7 cursor-pointer appearance-none items-center gap-1.5 overflow-hidden rounded-full border px-2.5 text-[11px] font-medium transition-colors duration-(--ui-duration-fast) outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring motion-reduce:transition-none",
  {
    variants: {
      selected: {
        true: "border-border bg-card shadow-xs ring-1 ring-ring/40 text-foreground ring-2 ring-ring ring-offset-1 ring-offset-card",
        false:
          "border-border bg-card shadow-xs ring-1 ring-ring/40 text-foreground hover:bg-accent",
      },
    },
    defaultVariants: { selected: false },
  },
);

export const agentSchedulesFilterChipVariants = cva(
  "box-border inline-flex h-8 shrink-0 cursor-pointer appearance-none items-center gap-1.5 rounded-lg border px-2.5 text-xs font-medium transition-colors duration-(--ui-duration-fast) outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring motion-reduce:transition-none",
  {
    variants: {
      active: {
        true: "border-transparent bg-primary text-primary-foreground shadow-xs",
        false: "border-border bg-background text-foreground hover:bg-accent",
      },
    },
    defaultVariants: { active: false },
  },
);

export const agentSchedulesRowVariants = cva(
  "box-border flex flex-col justify-between gap-3 rounded-xl border p-3.5 transition-colors duration-(--ui-duration-fast) @[760px]:flex-row @[760px]:items-center motion-reduce:transition-none",
  {
    variants: {
      selected: {
        true: "border-ring/50 bg-secondary",
        false: "border-border bg-background",
      },
    },
    defaultVariants: { selected: false },
  },
);

export const agentSchedulesSwitchTrackVariants = cva(
  "relative box-border inline-flex h-5 w-9 shrink-0 cursor-pointer appearance-none items-center rounded-full border p-0.5 transition-colors duration-(--ui-duration-fast) outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring motion-reduce:transition-none",
  {
    variants: {
      checked: {
        true: "border-transparent bg-primary",
        false: "border-border bg-muted",
      },
    },
    defaultVariants: { checked: false },
  },
);

export const agentSchedulesSwitchThumbVariants = cva(
  "pointer-events-none block size-3.5 rounded-full bg-background transition-transform duration-(--ui-duration-fast) motion-reduce:transition-none",
  {
    variants: {
      checked: {
        true: "translate-x-4",
        false: "translate-x-0",
      },
    },
    defaultVariants: { checked: false },
  },
);

export const agentSchedulesHeaderClass =
  "box-border flex flex-col gap-3.5 border-b border-border bg-card px-4 py-4 @[640px]:px-6 @[640px]:py-5";

export const agentSchedulesScrollClass =
  "flex min-h-0 flex-1 flex-col gap-5 overflow-y-auto p-4 outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:-outline-offset-2 focus-visible:outline-ring @[640px]:p-6";

export const agentSchedulesCardClass =
  "box-border flex min-w-0 flex-col gap-3.5 rounded-2xl border border-border bg-card p-4 @[640px]:p-5";

export const agentSchedulesPrimaryBtnClass =
  "box-border inline-flex h-8 shrink-0 cursor-pointer appearance-none items-center justify-center gap-1.5 rounded-lg border-0 bg-primary px-3 text-xs font-medium text-primary-foreground transition-colors duration-(--ui-duration-fast) outline-none hover:bg-primary/90 focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring disabled:cursor-not-allowed disabled:bg-muted disabled:text-muted-foreground motion-reduce:transition-none";

export const agentSchedulesSecondaryBtnClass =
  "box-border inline-flex h-8 shrink-0 cursor-pointer appearance-none items-center justify-center gap-1.5 rounded-lg border border-border bg-background px-3 text-xs font-medium text-foreground transition-colors duration-(--ui-duration-fast) outline-none hover:bg-accent focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring disabled:cursor-not-allowed disabled:bg-muted disabled:text-muted-foreground motion-reduce:transition-none";

export const agentSchedulesInputClass =
  "box-border h-9 w-full rounded-lg border border-border shadow-xs bg-background px-3 text-xs text-foreground outline-none placeholder:text-muted-foreground focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-1 focus-visible:outline-ring";

export const agentSchedulesDialogBackdropClass =
  "absolute inset-0 z-(--ui-z-modal) flex items-center justify-center bg-foreground/30 p-4";

export const agentSchedulesDialogClass =
  "relative m-0 box-border flex w-full max-w-md flex-col gap-4 rounded-2xl border border-border bg-card p-5 text-foreground shadow-lg";
