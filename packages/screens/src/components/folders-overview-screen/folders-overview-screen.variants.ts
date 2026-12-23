/**
 * FoldersOverviewScreen 视觉变体与静态类名常量。
 */
import { cva } from "class-variance-authority";

export const foldersOverviewRootVariants = cva(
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

export const foldersOverviewScrollClass =
  "flex min-h-0 flex-1 flex-col gap-6 overflow-y-auto px-6 py-6 outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:-outline-offset-2 focus-visible:outline-ring @[720px]:px-8 @[720px]:py-7";

export const foldersOverviewPrimaryBtnClass =
  "box-border inline-flex h-8 shrink-0 cursor-pointer appearance-none items-center justify-center gap-1.5 rounded-lg border-0 bg-primary px-3 text-[12px] font-medium text-primary-foreground transition-colors duration-(--ui-duration-fast) outline-none hover:bg-primary/90 focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring";

export const foldersOverviewTabVariants = cva(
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

export const foldersOverviewViewBtnVariants = cva(
  "box-border inline-flex size-7 cursor-pointer appearance-none items-center justify-center rounded-md border-0 transition-colors duration-(--ui-duration-fast) outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-1 focus-visible:outline-ring",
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

export const foldersOverviewToneVariants = cva(
  "inline-flex shrink-0 items-center justify-center rounded-lg",
  {
    variants: {
      tone: {
        primary: "bg-signal/12 text-signal",
        info: "bg-palette-blue/14 text-palette-blue",
        success: "bg-palette-green/14 text-palette-green",
        warning: "bg-palette-amber/16 text-palette-amber",
        signal: "bg-palette-purple/14 text-palette-purple",
        neutral: "bg-secondary text-muted-foreground",
      },
      size: {
        sm: "size-8",
        md: "size-9",
      },
    },
    defaultVariants: { tone: "primary", size: "md" },
  },
);

export const foldersOverviewCardClass =
  "group box-border flex w-full min-w-0 cursor-pointer appearance-none items-center gap-3 rounded-xl border-0 bg-card px-3.5 py-3 text-left shadow-[0_0_0_0.5px_var(--ui-border),0_1px_2px_rgba(0,0,0,0.02)] transition-[background-color,box-shadow] duration-(--ui-duration-fast) outline-none hover:bg-secondary/45 hover:shadow-[0_0_0_0.5px_var(--ui-border),0_2px_6px_rgba(0,0,0,0.04)] focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring";

export const foldersOverviewRowClass =
  "group box-border flex w-full min-w-0 cursor-pointer appearance-none items-center justify-between gap-3 border-0 bg-transparent px-3.5 py-2.5 text-left transition-colors duration-(--ui-duration-fast) outline-none hover:bg-secondary/45 focus-visible:outline-2 focus-visible:outline-solid focus-visible:-outline-offset-2 focus-visible:outline-ring";

export const foldersOverviewTemplateCardClass =
  "group box-border flex w-full min-w-0 cursor-pointer appearance-none flex-col gap-2 border-0 bg-transparent p-0 text-left outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring";

export const foldersOverviewBadgeVariants = cva(
  "inline-flex shrink-0 items-center rounded-md px-1.5 py-0.5 text-[10px] font-medium leading-none",
  {
    variants: {
      kind: {
        shared: "bg-signal/10 text-signal",
        archived: "bg-secondary text-muted-foreground",
        pinned: "bg-warning/14 text-warning",
        category: "bg-secondary text-muted-foreground",
      },
    },
    defaultVariants: { kind: "category" },
  },
);
