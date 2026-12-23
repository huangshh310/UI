import { cva } from "class-variance-authority";

export const mailInboxRootVariants = cva(
  "@container relative box-border flex w-full min-w-0 flex-col overflow-hidden bg-card text-sm text-foreground antialiased",
  {
    variants: {
      inShell: {
        true: "h-full min-h-0 bg-card",
        false: "h-[700px] min-h-[580px] rounded-2xl shadow-[0_0_0_0.5px_var(--ui-border)]",
      },
    },
    defaultVariants: { inShell: false },
  },
);

export const mailInboxScrollClass =
  "min-h-0 flex-1 overflow-y-auto outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:-outline-offset-2 focus-visible:outline-ring";

export const mailInboxFilterButtonVariants = cva(
  "box-border inline-flex h-7 shrink-0 cursor-pointer appearance-none items-center gap-1 rounded-md border-0 px-2 text-[11.5px] font-medium transition-colors duration-(--ui-duration-fast) outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring motion-reduce:transition-none",
  {
    variants: {
      active: {
        true: "bg-info/12 text-info shadow-[0_0_0_0.5px_var(--ui-signal)]",
        false:
          "bg-card text-muted-foreground shadow-[0_0_0_0.5px_var(--ui-border)] hover:bg-secondary/60 hover:text-foreground",
      },
    },
    defaultVariants: { active: false },
  },
);

export const mailInboxGroupBadgeVariants = cva(
  "inline-flex shrink-0 items-center gap-1 rounded-[5px] px-1.5 py-0.5 text-[11px] font-medium leading-tight",
  {
    variants: {
      group: {
        needs_you: "bg-warning/14 text-warning",
        drafted_reply: "bg-success/12 text-success",
        updates: "bg-secondary text-muted-foreground",
      },
    },
    defaultVariants: { group: "updates" },
  },
);

export const mailInboxGroupIconVariants = cva(
  "inline-flex size-4.5 shrink-0 items-center justify-center rounded-[5px]",
  {
    variants: {
      group: {
        needs_you: "bg-warning/14 text-warning",
        drafted_reply: "bg-success/12 text-success",
        updates: "bg-info/12 text-info",
      },
    },
    defaultVariants: { group: "updates" },
  },
);

export const mailInboxAvatarVariants = cva(
  "inline-flex shrink-0 items-center justify-center rounded-full font-semibold leading-none",
  {
    variants: {
      tone: {
        info: "bg-info/12 text-info",
        success: "bg-success/12 text-success",
        warning: "bg-warning/14 text-warning",
        destructive: "bg-destructive/12 text-destructive",
        neutral: "bg-secondary text-foreground",
      },
      size: {
        sm: "size-7 text-[10.5px]",
        md: "size-8 text-xs",
      },
    },
    defaultVariants: { tone: "neutral", size: "sm" },
  },
);

export const mailInboxRowVariants = cva(
  "relative box-border flex w-full cursor-pointer appearance-none items-start gap-2.5 border-0 border-b border-border/50 px-3.5 py-2.5 text-left transition-colors duration-(--ui-duration-fast) outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:-outline-offset-2 focus-visible:outline-ring motion-reduce:transition-none",
  {
    variants: {
      selected: {
        true: "bg-secondary/60 before:absolute before:inset-y-0 before:left-0 before:w-0.5 before:bg-signal",
        false: "bg-card hover:bg-secondary/35",
      },
    },
    defaultVariants: { selected: false },
  },
);

export const mailInboxOutlineButtonClass =
  "box-border inline-flex h-7 shrink-0 cursor-pointer appearance-none items-center justify-center gap-1 rounded-md border-0 bg-card px-2 text-xs font-medium text-muted-foreground no-underline shadow-[0_0_0_0.5px_var(--ui-border)] transition-colors duration-(--ui-duration-fast) outline-none hover:bg-secondary/60 hover:text-foreground focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring motion-reduce:transition-none";

export const mailInboxPrimaryButtonClass =
  "box-border inline-flex h-7 shrink-0 cursor-pointer appearance-none items-center justify-center gap-1 rounded-md border-0 bg-primary px-2.5 text-xs font-medium text-primary-foreground transition-colors duration-(--ui-duration-fast) outline-none hover:bg-primary/90 focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring disabled:cursor-not-allowed disabled:bg-muted disabled:text-muted-foreground motion-reduce:transition-none";

export const mailInboxComposerCardClass =
  "flex flex-col overflow-hidden rounded-xl bg-secondary/35 shadow-[0_0_0_0.5px_var(--ui-border)] transition-shadow duration-(--ui-duration-fast) focus-within:bg-card focus-within:shadow-[0_0_0_1px_var(--ui-ring)] motion-reduce:transition-none";

export const mailInboxDraftBoxClass =
  "box-border min-h-20 w-full resize-y border-0 bg-transparent px-3 py-2 text-xs leading-relaxed text-foreground outline-none placeholder:text-muted-foreground focus-visible:outline-2 focus-visible:outline-solid focus-visible:-outline-offset-2 focus-visible:outline-ring";

export const mailInboxSearchWrapClass =
  "box-border flex h-7 w-40 min-w-0 items-center gap-1.5 rounded-md bg-secondary/45 px-2 shadow-[0_0_0_0.5px_var(--ui-border)] transition-colors duration-(--ui-duration-fast) focus-within:bg-card focus-within:shadow-[0_0_0_1px_var(--ui-ring)] @[760px]:w-52 motion-reduce:transition-none";
