import { AlertCircle, Check, Clock3 } from "lucide-react";

export const graphStates = {
  working: { tone: "text-(--graph-blue)", icon: null },
  idle: { tone: "text-muted-foreground", icon: null },
  waiting: { tone: "text-warning", icon: Clock3 },
  error: { tone: "text-destructive", icon: AlertCircle },
  done: { tone: "text-success", icon: Check },
};

export const graphButton =
  "m-0 inline-flex cursor-pointer appearance-none items-center justify-center gap-1 rounded-md border-0 bg-transparent p-0 font-[inherit] text-inherit outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring";

export const graphTile =
  "flex shrink-0 items-center justify-center rounded-lg bg-card text-card-foreground shadow-sm ring-1 ring-border";

export const graphLegendTones = [
  ["legendCall", "text-(--graph-blue)"],
  ["legendResponse", "text-success"],
  ["legendWaiting", "text-warning"],
  ["legendError", "text-destructive"],
] as const;

export const graphRoot =
  "mx-auto w-full min-w-0 max-w-[756px] font-sans text-xs leading-4 text-foreground [--graph-blue:var(--ui-palette-blue)] [&_*]:box-border";
