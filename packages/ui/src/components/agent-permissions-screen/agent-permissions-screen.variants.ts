import { cva } from "class-variance-authority";

export const agentPermissionsRootVariants = cva(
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

export const agentPermissionsAutonomyCardVariants = cva(
  "box-border flex cursor-pointer flex-col gap-2 rounded-2xl border p-4 transition-colors duration-(--ui-duration-fast) has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-ring motion-reduce:transition-none",
  {
    variants: {
      selected: {
        true: "border-border bg-secondary/75 ring-1 ring-ring/45 ring-1 ring-ring",
        false: "border-border bg-background hover:bg-accent",
      },
    },
    defaultVariants: { selected: false },
  },
);

export const agentPermissionsAppCardVariants = cva(
  "box-border flex w-full cursor-pointer appearance-none flex-col gap-2.5 rounded-xl border p-3 text-left transition-colors duration-(--ui-duration-fast) outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring motion-reduce:transition-none",
  {
    variants: {
      focused: {
        true: "border-ring/50 bg-secondary",
        false: "border-border bg-background hover:bg-accent",
      },
    },
    defaultVariants: { focused: false },
  },
);

export const agentPermissionsAppStatusVariants = cva(
  "inline-flex shrink-0 items-center rounded-full px-2 py-0.5 text-[10px] font-medium leading-none",
  {
    variants: {
      status: {
        connected: "bg-success/12 text-success",
        restricted: "bg-warning/14 text-warning",
        paused: "bg-muted text-muted-foreground",
      },
    },
    defaultVariants: { status: "connected" },
  },
);

export const agentPermissionsRiskBadgeVariants = cva(
  "inline-flex shrink-0 items-center rounded-md px-1.5 py-0.5 text-[10px] font-medium leading-none",
  {
    variants: {
      risk: {
        low: "bg-muted text-muted-foreground",
        medium: "bg-warning/14 text-warning",
        high: "bg-destructive/12 text-destructive",
      },
    },
    defaultVariants: { risk: "low" },
  },
);

export const agentPermissionsSwitchTrackVariants = cva(
  "relative box-border inline-flex h-5 w-9 shrink-0 cursor-pointer appearance-none items-center rounded-full border p-0.5 transition-colors duration-(--ui-duration-fast) outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring disabled:cursor-not-allowed disabled:opacity-60 motion-reduce:transition-none",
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

export const agentPermissionsSwitchThumbVariants = cva(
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

export const agentPermissionsPolicyBtnVariants = cva(
  "box-border inline-flex h-7 shrink-0 cursor-pointer appearance-none items-center justify-center rounded-md border px-2.5 text-[11px] font-medium transition-colors duration-(--ui-duration-fast) outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-1 focus-visible:outline-ring motion-reduce:transition-none",
  {
    variants: {
      policy: {
        auto: "",
        ask: "",
        deny: "",
      },
      active: {
        true: "",
        false:
          "border-border bg-background text-muted-foreground hover:bg-accent hover:text-foreground",
      },
    },
    compoundVariants: [
      {
        policy: "auto",
        active: true,
        className: "border-success bg-success/12 text-success",
      },
      {
        policy: "ask",
        active: true,
        className: "border-warning bg-warning/14 text-warning",
      },
      {
        policy: "deny",
        active: true,
        className: "border-destructive bg-destructive/12 text-destructive",
      },
    ],
    defaultVariants: { policy: "ask", active: false },
  },
);

export const agentPermissionsHeaderClass =
  "box-border flex flex-col gap-4 border-b border-border bg-card px-4 py-4 @[640px]:px-6 @[640px]:py-5";

export const agentPermissionsScrollClass =
  "flex min-h-0 flex-1 flex-col gap-5 overflow-y-auto p-4 outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:-outline-offset-2 focus-visible:outline-ring @[640px]:p-6";

export const agentPermissionsCardClass =
  "box-border flex min-w-0 flex-col gap-3.5 rounded-2xl border border-border bg-card p-4 @[640px]:p-5";

export const agentPermissionsGhostBtnClass =
  "box-border inline-flex h-7 shrink-0 cursor-pointer appearance-none items-center justify-center gap-1 rounded-md border border-border bg-background px-2.5 text-[11px] font-medium text-foreground transition-colors duration-(--ui-duration-fast) outline-none hover:bg-accent focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring motion-reduce:transition-none";
