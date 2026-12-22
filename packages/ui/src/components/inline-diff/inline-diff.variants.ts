export const inlineDiffVariants = {
  root: "@container relative mx-auto my-0 box-border w-full min-w-0 border-0 bg-card font-sans text-[15px] leading-6 text-card-foreground shadow-sm ring-1 ring-border [&_*]:box-border",
  label:
    "flex items-center gap-2 px-[18px] pt-4 text-sm leading-5 text-muted-foreground [overflow-wrap:anywhere]",
  body: "m-0 px-[18px] pb-5 leading-[1.7] whitespace-pre-wrap [overflow-wrap:anywhere]",
  suggestion:
    "cursor-pointer rounded-sm box-decoration-clone focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring data-[active=true]:outline-2 data-[active=true]:outline-offset-2 data-[active=true]:outline-trail",
  remove:
    "rounded-sm bg-destructive/10 box-decoration-clone px-0.5 py-0.5 text-muted-foreground line-through decoration-destructive",
  insert: "rounded-sm bg-kept/12 box-decoration-clone px-0.5 py-0.5 no-underline",
  toolbar:
    "flex min-h-[50px] flex-wrap items-center justify-between gap-2 px-2.5 py-2 text-sm leading-5 @min-[360px]:pl-[18px]",
  button:
    "m-0 inline-flex min-h-8 cursor-pointer appearance-none items-center justify-center gap-1.5 rounded-lg border-0 px-2 py-1 font-sans text-sm leading-5 font-medium outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring active:scale-[0.98] motion-safe:transition-colors motion-safe:duration-(--ui-duration-fast) pointer-coarse:min-h-11 @min-[360px]:px-3",
  primary: "bg-card-foreground text-card hover:bg-card-foreground/85",
  secondary: "bg-card text-card-foreground shadow-xs ring-1 ring-border hover:bg-muted",
  arrow:
    "hidden size-8 bg-transparent !px-0 text-muted-foreground hover:bg-muted hover:text-foreground @min-[360px]:inline-flex pointer-coarse:size-11",
  popover:
    "absolute z-(--ui-z-popover) flex max-w-full -translate-y-full items-center gap-1 rounded-xl p-1 shadow-lg ring-1 ring-border after:absolute after:inset-x-0 after:top-full after:h-2",
  error: "m-0 px-[18px] pb-3 text-sm leading-5 text-destructive",
  hint: "rounded-sm bg-current/10 px-1.5 font-sans text-xs leading-5 pointer-coarse:hidden",
};

export const diffMotion = `@media (prefers-reduced-motion: no-preference) {
  @keyframes matt-diff-collapse { from { font-size: 1em; opacity: 1 } to { font-size: 0; opacity: 0 } }
  @keyframes matt-diff-appear { from { opacity: 0; transform: translateY(3px) } }
  @keyframes matt-diff-draw { from { stroke-dashoffset: 32 } }
  [data-slot=inline-diff] [data-dropped]::before {
    content: attr(data-dropped); animation: matt-diff-collapse var(--ui-duration-normal) ease-out both;
  }
  [data-slot=inline-diff] [data-kept] {
    animation: matt-diff-appear var(--ui-duration-normal) ease-out;
  }
  [data-slot=inline-diff-actions], [data-slot=inline-diff-bar] {
    animation: matt-diff-appear var(--ui-duration-fast) ease-out;
  }
  [data-diff-check] { stroke-dasharray: 32; animation: matt-diff-draw var(--ui-duration-slow) ease-out; }
}`;
