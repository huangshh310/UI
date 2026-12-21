/**
 * AgentCircuit 静态样式变体与默认色板。
 * 保持全部 Tailwind 类名为完整静态字面量，浅深双主题统一经 --ui-* Token 驱动。
 */

export const acircRoot = [
  "group/acirc @container/acirc relative box-border w-full min-w-0 max-w-[40rem] overflow-hidden rounded-[14px] bg-card p-3.5 font-sans text-[13px] text-card-foreground antialiased tabular-nums",
  "shadow-[0_0_0_1px_var(--ui-border),0_1px_2px_rgba(0,0,0,0.05)] dark:shadow-[0_0_0_1px_rgba(255,255,255,0.08),0_2px_8px_rgba(0,0,0,0.45)]",
  "data-[surface=classic]:rounded-2xl data-[surface=classic]:p-4",
  "data-[surface=classic]:shadow-[0_0_0_1px_var(--ui-border),0_2px_6px_rgba(0,0,0,0.06)] dark:data-[surface=classic]:shadow-[0_0_0_1px_rgba(255,255,255,0.1),0_4px_12px_rgba(0,0,0,0.5)]",
].join(" ");

export const acircStage = [
  "relative z-10 grid min-w-0 grid-cols-1 gap-3",
  "@min-[34rem]/acirc:grid-cols-[12.25rem_minmax(4.5rem,1fr)_15.625rem] @min-[34rem]/acirc:items-stretch @min-[34rem]/acirc:gap-0",
].join(" ");

export const acircChipColumn = [
  "relative flex flex-col justify-center",
  "@min-[34rem]/acirc:items-stretch",
].join(" ");

export const acircChip = [
  "relative flex min-h-[154px] flex-col justify-between rounded-[10px] border border-border bg-card px-3.5 py-3 text-card-foreground shadow-[0_1px_2px_rgba(0,0,0,0.04)] transition-colors duration-(--ui-duration-fast)",
  "group-data-[surface=classic]/acirc:rounded-[14px] group-data-[surface=classic]/acirc:shadow-[0_2px_6px_rgba(0,0,0,0.06)]",
  "dark:border-white/10 dark:shadow-[0_2px_10px_rgba(0,0,0,0.35)]",
].join(" ");

export const acircRetryButton = [
  "mt-2.5 inline-flex h-7 cursor-pointer items-center justify-center gap-1.5 self-start rounded-md border border-border bg-card px-2.5 text-xs font-medium text-foreground shadow-xs transition-colors duration-(--ui-duration-fast)",
  "hover:bg-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
  "group-data-[surface=classic]/acirc:rounded-full group-data-[surface=classic]/acirc:px-3",
  "dark:border-white/12",
].join(" ");

export const acircToolList = "m-0 flex min-w-0 list-none flex-col gap-2.5 p-0";

export const acircToolCard = [
  "relative flex h-[66px] min-w-0 flex-col justify-between rounded-[10px] border border-border bg-card px-3 pt-2 pb-1.5 transition-colors duration-(--ui-duration-fast)",
  "group-data-[surface=classic]/acirc:rounded-[14px]",
  "dark:border-white/10",
].join(" ");

export const acircToolBadge =
  "inline-flex h-[18px] shrink-0 items-center justify-center rounded-[4px] border border-border bg-muted/75 px-1.5 font-mono text-[11px] font-medium leading-none text-foreground";

export const acircToolAvatar =
  "size-[18px] shrink-0 overflow-hidden rounded-full border border-border bg-muted object-cover";

export const acircCallHitButton = [
  "absolute top-0 h-[15px] cursor-pointer rounded-[2px] border-0 bg-transparent p-0 transition-opacity",
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-1 focus-visible:ring-offset-card",
].join(" ");

/** 工具缺省强调色板，全部来自仓库语义 Token */
export const DEFAULT_TOOL_COLORS: readonly string[] = [
  "var(--ui-trail)",
  "var(--ui-primary)",
  "var(--ui-muted-foreground)",
  "var(--ui-warning)",
  "var(--ui-signal)",
];
