export const issueContainer =
  "@container/issue mx-auto w-full max-w-[360px] min-w-0 font-sans text-xs leading-4 text-muted-foreground [&_*]:box-border";

export const issueSurface =
  "absolute overflow-hidden rounded-xl bg-card shadow-sm ring-1 ring-border";

export const issueArrow =
  "m-0 inline-flex size-7 cursor-pointer appearance-none items-center justify-center rounded-md border-0 bg-card p-0 text-card-foreground shadow-xs ring-1 ring-border outline-none transition-colors duration-(--ui-duration-fast) hover:bg-muted focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring active:bg-accent motion-reduce:transition-none";

export const issueLevelBars = {
  urgent: 3,
  high: 3,
  medium: 2,
  low: 1,
};
