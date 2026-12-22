/**
 * McpInstall 的静态样式变体定义（仅使用 --ui-* 语义 Token）。
 */

export const miCard =
  "w-full max-w-[460px] rounded-2xl border border-border/80 bg-card p-5 text-foreground shadow-sm";

export const miServerTile =
  "inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-foreground text-background shadow-xs";

export const miClientTile =
  "inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-border bg-card text-foreground shadow-xs";

export const miConnectorIdle =
  "h-[1.5px] w-7 rounded-full bg-border transition-colors duration-(--ui-duration-slow)";

export const miConnectorConnected =
  "h-[1.5px] w-7 rounded-full bg-success transition-colors duration-(--ui-duration-slow)";

export const miTabList =
  "flex items-center gap-1 rounded-xl border border-border/70 bg-muted/65 p-1";

export const miTabActive =
  "inline-flex h-8 min-w-0 flex-1 items-center justify-center gap-1.5 rounded-lg border border-border/70 bg-card px-3 text-xs font-medium text-foreground shadow-2xs transition-all duration-(--ui-duration-fast) focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-1 focus-visible:outline-ring";

export const miTabIdle =
  "inline-flex h-8 w-9 shrink-0 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-card/60 hover:text-foreground focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-1 focus-visible:outline-ring";

export const miSegGroup =
  "inline-flex items-center gap-0.5 rounded-lg border border-border/70 bg-muted/65 p-0.5";

export const miSegActive =
  "inline-flex h-6 items-center rounded-md bg-card px-2.5 text-xs font-medium text-foreground shadow-2xs transition-colors focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-1 focus-visible:outline-ring";

export const miSegIdle =
  "inline-flex h-6 items-center rounded-md px-2.5 text-xs text-muted-foreground transition-colors hover:text-foreground disabled:cursor-not-allowed disabled:opacity-45 focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-1 focus-visible:outline-ring";

export const miCodeShell =
  "overflow-hidden rounded-xl border border-border/80 bg-muted/45 transition-[border-color,box-shadow] duration-(--ui-duration-normal)";

export const miCodeHeader =
  "border-b border-border/70 bg-muted/55 px-3.5 py-2 font-mono text-[11.5px] text-muted-foreground";

export const miCodePre =
  "m-0 overflow-x-auto px-3.5 py-3 font-mono text-[12px] leading-[1.7] text-foreground";

export const miUrlPill =
  "inline-block rounded-md bg-trail-soft px-1.5 py-0.5 font-mono text-[11.5px] font-medium text-trail-strong";

export const miKeyPlaceholder =
  "inline-block rounded-md border border-dashed border-border bg-card px-1.5 py-0.5 font-mono text-[11.5px] text-muted-foreground";

export const miKeyCreated =
  "inline-block rounded-md bg-warning-soft px-1.5 py-0.5 font-mono text-[11.5px] font-medium text-warning";

export const miPrimaryBtn =
  "inline-flex shrink-0 items-center justify-center gap-1.5 rounded-lg bg-foreground px-3.5 py-2 text-xs font-medium text-background transition-colors hover:bg-foreground/90 focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring";

export const miCreateKeyBtn =
  "font-medium text-foreground underline underline-offset-3 transition-opacity hover:opacity-80 disabled:opacity-50 focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring";
