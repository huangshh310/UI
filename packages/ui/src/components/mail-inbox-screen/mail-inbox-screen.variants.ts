import { cva } from "class-variance-authority";

export const mailInboxRootVariants = cva(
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

export const mailInboxScrollClass =
  "flex min-h-0 flex-1 flex-col gap-3 overflow-y-auto p-4 outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:-outline-offset-2 focus-visible:outline-ring @[640px]:p-5";

export const mailInboxFilterButtonVariants = cva(
  "box-border inline-flex h-9 shrink-0 cursor-pointer appearance-none items-center gap-1.5 rounded-xl border px-3 text-xs font-medium transition-colors duration-(--ui-duration-fast) outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring",
  {
    variants: {
      active: {
        true: "border-ring/50/35 bg-info/12 text-info",
        false: "border-border bg-card text-foreground hover:bg-accent",
      },
    },
    defaultVariants: { active: false },
  },
);

export const mailInboxGroupBadgeVariants = cva(
  "inline-flex shrink-0 items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-medium",
  {
    variants: {
      group: {
        needs_you: "bg-warning/14 text-warning",
        drafted_reply: "bg-success/12 text-success",
        updates: "bg-secondary text-foreground",
      },
    },
    defaultVariants: { group: "updates" },
  },
);

export const mailInboxRowVariants = cva(
  "box-border flex w-full cursor-pointer appearance-none flex-col gap-1 rounded-xl border px-3 py-2.5 text-left transition-colors duration-(--ui-duration-fast) outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-1 focus-visible:outline-ring",
  {
    variants: {
      selected: {
        true: "border-info/30 bg-accent",
        false: "border-transparent bg-transparent hover:border-border hover:bg-accent/50",
      },
    },
    defaultVariants: { selected: false },
  },
);

export const mailInboxOutlineButtonClass =
  "box-border inline-flex h-8 shrink-0 cursor-pointer appearance-none items-center justify-center gap-1.5 rounded-lg border border-border bg-card px-2.5 text-xs font-medium text-foreground no-underline transition-colors duration-(--ui-duration-fast) outline-none hover:bg-accent focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring";

export const mailInboxPrimaryButtonClass =
  "box-border inline-flex h-8 shrink-0 cursor-pointer appearance-none items-center justify-center gap-1.5 rounded-lg border-0 bg-primary px-3 text-xs font-medium text-primary-foreground transition-colors duration-(--ui-duration-fast) outline-none hover:bg-primary/90 focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring disabled:cursor-not-allowed disabled:bg-muted disabled:text-muted-foreground";

export const mailInboxDraftBoxClass =
  "box-border w-full min-h-28 resize-y rounded-xl border border-border shadow-xs bg-background p-3 text-xs leading-relaxed text-foreground outline-none transition-colors duration-(--ui-duration-fast) placeholder:text-muted-foreground focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring";
