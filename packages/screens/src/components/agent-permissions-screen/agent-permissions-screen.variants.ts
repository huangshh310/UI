import { cva } from "class-variance-authority";

export const agentPermissionsRootVariants = cva(
  "@container relative box-border flex w-full min-w-0 flex-col bg-card text-sm text-foreground antialiased",
  {
    variants: {
      inShell: {
        true: "h-full min-h-0 bg-card",
        false: "min-h-[680px] overflow-hidden rounded-2xl shadow-[0_0_0_0.5px_var(--ui-border)]",
      },
    },
    defaultVariants: { inShell: false },
  },
);

export const agentPermissionsAutonomyCardVariants = cva(
  "box-border flex cursor-pointer flex-col gap-1.5 rounded-xl border-0 p-3 transition-all duration-(--ui-duration-fast) has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-ring motion-reduce:transition-none",
  {
    variants: {
      selected: {
        true: "bg-card shadow-[0_0_0_1.5px_var(--ui-signal)]",
        false: "bg-card shadow-[0_0_0_0.5px_var(--ui-border)] hover:bg-secondary/35",
      },
    },
    defaultVariants: { selected: false },
  },
);

export const agentPermissionsAppCardVariants = cva(
  "box-border flex w-full cursor-pointer appearance-none flex-col gap-2 rounded-lg border-0 p-2.5 text-left transition-all duration-(--ui-duration-fast) outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring motion-reduce:transition-none",
  {
    variants: {
      focused: {
        true: "bg-secondary/45 shadow-[0_0_0_1.5px_var(--ui-signal)]",
        false: "bg-card shadow-[0_0_0_0.5px_var(--ui-border)] hover:bg-secondary/35",
      },
    },
    defaultVariants: { focused: false },
  },
);

export const agentPermissionsAppStatusVariants = cva(
  "inline-flex shrink-0 items-center rounded-[5px] px-1.5 py-0.5 text-[10px] font-medium leading-none",
  {
    variants: {
      status: {
        connected: "bg-success/12 text-success",
        restricted: "bg-warning/15 text-warning",
        paused: "bg-secondary text-muted-foreground",
      },
    },
    defaultVariants: { status: "connected" },
  },
);

export const agentPermissionsRiskBadgeVariants = cva(
  "inline-flex shrink-0 items-center rounded-[5px] px-1.5 py-0.5 text-[10px] font-medium leading-none",
  {
    variants: {
      risk: {
        low: "bg-secondary text-muted-foreground",
        medium: "bg-warning/15 text-warning",
        high: "bg-destructive/12 text-destructive",
      },
    },
    defaultVariants: { risk: "low" },
  },
);

export const agentPermissionsSwitchTrackVariants = cva(
  "relative box-border inline-flex h-4 w-7 shrink-0 cursor-pointer appearance-none items-center rounded-full border-0 p-0.5 transition-colors duration-(--ui-duration-fast) outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring disabled:cursor-not-allowed disabled:opacity-60 motion-reduce:transition-none",
  {
    variants: {
      checked: {
        true: "bg-primary",
        false: "bg-secondary shadow-[0_0_0_0.5px_var(--ui-border)]",
      },
    },
    defaultVariants: { checked: false },
  },
);

export const agentPermissionsSwitchThumbVariants = cva(
  "pointer-events-none block size-3 rounded-full bg-background shadow-xs transition-transform duration-(--ui-duration-fast) motion-reduce:transition-none",
  {
    variants: {
      checked: {
        true: "translate-x-3",
        false: "translate-x-0",
      },
    },
    defaultVariants: { checked: false },
  },
);

export const agentPermissionsPolicyBtnVariants = cva(
  "box-border inline-flex h-6 shrink-0 cursor-pointer appearance-none items-center justify-center rounded-[5px] border-0 px-2 text-[11px] font-medium transition-colors duration-(--ui-duration-fast) outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-1 focus-visible:outline-ring motion-reduce:transition-none",
  {
    variants: {
      policy: {
        auto: "",
        ask: "",
        deny: "",
      },
      active: {
        true: "",
        false: "bg-transparent text-muted-foreground hover:bg-secondary/50 hover:text-foreground",
      },
    },
    compoundVariants: [
      {
        policy: "auto",
        active: true,
        className: "bg-success/12 text-success",
      },
      {
        policy: "ask",
        active: true,
        className: "bg-warning/15 text-warning",
      },
      {
        policy: "deny",
        active: true,
        className: "bg-destructive/12 text-destructive",
      },
    ],
    defaultVariants: { policy: "ask", active: false },
  },
);

export const agentPermissionsHeaderClass = "box-border flex shrink-0 flex-col bg-card";

export const agentPermissionsScrollClass =
  "flex min-h-0 flex-1 flex-col overflow-y-auto bg-card outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:-outline-offset-2 focus-visible:outline-ring";

export const agentPermissionsCardClass =
  "box-border flex min-w-0 flex-col gap-3 bg-card px-4 py-3.5";

export const agentPermissionsGhostBtnClass =
  "box-border inline-flex h-7 shrink-0 cursor-pointer appearance-none items-center justify-center gap-1 rounded-md border-0 bg-card px-2.5 text-[11px] font-medium text-foreground shadow-[0_0_0_0.5px_var(--ui-border)] transition-colors duration-(--ui-duration-fast) outline-none hover:bg-secondary/60 focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring motion-reduce:transition-none";
