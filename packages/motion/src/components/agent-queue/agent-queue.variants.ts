import type { QueueJobKind } from "./agent-queue.types.js";

export const queueStyles = {
  shell:
    "@container relative box-border w-full rounded-2xl bg-card p-5 font-sans text-card-foreground shadow-sm ring-1 ring-border/75 [--q-blue:var(--ui-info)] [--q-violet:oklch(from_var(--ui-info,var(--info))_l_c_288)] [--q-teal:oklch(from_var(--ui-success,var(--success))_l_c_185)] @max-[440px]:p-4 [&_*]:box-border",
  header: "flex flex-wrap items-center justify-between gap-2.5",
  controls: "flex items-center gap-2 @max-[440px]:w-full @max-[440px]:justify-between",
  controlBtn:
    "inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-lg border-0 bg-card px-2.5 text-xs font-medium text-foreground shadow-2xs ring-1 ring-border/80 transition-colors outline-none hover:bg-muted/60 focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring disabled:cursor-not-allowed disabled:opacity-40",
  stepper: "inline-flex h-8 items-center rounded-lg bg-card shadow-2xs ring-1 ring-border/80",
  stepBtn:
    "inline-flex size-8 cursor-pointer items-center justify-center rounded-lg border-0 bg-transparent p-0 text-muted-foreground transition-colors outline-none hover:bg-muted/60 hover:text-foreground focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring disabled:cursor-not-allowed disabled:opacity-35",
  metrics: "mt-4 grid grid-cols-4 gap-3 border-b border-border/60 pb-4 @max-[560px]:grid-cols-2",
  metricLabel: "text-[10.5px] font-medium tracking-wider uppercase text-muted-foreground",
  metricValue: "mt-1 text-lg leading-none font-semibold tabular-nums text-foreground",
  sectionTitle:
    "flex items-center gap-1.5 text-[11px] font-medium tracking-wider uppercase text-muted-foreground",
  jobPill:
    "relative flex h-8 w-full min-w-0 cursor-pointer items-center gap-2 overflow-hidden rounded-lg border-0 bg-card px-2.5 text-left text-xs shadow-2xs ring-1 ring-border/75 transition-[box-shadow,background-color] outline-none hover:ring-border focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring",
  workerRail:
    "grid grid-cols-[118px_minmax(0,1fr)] items-center gap-2.5 rounded-xl bg-muted/45 p-1.5 pl-2.5 ring-1 ring-border/55 @max-[600px]:grid-cols-[28px_minmax(0,1fr)] @max-[600px]:pl-1.5",
  statCard: "flex flex-col justify-between rounded-xl bg-muted/45 p-3 ring-1 ring-border/55",
  dialog:
    "absolute z-30 m-0 w-[276px] max-w-[calc(100%-16px)] rounded-2xl border-0 bg-popover p-4 text-left text-xs text-popover-foreground shadow-2xl ring-1 ring-border outline-none",
} as const;

export const KIND_TILE: Record<QueueJobKind, string> = {
  llm: "bg-(--q-violet)/14 text-(--q-violet)",
  tool: "bg-(--q-teal)/14 text-(--q-teal)",
  agent: "bg-muted text-foreground",
  human: "bg-(--q-blue)/14 text-(--q-blue)",
};

export const KIND_FILL: Record<QueueJobKind, string> = {
  llm: "bg-(--q-violet)/12",
  tool: "bg-(--q-teal)/12",
  agent: "bg-foreground/8",
  human: "bg-(--q-blue)/12",
};

export const KIND_BLOCK: Record<QueueJobKind, string> = {
  llm: "bg-(--q-violet)/28 hover:bg-(--q-violet)/50 ring-1 ring-(--q-violet)/30",
  tool: "bg-(--q-teal)/28 hover:bg-(--q-teal)/50 ring-1 ring-(--q-teal)/30",
  agent: "bg-foreground/18 hover:bg-foreground/35 ring-1 ring-border",
  human: "bg-(--q-blue)/28 hover:bg-(--q-blue)/50 ring-1 ring-(--q-blue)/30",
};
