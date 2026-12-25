export const ipRoot = [
  "group/ip @container/ip box-border grid w-full max-w-[660px] min-w-0 grid-cols-1 overflow-hidden font-sans text-[13px] text-card-foreground antialiased tabular-nums",
  "rounded-[14px] bg-card shadow-[0_0_0_1px_var(--ui-border),0_1px_3px_rgba(0,0,0,0.06)] dark:shadow-[0_0_0_1px_rgba(255,255,255,0.08),0_2px_10px_rgba(0,0,0,0.45)]",
  "data-[surface=classic]:rounded-[20px] data-[surface=classic]:bg-muted/85 data-[surface=classic]:p-1 data-[surface=classic]:shadow-[0_0_0_1px_var(--ui-border),0_4px_14px_rgba(0,0,0,0.07)]",
].join(" ");

export const ipSurfaceCard = [
  "grid min-w-0 grid-cols-1 bg-card",
  "group-data-[surface=classic]/ip:overflow-hidden group-data-[surface=classic]/ip:rounded-2xl group-data-[surface=classic]/ip:border group-data-[surface=classic]/ip:border-border/75 group-data-[surface=classic]/ip:shadow-2xs",
].join(" ");

export const ipSearchBar = [
  "flex h-12 min-w-0 items-center gap-2 border-b border-border/80 px-3",
].join(" ");

export const ipBackBtn = [
  "inline-flex size-7 shrink-0 cursor-pointer items-center justify-center rounded-md border-0 bg-transparent text-muted-foreground transition-colors",
  "hover:bg-muted hover:text-foreground",
  "focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-1 focus-visible:outline-ring",
].join(" ");

export const ipContextPill = [
  "inline-flex shrink-0 items-center rounded-md bg-muted px-2 py-1 text-xs font-medium text-foreground/85",
].join(" ");

export const ipSearchInput = [
  "h-full min-w-0 flex-1 border-0 bg-transparent text-[13px] text-foreground outline-none",
  "placeholder:text-muted-foreground",
].join(" ");

export const ipKbd = [
  "inline-flex h-5 min-w-5 shrink-0 items-center justify-center rounded-md border border-border/85 bg-muted/50 px-1.5 font-mono text-[11px] leading-none text-muted-foreground",
].join(" ");

export const ipSplitBody = [
  "grid min-w-0 grid-cols-1 @min-[34rem]/ip:h-[356px] @min-[34rem]/ip:grid-cols-[0.85fr_1.15fr]",
].join(" ");

export const ipListPane = [
  "min-w-0 max-h-[220px] overflow-y-auto border-b border-border/75 p-2 @min-[34rem]/ip:h-full @min-[34rem]/ip:max-h-none @min-[34rem]/ip:border-r @min-[34rem]/ip:border-b-0",
  "focus-visible:outline-2 focus-visible:outline-solid focus-visible:-outline-offset-2 focus-visible:outline-ring",
].join(" ");

export const ipGroupTitle = [
  "m-0 px-2 pt-2 pb-1 text-[11px] font-medium tracking-[0.04em] text-muted-foreground first:pt-1",
].join(" ");

export const ipListRow = [
  "flex h-11 w-full min-w-0 cursor-pointer items-center gap-2.5 rounded-lg border-0 bg-transparent px-2 text-left transition-colors",
  "hover:bg-muted/60 focus-visible:outline-2 focus-visible:outline-solid focus-visible:-outline-offset-1 focus-visible:outline-ring",
  "data-[selected=true]:bg-accent/80 data-[selected=true]:hover:bg-accent/80",
].join(" ");

export const ipDetailPane = [
  "flex min-w-0 flex-col overflow-y-auto p-3.5 @min-[34rem]/ip:h-full",
].join(" ");

export const ipBanner = [
  "relative grid h-[104px] w-full shrink-0 place-items-center overflow-hidden rounded-xl border border-border/75 bg-muted/25",
].join(" ");

export const ipSwitchTrack = [
  "relative inline-flex h-[18px] w-8 shrink-0 cursor-pointer items-center rounded-full border-0 p-0.5 transition-colors",
  "focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring",
].join(" ");

export const ipExploreBtn = [
  "inline-flex h-8 cursor-pointer items-center gap-1 rounded-lg border border-border/85 bg-card px-3 text-xs font-medium text-foreground transition-colors",
  "hover:bg-muted/65 focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-1 focus-visible:outline-ring",
  "group-data-[surface=classic]/ip:rounded-full",
].join(" ");

export const ipConnectPrimaryBtn = [
  "inline-flex h-8 cursor-pointer items-center justify-center gap-1.5 rounded-lg border-0 bg-primary px-3.5 text-xs font-medium text-primary-foreground transition-opacity",
  "hover:opacity-90 focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-1 focus-visible:outline-ring",
  "group-data-[surface=classic]/ip:rounded-full",
].join(" ");

export const ipFooter = [
  "flex h-10 min-w-0 items-center justify-between gap-2 border-t border-border/75 px-3.5 text-xs text-muted-foreground",
  "group-data-[surface=classic]/ip:border-t-0 group-data-[surface=classic]/ip:px-3",
].join(" ");
