export const citedAnswerVariants =
  "@container box-border w-full min-w-0 max-w-[460px] rounded-xl bg-card text-left font-sans text-[13px] leading-5 text-card-foreground shadow-xs ring-1 ring-border [&_*]:box-border";

export const citedControl =
  "m-0 inline-flex min-w-0 cursor-pointer appearance-none items-center justify-center border-0 bg-transparent p-0 font-sans font-medium no-underline outline-none transition-colors duration-(--ui-duration-fast) focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring focus-visible:ring-offset-1 focus-visible:ring-offset-card motion-reduce:transition-none";

export const citedMarker =
  "relative ml-[3px] h-4 min-w-4 rounded-sm bg-foreground/[.06] px-1 align-[1px] text-[10px] leading-4 text-muted-foreground tabular-nums data-highlighted:bg-foreground/[.12] data-highlighted:text-card-foreground data-highlighted:inset-ring-1 data-highlighted:inset-ring-border pointer-coarse:mx-1 pointer-coarse:after:absolute pointer-coarse:after:-inset-1";

export const citedChip =
  "h-7 max-w-full gap-1 rounded-md pr-2 pl-1.5 text-xs leading-4 text-muted-foreground hover:bg-foreground/[.03] data-highlighted:bg-foreground/[.055] data-highlighted:text-card-foreground pointer-coarse:h-9";

export const citedSentence =
  "-mx-0.5 box-decoration-clone rounded-sm p-0.5 transition-colors duration-(--ui-duration-fast) data-highlighted:bg-info/[.09] data-highlighted:text-card-foreground motion-reduce:transition-none";

export const citedAction =
  "h-7 max-w-full gap-1.5 rounded-md px-2.5 text-[13px] leading-5 whitespace-nowrap text-card-foreground hover:bg-accent active:bg-muted pointer-coarse:h-9";

export const citedRaised = "bg-card shadow-xs ring-1 ring-border";

export const citedPanel =
  "grid grid-rows-[1fr] opacity-100 transition-[grid-template-rows,opacity] duration-(--ui-duration-normal) ease-out aria-hidden:grid-rows-[0fr] aria-hidden:opacity-0 motion-reduce:transition-none";
