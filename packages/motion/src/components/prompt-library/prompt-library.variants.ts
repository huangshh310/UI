export const plRoot = [
  "group/pl @container/pl box-border grid grid-cols-1 min-w-0 w-full max-w-[38.75rem] overflow-hidden font-sans text-[13px] text-card-foreground antialiased tabular-nums",
  "rounded-[12px] bg-card shadow-[0_0_0_1px_var(--ui-border),0_1px_3px_rgba(0,0,0,0.05)] dark:shadow-[0_0_0_1px_rgba(255,255,255,0.08),0_2px_10px_rgba(0,0,0,0.45)]",
  "data-[surface=classic]:rounded-[20px] data-[surface=classic]:bg-muted/85 data-[surface=classic]:p-1 data-[surface=classic]:shadow-[0_0_0_1px_var(--ui-border),0_4px_14px_rgba(0,0,0,0.07)]",
].join(" ");

export const plInner = [
  "grid grid-cols-1 min-w-0 bg-card @min-[33rem]/pl:grid-cols-[12.75rem_minmax(0,1fr)]",
  "group-data-[surface=classic]/pl:overflow-hidden group-data-[surface=classic]/pl:rounded-2xl group-data-[surface=classic]/pl:border group-data-[surface=classic]/pl:border-border/75 group-data-[surface=classic]/pl:shadow-2xs",
].join(" ");

export const plInlineInput = [
  "col-start-1 row-start-1 w-full min-w-0 rounded-md border border-border/80 bg-muted/50 px-1.5 py-0.5 text-[13px] font-medium text-foreground outline-none transition-colors",
  "data-[filled=false]:border-dashed data-[filled=false]:border-muted-foreground/55 data-[filled=false]:bg-muted/30",
  "placeholder:font-normal placeholder:text-muted-foreground focus:border-solid focus:border-(--ui-trail) focus:bg-card focus:ring-2 focus:ring-(--ui-trail)/20",
  "group-data-[surface=classic]/pl:data-[filled=true]:border-(--ui-trail)/35 group-data-[surface=classic]/pl:data-[filled=true]:bg-(--ui-trail)/12",
].join(" ");

export const plFooter = [
  "flex flex-wrap items-center justify-between gap-2 border-t border-border/70 px-4 py-2.5 text-xs",
  "group-data-[surface=classic]/pl:border-t-0 group-data-[surface=classic]/pl:px-3.5 group-data-[surface=classic]/pl:py-2",
].join(" ");

export const plUseBtn = [
  "inline-flex h-7 cursor-pointer items-center gap-1 rounded-lg bg-foreground px-3 text-xs font-medium text-background transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-40",
  "focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-1 focus-visible:outline-ring",
  "group-data-[surface=classic]/pl:rounded-full",
].join(" ");
