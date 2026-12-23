import { cva } from "class-variance-authority";

export const settingsPreferencesRootVariants = cva(
  "@container relative box-border flex w-full min-w-0 flex-col bg-card text-sm text-foreground antialiased",
  {
    variants: {
      inShell: {
        true: "h-full min-h-0 bg-card",
        false:
          "min-h-[640px] overflow-hidden rounded-2xl bg-card shadow-[0_0_0_0.5px_var(--ui-border)]",
      },
    },
    defaultVariants: { inShell: false },
  },
);

export const settingsPreferencesNavItemVariants = cva(
  "box-border flex w-full cursor-pointer appearance-none items-center justify-between gap-2 rounded-lg border-0 px-2.5 py-1.5 text-left text-xs font-medium transition-colors duration-(--ui-duration-fast) outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring motion-reduce:transition-none",
  {
    variants: {
      active: {
        true: "bg-card text-foreground shadow-[0_0_0_0.5px_var(--ui-border)]",
        false: "bg-transparent text-muted-foreground hover:bg-secondary/60 hover:text-foreground",
      },
    },
    defaultVariants: { active: false },
  },
);

export const settingsPreferencesModelCardVariants = cva(
  "box-border flex w-full min-w-0 cursor-pointer appearance-none items-center justify-between gap-4 border-0 px-4 py-3.5 text-left transition-colors duration-(--ui-duration-fast) outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:-outline-offset-2 focus-visible:outline-ring motion-reduce:transition-none",
  {
    variants: {
      selected: {
        true: "bg-secondary/45 text-foreground",
        false: "bg-card text-foreground hover:bg-secondary/30",
      },
    },
    defaultVariants: { selected: false },
  },
);

export const settingsPreferencesThemeBtnVariants = cva(
  "box-border inline-flex h-6 flex-1 cursor-pointer appearance-none items-center justify-center gap-1.5 whitespace-nowrap rounded-[6px] border-0 px-2.5 text-xs font-medium transition-colors duration-(--ui-duration-fast) outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-1 focus-visible:outline-ring motion-reduce:transition-none",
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

export const settingsPreferencesToolTileVariants = cva(
  "box-border flex w-full min-w-0 items-center justify-between gap-4 px-4 py-3.5 text-left transition-colors duration-(--ui-duration-fast) motion-reduce:transition-none",
  {
    variants: {
      enabled: {
        true: "bg-card text-foreground",
        false: "bg-card text-foreground",
      },
    },
    defaultVariants: { enabled: false },
  },
);

export const settingsPreferencesSwitchTrackVariants = cva(
  "relative box-border inline-flex h-[18px] w-8 shrink-0 cursor-pointer appearance-none items-center rounded-full border-0 p-0.5 transition-colors duration-(--ui-duration-fast) outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring motion-reduce:transition-none",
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

export const settingsPreferencesSwitchThumbVariants = cva(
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

export const settingsPreferencesScrollClass =
  "flex min-h-0 flex-1 flex-col overflow-y-auto bg-card outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:-outline-offset-2 focus-visible:outline-ring";

export const settingsPreferencesCardClass =
  "box-border flex min-w-0 flex-col overflow-hidden rounded-xl bg-card shadow-[0_0_0_0.5px_var(--ui-border)]";

export const settingsPreferencesPrimaryBtnClass =
  "box-border inline-flex h-8 shrink-0 cursor-pointer appearance-none items-center justify-center gap-1.5 rounded-lg border-0 bg-primary px-3 text-xs font-medium text-primary-foreground transition-colors duration-(--ui-duration-fast) outline-none hover:bg-primary/90 focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring disabled:cursor-not-allowed disabled:opacity-50 motion-reduce:transition-none";

export const settingsPreferencesSecondaryBtnClass =
  "box-border inline-flex h-8 shrink-0 cursor-pointer appearance-none items-center justify-center gap-1.5 rounded-lg border-0 bg-card px-3 text-xs font-medium text-foreground shadow-[0_0_0_0.5px_var(--ui-border)] transition-colors duration-(--ui-duration-fast) outline-none hover:bg-secondary/60 focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring disabled:cursor-not-allowed disabled:opacity-50 motion-reduce:transition-none";

export const settingsPreferencesDangerGhostBtnClass =
  "box-border inline-flex h-7 shrink-0 cursor-pointer appearance-none items-center justify-center gap-1.5 rounded-lg border-0 bg-card px-2.5 text-xs font-medium text-destructive shadow-[0_0_0_0.5px_var(--ui-destructive)] transition-colors duration-(--ui-duration-fast) outline-none hover:bg-destructive/10 focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring disabled:cursor-not-allowed disabled:opacity-50 motion-reduce:transition-none";
