import { cva } from "class-variance-authority";

export const planVsActualVariants = cva(
  "@container group/plan relative mx-auto box-border w-full min-w-0 overflow-hidden bg-card font-sans text-[13px] leading-5 text-card-foreground tabular-nums shadow-sm ring-1 [&_*]:box-border",
  {
    variants: {
      surface: {
        clean: "rounded-xl ring-border",
        classic: "rounded-2xl ring-input/45",
      },
    },
    defaultVariants: { surface: "clean" },
  },
);

export const planChartLayout =
  "relative [--plan-edge:0.5rem] [--plan-name:min(50cqi,8.875rem)] @[24rem]:[--plan-edge:0.75rem] @[35rem]:[--plan-edge:1rem] @[35rem]:[--plan-name:min(29cqi,13.625rem)]";

export const planTone = {
  early: "bg-kept/10 text-success",
  late: "bg-conflict/15 text-warning",
  even: "bg-muted text-muted-foreground",
};

export function differenceTone(delta: number) {
  if (delta > 0) return planTone.late;
  return delta < 0 ? planTone.early : planTone.even;
}

export const planBarStyle = {
  plan: "rounded-sm border border-dashed border-muted-foreground/45",
  actual: "rounded-sm bg-context-file/10 ring-1 ring-context-file/20 ring-inset",
  over: "rounded-r-sm bg-conflict/15 ring-1 ring-conflict/25 ring-inset",
  forecast: "rounded-sm bg-foreground/4 ring-1 ring-border ring-inset",
};

export const planRowStyle =
  "relative grid h-12 grid-cols-[var(--plan-name)_minmax(0,1fr)] items-center pr-(--plan-edge) outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:-outline-offset-2 focus-visible:outline-ring data-[active=true]:bg-muted/30 @[24rem]:h-8";
