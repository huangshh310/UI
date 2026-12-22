export const pumRoot = [
  "group/pum @container/pum box-border grid grid-cols-1 min-w-0 w-full max-w-[29rem] overflow-hidden font-sans text-[13px] text-card-foreground antialiased tabular-nums",
  "data-[size=sm]:max-w-[22rem] data-[size=sm]:text-xs data-[size=lg]:max-w-[36rem]",
  "rounded-xl bg-card shadow-[0_0_0_1px_var(--ui-border),0_1px_3px_rgba(0,0,0,0.05)] dark:shadow-[0_0_0_1px_rgba(255,255,255,0.08),0_2px_10px_rgba(0,0,0,0.45)]",
  "data-[surface=classic]:rounded-[20px] data-[surface=classic]:bg-muted/85 data-[surface=classic]:p-1 data-[surface=classic]:shadow-[0_0_0_1px_var(--ui-border),0_4px_16px_rgba(0,0,0,0.08)]",
].join(" ");

export const pumBody = [
  "grid grid-cols-1 min-w-0 gap-4 bg-card p-4 group-data-[size=sm]/pum:gap-3 group-data-[size=sm]/pum:p-3 group-data-[size=lg]/pum:p-5",
  "group-data-[surface=classic]/pum:rounded-2xl group-data-[surface=classic]/pum:border group-data-[surface=classic]/pum:border-border/75 group-data-[surface=classic]/pum:shadow-2xs",
].join(" ");

export const pumUsedValue =
  "text-2xl leading-none font-semibold tracking-tight text-foreground group-data-[size=sm]/pum:text-xl group-data-[size=lg]/pum:text-3xl";

export const pumSwitchWrap = [
  "m-0 inline-flex shrink-0 items-center gap-0.5 rounded-lg bg-muted/70 p-0.5 border-0",
  "group-data-[surface=classic]/pum:rounded-full group-data-[surface=classic]/pum:bg-muted group-data-[surface=classic]/pum:p-0.5",
].join(" ");

export const pumSwitchBtn = [
  "relative cursor-pointer rounded-md border-0 bg-transparent px-2 py-1 text-xs font-medium text-muted-foreground transition-colors hover:text-foreground",
  "data-[active=true]:text-foreground",
  "group-data-[surface=classic]/pum:rounded-full",
].join(" ");

export const pumIconBtn = [
  "inline-flex size-7 shrink-0 cursor-pointer items-center justify-center rounded-md border-0 bg-transparent p-0 text-muted-foreground transition-colors",
  "hover:bg-muted hover:text-foreground disabled:cursor-default disabled:opacity-60",
  "focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring",
].join(" ");

export const pumFooter = [
  "flex flex-wrap items-center justify-between gap-2 border-t border-border/70 px-4 py-3 text-xs",
  "group-data-[surface=classic]/pum:border-t-0 group-data-[surface=classic]/pum:px-3 group-data-[surface=classic]/pum:py-2",
].join(" ");

export const pumCtaOk = [
  "inline-flex h-8 cursor-pointer items-center rounded-lg border border-border bg-card px-3 text-xs font-medium text-foreground shadow-2xs transition-colors hover:bg-accent",
  "group-data-[surface=classic]/pum:rounded-full",
].join(" ");

export const pumCtaUrgent = [
  "inline-flex h-8 cursor-pointer items-center rounded-lg border border-transparent bg-foreground px-3 text-xs font-medium text-background transition-opacity hover:opacity-90",
  "group-data-[surface=classic]/pum:rounded-full",
].join(" ");
