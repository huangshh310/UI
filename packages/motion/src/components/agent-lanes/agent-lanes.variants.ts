export const laneColors = {
  done: { block: "bg-foreground/5 text-card-foreground" },
  running: {
    block: "bg-info-soft text-info shadow-[inset_-2px_0_0_var(--lane-blue)]",
  },
  waiting: { block: "bg-warning-soft text-warning" },
  failed: { block: "bg-destructive-soft text-destructive" },
};

export const laneShell =
  "@container/lanes mx-auto w-full max-w-[760px] min-w-0 rounded-xl bg-card font-sans text-xs leading-4 text-card-foreground shadow-sm ring-1 ring-border [--lane-blue:var(--ui-info)] [&_*]:box-border";

export const laneAction =
  "m-0 inline-flex h-6 cursor-pointer appearance-none items-center justify-center gap-1 rounded-md border-0 px-2 py-0 font-sans text-xs font-medium outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring";

export const laneTrigger =
  "@container/task relative m-0 flex h-7 w-full min-w-0 cursor-pointer appearance-none items-center overflow-hidden rounded-md border-0 p-0 text-left font-sans text-xs leading-4 whitespace-nowrap outline-none hover:ring-1 hover:ring-current focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring aria-expanded:ring-1 aria-expanded:ring-current";

export const lanePopup =
  "box-border max-w-[calc(100vw-24px)] rounded-lg font-sans text-xs leading-4 shadow-lg outline-none transition-[opacity,transform] duration-(--ui-duration-fast) data-starting-style:scale-[0.98] data-starting-style:opacity-0 data-ending-style:opacity-0 motion-reduce:transition-none";
