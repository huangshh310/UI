import { cva } from "class-variance-authority";

export const foldersOverviewRootVariants = cva(
  "@container relative box-border flex w-full min-w-0 flex-col bg-background text-sm text-foreground antialiased",
  {
    variants: {
      inShell: {
        true: "min-h-full bg-card",
        false: "min-h-[640px] overflow-hidden rounded-2xl border border-border",
      },
    },
    defaultVariants: { inShell: false },
  },
);

export const foldersOverviewScrollClass =
  "flex min-h-0 flex-1 flex-col gap-6 overflow-y-auto p-4 outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:-outline-offset-2 focus-visible:outline-ring @[640px]:p-6";

export const foldersOverviewPrimaryBtnClass =
  "box-border inline-flex h-9 shrink-0 cursor-pointer appearance-none items-center justify-center gap-1.5 rounded-lg border-0 bg-primary px-3.5 text-xs font-medium text-primary-foreground transition-colors duration-(--ui-duration-fast) outline-none hover:bg-primary/90 focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring";

export const foldersOverviewTabVariants = cva(
  "box-border inline-flex cursor-pointer appearance-none items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs font-medium transition-colors duration-(--ui-duration-fast) outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring",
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

export const foldersOverviewViewBtnVariants = cva(
  "box-border inline-flex size-8 cursor-pointer appearance-none items-center justify-center rounded-md border-0 transition-colors duration-(--ui-duration-fast) outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-1 focus-visible:outline-ring",
  {
    variants: {
      active: {
        true: "bg-secondary text-foreground",
        false: "bg-transparent text-muted-foreground hover:bg-accent hover:text-foreground",
      },
    },
    defaultVariants: { active: false },
  },
);

export const foldersOverviewToneVariants = cva(
  "inline-flex shrink-0 items-center justify-center rounded-xl",
  {
    variants: {
      tone: {
        primary: "bg-info/12 text-info",
        info: "bg-info/12 text-info",
        success: "bg-success/12 text-success",
        warning: "bg-warning/14 text-warning",
        signal: "bg-info/12 text-info",
        neutral: "bg-muted text-muted-foreground",
      },
      size: {
        sm: "size-9",
        md: "size-10",
      },
    },
    defaultVariants: { tone: "primary", size: "md" },
  },
);

export const foldersOverviewCardClass =
  "group box-border flex w-full min-w-0 cursor-pointer appearance-none flex-col gap-3 rounded-2xl border border-border bg-card p-4 text-left transition-colors duration-(--ui-duration-fast) outline-none hover:bg-accent/40 focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring";

export const foldersOverviewRowClass =
  "group box-border flex w-full min-w-0 cursor-pointer appearance-none items-center justify-between gap-3 rounded-xl border border-border bg-card px-3.5 py-2.5 text-left transition-colors duration-(--ui-duration-fast) outline-none hover:bg-accent/40 focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring";

export const foldersOverviewTemplateCardClass =
  "group box-border flex w-full min-w-0 cursor-pointer appearance-none flex-col gap-2.5 rounded-2xl border border-border bg-card p-4 text-left transition-colors duration-(--ui-duration-fast) outline-none hover:bg-accent/40 focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring";

export const foldersOverviewBadgeVariants = cva(
  "inline-flex shrink-0 items-center rounded-full px-2 py-0.5 text-[11px] font-medium",
  {
    variants: {
      kind: {
        shared: "bg-info/12 text-info",
        archived: "bg-muted text-muted-foreground",
        pinned: "bg-warning/14 text-warning",
        category: "bg-secondary text-secondary-foreground",
      },
    },
    defaultVariants: { kind: "category" },
  },
);
