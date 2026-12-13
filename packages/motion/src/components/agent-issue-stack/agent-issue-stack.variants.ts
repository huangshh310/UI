export const issueContainer =
  "@container/issue mx-auto w-full max-w-[360px] min-w-0 font-sans text-xs leading-4 text-muted-foreground [&_*]:box-border";
export const issueSurface =
  "absolute overflow-hidden rounded-xl bg-card shadow-sm ring-1 ring-border";
export const issueArrow =
  "m-0 inline-flex size-7 cursor-pointer appearance-none items-center justify-center rounded-md border-0 bg-card p-0 text-card-foreground shadow-xs ring-1 ring-border outline-none transition-colors duration-(--ui-duration-fast) hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring active:bg-accent motion-reduce:transition-none";
export const issueLevels = {
  urgent: { text: "紧急", bars: 3 },
  high: { text: "高", bars: 3 },
  medium: { text: "中", bars: 2 },
  low: { text: "低", bars: 1 },
};
