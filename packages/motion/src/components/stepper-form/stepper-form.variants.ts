export const sfRoot = [
  "group/sf @container/sf box-border grid grid-cols-1 min-w-0 w-full max-w-[32.5rem] overflow-hidden rounded-xl bg-card font-sans text-[13px] text-card-foreground antialiased tabular-nums",
  "shadow-[0_0_0_1px_var(--ui-border),0_1px_3px_rgba(0,0,0,0.06)] dark:shadow-[0_0_0_1px_rgba(255,255,255,0.08),0_2px_10px_rgba(0,0,0,0.45)]",
  "data-[surface=classic]:rounded-[20px] data-[surface=classic]:bg-muted/85 data-[surface=classic]:p-1 data-[surface=classic]:shadow-[0_0_0_1px_var(--ui-border),0_6px_22px_-6px_rgba(0,0,0,0.12)]",
].join(" ");

export const sfStepBar = [
  "grid gap-2 px-5 pt-4 pb-3 border-b border-border/70",
  "group-data-[surface=classic]/sf:border-b-0 group-data-[surface=classic]/sf:px-4 group-data-[surface=classic]/sf:py-2.5",
].join(" ");

export const sfCardBody = [
  "grid grid-cols-1 min-w-0 bg-card",
  "group-data-[surface=classic]/sf:overflow-hidden group-data-[surface=classic]/sf:rounded-2xl group-data-[surface=classic]/sf:border group-data-[surface=classic]/sf:border-border/75 group-data-[surface=classic]/sf:shadow-2xs",
].join(" ");

export const sfPrimaryBtn = [
  "inline-flex h-8 cursor-pointer items-center justify-center gap-1.5 rounded-lg bg-foreground px-3.5 text-xs font-medium text-background transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-45",
  "focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-1 focus-visible:outline-ring",
  "group-data-[surface=classic]/sf:rounded-full group-data-[surface=classic]/sf:shadow-xs",
].join(" ");

export const sfInputShell = [
  "flex h-9 w-full min-w-0 items-center overflow-hidden rounded-lg border border-border bg-background text-[13px] transition-colors",
  "focus-within:border-(--ui-trail) focus-within:ring-2 focus-within:ring-(--ui-trail)/20",
  "data-[invalid=true]:border-destructive data-[invalid=true]:focus-within:ring-destructive/20",
].join(" ");
