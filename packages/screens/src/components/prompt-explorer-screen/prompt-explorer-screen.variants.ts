import { cva } from "class-variance-authority";

export const promptExplorerRootVariants = cva(
  "@container relative box-border flex w-full min-w-0 flex-col overflow-hidden bg-card text-sm text-foreground antialiased",
  {
    variants: {
      inShell: {
        true: "h-full min-h-0 bg-card",
        false: "min-h-[680px] rounded-2xl bg-card shadow-[0_0_0_0.5px_var(--ui-border)]",
      },
    },
    defaultVariants: { inShell: false },
  },
);

export const promptExplorerTrendBadgeVariants = cva(
  "inline-flex shrink-0 items-center gap-0.5 rounded-[5px] px-1.5 py-0.5 font-mono text-[10.5px] font-medium leading-none tabular-nums",
  {
    variants: {
      direction: {
        up: "bg-success/12 text-success",
        down: "bg-destructive/12 text-destructive",
        flat: "bg-secondary text-muted-foreground",
      },
    },
    defaultVariants: { direction: "flat" },
  },
);

export const promptExplorerTabVariants = cva(
  "box-border inline-flex h-7 cursor-pointer appearance-none items-center gap-1.5 rounded-md border-0 px-2.5 text-[11.5px] font-medium transition-colors duration-(--ui-duration-fast) outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring motion-reduce:transition-none",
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

export const promptExplorerRowVariants = cva(
  "box-border flex flex-col gap-2.5 border-0 border-b border-border/50 px-4 py-3.5 transition-colors duration-(--ui-duration-fast) last:border-b-0 motion-reduce:transition-none",
  {
    variants: {
      selected: {
        true: "bg-signal/[0.04] ring-1 ring-inset ring-signal/35 text-foreground",
        false: "bg-card text-foreground hover:bg-secondary/35",
      },
    },
    defaultVariants: { selected: false },
  },
);

export const promptExplorerBookmarkBtnVariants = cva(
  "box-border inline-flex size-7 shrink-0 cursor-pointer appearance-none items-center justify-center rounded-md border-0 transition-colors duration-(--ui-duration-fast) outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring motion-reduce:transition-none",
  {
    variants: {
      bookmarked: {
        true: "bg-info/12 text-info shadow-[0_0_0_0.5px_color-mix(in_srgb,var(--ui-info)_35%,transparent)]",
        false:
          "bg-card text-muted-foreground shadow-[0_0_0_0.5px_var(--ui-border)] hover:bg-secondary/60 hover:text-foreground",
      },
    },
    defaultVariants: { bookmarked: false },
  },
);

export const promptExplorerHeroClass =
  "box-border flex shrink-0 flex-col items-center border-b border-border/60 bg-[linear-gradient(180deg,color-mix(in_srgb,var(--ui-signal)_7%,var(--ui-card))_0%,color-mix(in_srgb,var(--ui-secondary)_65%,var(--ui-card))_58%,var(--ui-card)_100%)] px-4 py-8 @[640px]:px-6 @[640px]:py-10";

export const promptExplorerScrollClass =
  "flex min-h-0 flex-1 flex-col gap-5 overflow-y-auto bg-card px-4 py-5 outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:-outline-offset-2 focus-visible:outline-ring @[640px]:px-6 @[640px]:py-6";

export const promptExplorerCardClass =
  "box-border flex min-w-0 flex-col overflow-hidden rounded-[10px] bg-card shadow-[0_0_0_0.5px_var(--ui-border)]";

export const promptExplorerInputClass =
  "box-border h-11 w-full min-w-0 border-0 bg-transparent pr-3.5 pl-9 text-[13px] text-foreground outline-none placeholder:text-muted-foreground focus-visible:outline-2 focus-visible:outline-solid focus-visible:-outline-offset-2 focus-visible:outline-ring";

export const promptExplorerSelectClass =
  "box-border h-7 min-w-[108px] cursor-pointer rounded-md border-0 bg-card px-2 text-[11.5px] font-medium text-foreground shadow-[0_0_0_0.5px_var(--ui-border)] transition-colors duration-(--ui-duration-fast) outline-none hover:bg-secondary/60 focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring motion-reduce:transition-none";

export const promptExplorerPrimaryBtnClass =
  "box-border inline-flex h-7 shrink-0 cursor-pointer appearance-none items-center justify-center gap-1.5 rounded-md border-0 bg-primary px-3 text-[11.5px] font-medium text-primary-foreground transition-colors duration-(--ui-duration-fast) outline-none hover:bg-primary/90 focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring disabled:cursor-not-allowed disabled:opacity-50 motion-reduce:transition-none";

export const promptExplorerActionBtnClass =
  "box-border inline-flex h-7 shrink-0 cursor-pointer appearance-none items-center justify-center gap-1 rounded-md border-0 bg-card px-2.5 text-[11px] font-medium text-foreground shadow-[0_0_0_0.5px_var(--ui-border)] transition-colors duration-(--ui-duration-fast) outline-none hover:bg-secondary/60 focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring motion-reduce:transition-none";
