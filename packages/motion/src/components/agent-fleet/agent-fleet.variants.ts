import { Check, CirclePause, Clock3, LoaderCircle, Minus, X } from "lucide-react";

export const fleetStates = {
  running: {
    icon: LoaderCircle,
    tone: "bg-(--fleet-blue)/5 text-(--fleet-blue)",
  },
  done: { icon: Check, tone: "bg-success/10 text-success" },
  waiting: { icon: Clock3, tone: "bg-warning/10 text-warning" },
  failed: { icon: X, tone: "bg-destructive/10 text-destructive" },
  queued: { icon: Minus, tone: "bg-muted text-muted-foreground" },
  stopped: { icon: CirclePause, tone: "bg-muted text-muted-foreground" },
};

export const fleetCard =
  "relative m-0 flex h-24 w-full min-w-0 shrink-0 appearance-none flex-col justify-between rounded-xl border-0 bg-card p-2.5 text-left font-sans text-xs leading-4 text-card-foreground shadow-sm ring-1 ring-border/50 outline-none transition-[box-shadow,background-color] duration-(--ui-duration-normal) enabled:cursor-pointer enabled:hover:shadow-md enabled:hover:ring-border focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring motion-reduce:transition-none";

export const fleetTile =
  "inline-flex shrink-0 items-center justify-center rounded-md bg-card text-card-foreground shadow-xs ring-1 ring-border/60";

export const fleetAction =
  "m-0 inline-flex h-5 cursor-pointer appearance-none items-center justify-center rounded-md border-0 px-2 py-0 font-sans text-[11px] font-medium shadow-xs ring-1 ring-border/60 outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring";

export const fleetQuiet = "bg-card text-card-foreground hover:bg-muted";
