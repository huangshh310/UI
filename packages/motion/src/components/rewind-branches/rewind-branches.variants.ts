import type { RewindTone } from "./rewind-branches.types.js";

export const rwbRoot =
  "@container/rewind group/rewind mx-auto box-border w-full max-w-[46.5rem] min-w-0 font-sans text-xs leading-4 text-card-foreground tabular-nums [direction:ltr] [&_*]:box-border";

export const rwbFrame =
  "flex flex-col group-data-[surface=classic]/rewind:rounded-2xl group-data-[surface=classic]/rewind:bg-muted group-data-[surface=classic]/rewind:p-1.5 group-data-[surface=classic]/rewind:pt-0 group-data-[surface=classic]/rewind:ring-1 group-data-[surface=classic]/rewind:ring-border dark:group-data-[surface=classic]/rewind:bg-card/85";

export const rwbCard =
  "relative z-[1] overflow-hidden rounded-xl bg-card shadow-xs ring-1 ring-border group-data-[surface=classic]/rewind:contents";

export const rwbBar =
  "flex min-h-11 items-center gap-2 border-0 border-b border-solid border-border px-3.5 py-2 @min-[35rem]/rewind:gap-2.5 @min-[35rem]/rewind:px-4 group-data-[surface=classic]/rewind:border-b-0 group-data-[surface=classic]/rewind:px-2.5";

export const rwbBody =
  "relative px-3.5 pt-9 pb-3 @min-[35rem]/rewind:px-5 group-data-[surface=classic]/rewind:overflow-hidden group-data-[surface=classic]/rewind:rounded-xl group-data-[surface=classic]/rewind:bg-card group-data-[surface=classic]/rewind:shadow-xs group-data-[surface=classic]/rewind:ring-1 group-data-[surface=classic]/rewind:ring-border dark:group-data-[surface=classic]/rewind:bg-muted/75";

export const rwbIconBtn =
  "m-0 inline-flex size-7 shrink-0 cursor-pointer appearance-none items-center justify-center rounded-md border-0 bg-muted/65 p-0 text-foreground transition-colors duration-(--ui-duration-fast) hover:bg-muted focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-ring active:bg-accent disabled:cursor-not-allowed disabled:opacity-45 group-data-[surface=classic]/rewind:rounded-lg group-data-[surface=classic]/rewind:bg-card group-data-[surface=classic]/rewind:shadow-2xs group-data-[surface=classic]/rewind:ring-1 group-data-[surface=classic]/rewind:ring-border group-data-[surface=classic]/rewind:hover:bg-accent motion-reduce:transition-none";

export const rwbChipBtn =
  "m-0 inline-flex h-6 shrink-0 cursor-pointer appearance-none items-center gap-1 rounded-md border-0 bg-muted/70 px-2 font-sans text-[11px] leading-4 font-medium text-muted-foreground transition-colors duration-(--ui-duration-fast) hover:bg-muted hover:text-foreground focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-ring group-data-[surface=classic]/rewind:rounded-full group-data-[surface=classic]/rewind:bg-card group-data-[surface=classic]/rewind:ring-1 group-data-[surface=classic]/rewind:ring-border motion-reduce:transition-none";

export const rwbClock =
  "inline-flex shrink-0 items-center rounded-md bg-muted/70 px-2 py-1 text-xs leading-4 font-medium text-muted-foreground tabular-nums group-data-[surface=classic]/rewind:rounded-full group-data-[surface=classic]/rewind:bg-card group-data-[surface=classic]/rewind:px-2.5 group-data-[surface=classic]/rewind:ring-1 group-data-[surface=classic]/rewind:ring-border";

export const rwbInspector =
  "border-0 border-t border-solid border-border bg-muted/35 px-3.5 py-2.5 @min-[35rem]/rewind:px-5 group-data-[surface=classic]/rewind:mt-1.5 group-data-[surface=classic]/rewind:rounded-xl group-data-[surface=classic]/rewind:border-0 group-data-[surface=classic]/rewind:bg-card group-data-[surface=classic]/rewind:ring-1 group-data-[surface=classic]/rewind:ring-border dark:bg-background/45 dark:group-data-[surface=classic]/rewind:bg-muted/75";

export const rwbTray =
  "relative z-0 -mt-3 rounded-b-xl bg-muted/55 px-3.5 pt-6 pb-3.5 ring-1 ring-border @min-[35rem]/rewind:px-5 group-data-[surface=classic]/rewind:mt-0 group-data-[surface=classic]/rewind:rounded-none group-data-[surface=classic]/rewind:bg-transparent group-data-[surface=classic]/rewind:px-2.5 group-data-[surface=classic]/rewind:pt-3 group-data-[surface=classic]/rewind:pb-2 group-data-[surface=classic]/rewind:ring-0 dark:bg-background/70";

export const TONE_HEX: Record<RewindTone, string> = {
  blue: "var(--ui-trail)",
  purple: "var(--ui-context-file)",
  teal: "var(--ui-context-tool)",
  orange: "var(--ui-conflict)",
  pink: "var(--ui-context-user)",
  green: "var(--ui-kept)",
};

export const TONE_TASK: Record<RewindTone, string> = {
  blue: "bg-trail/12 text-trail-strong ring-trail/30 dark:bg-trail/18 dark:ring-trail/40",
  purple:
    "bg-context-file/12 text-info ring-context-file/30 dark:bg-context-file/18 dark:ring-context-file/40",
  teal: "bg-context-tool/12 text-commit-feature ring-context-tool/30 dark:bg-context-tool/18 dark:ring-context-tool/40",
  orange: "bg-conflict/12 text-warning ring-conflict/30 dark:bg-conflict/18 dark:ring-conflict/40",
  pink: "bg-context-user/12 text-commit-release ring-context-user/30 dark:bg-context-user/18 dark:ring-context-user/40",
  green: "bg-kept/12 text-success ring-kept/30 dark:bg-kept/18 dark:ring-kept/40",
};

export const TONE_SOLID: Record<RewindTone, string> = {
  blue: "bg-trail",
  purple: "bg-context-file",
  teal: "bg-context-tool",
  orange: "bg-conflict",
  pink: "bg-context-user",
  green: "bg-kept",
};

export const TONE_SOFT: Record<RewindTone, string> = {
  blue: "bg-trail/38",
  purple: "bg-context-file/38",
  teal: "bg-context-tool/38",
  orange: "bg-conflict/38",
  pink: "bg-context-user/38",
  green: "bg-kept/38",
};

export const DEFAULT_TONES: readonly RewindTone[] = [
  "blue",
  "purple",
  "teal",
  "orange",
  "pink",
  "green",
];
