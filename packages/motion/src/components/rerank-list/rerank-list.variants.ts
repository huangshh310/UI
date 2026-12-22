export const rerankListVariants =
  "@container/rerank group/rerank mx-auto box-border w-full max-w-[33rem] min-w-0 rounded-xl bg-card p-1.5 font-sans text-xs leading-4 text-card-foreground shadow-xs ring-1 ring-border data-[surface=classic]:rounded-2xl data-[surface=classic]:bg-muted data-[surface=classic]:shadow-none data-[surface=classic]:ring-0 dark:data-[surface=classic]:bg-card [&_*]:box-border";

export const rerankAction =
  "m-0 inline-flex size-7 shrink-0 cursor-pointer appearance-none items-center justify-center rounded-md border-0 bg-transparent p-0 text-muted-foreground transition-colors duration-(--ui-duration-fast) hover:bg-foreground/5 hover:text-foreground focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-ring active:bg-foreground/10 disabled:cursor-default disabled:text-input pointer-coarse:size-11 motion-reduce:transition-none";

export const rerankPill =
  "inline-flex shrink-0 items-center gap-1 rounded-sm px-1.5 py-0.5 text-xs leading-4 tabular-nums group-data-[surface=classic]/rerank:rounded-full group-data-[surface=classic]/rerank:px-2";

export const rerankQueryClass =
  "flex min-h-9 min-w-0 items-center gap-2 rounded-lg bg-card px-3 py-2 text-[0.8125rem] leading-5 shadow-xs ring-1 ring-border group-data-[surface=classic]/rerank:rounded-xl group-data-[surface=classic]/rerank:font-medium dark:group-data-[surface=classic]/rerank:bg-muted";

export const rerankPanel =
  "mt-2 overflow-hidden rounded-lg bg-muted/80 ring-1 ring-border group-data-[surface=classic]/rerank:rounded-xl group-data-[surface=classic]/rerank:bg-card group-data-[surface=classic]/rerank:shadow-xs dark:bg-background/70 dark:group-data-[surface=classic]/rerank:bg-muted";

export const rerankScroller =
  "relative m-0 max-h-[31rem] list-none overflow-x-hidden overflow-y-auto overscroll-contain p-1 [scrollbar-width:thin]";

export const rerankRow =
  "group/chunk m-0 flex h-[2.875rem] w-full min-w-0 cursor-pointer appearance-none items-center gap-2 rounded-md border-0 bg-transparent px-2 py-0 text-start font-sans text-xs leading-4 text-inherit outline-offset-[-2px] transition-colors duration-(--ui-duration-normal) focus-visible:relative focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-ring active:bg-accent group-data-[surface=classic]/rerank:rounded-lg @min-[26rem]/rerank:gap-2.5 @min-[26rem]/rerank:px-3 motion-reduce:transition-none";

export const rerankRetained =
  "relative bg-card shadow-xs ring-1 ring-border hover:bg-card group-data-[surface=classic]/rerank:bg-foreground/[0.04] group-data-[surface=classic]/rerank:shadow-none group-data-[surface=classic]/rerank:ring-1 group-data-[surface=classic]/rerank:ring-border group-data-[surface=classic]/rerank:hover:bg-foreground/[0.07] dark:bg-muted dark:hover:bg-muted dark:group-data-[surface=classic]/rerank:bg-foreground/[0.06] dark:group-data-[surface=classic]/rerank:hover:bg-foreground/[0.09]";

export const rerankExpandedItem =
  "relative my-1 overflow-hidden rounded-md bg-card shadow-xs ring-1 ring-trail/30 group-data-[surface=classic]/rerank:rounded-lg dark:bg-muted dark:group-data-[surface=classic]/rerank:bg-foreground/[0.05]";

export const rerankBar =
  "block h-full rounded-full inset-ring transition-[width,background-color] duration-(--ui-duration-slow) ease-out motion-reduce:transition-none";

export const rerankCutoffLine =
  "flex h-px min-w-0 flex-1 items-center justify-end bg-linear-to-r from-transparent to-trail/75 after:size-1.5 after:rounded-[1px] after:border after:border-solid after:border-trail after:bg-card after:content-[''] group-data-[surface=classic]/rerank:after:rounded-full dark:group-data-[surface=classic]/rerank:after:bg-muted";
