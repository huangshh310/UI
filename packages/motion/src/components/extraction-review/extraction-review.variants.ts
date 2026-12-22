/**
 * ExtractionReview 的静态样式表：Tailwind 字面量与内部几何类名。
 */
export const exrRoot =
  "@container/exr relative box-border grid w-full min-w-0 content-start gap-3.5 font-sans text-[13px] leading-5 text-foreground [&_*]:box-border";
export const exrTabBar = "overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden";
export const exrTabList =
  "mx-auto flex w-max min-w-full list-none items-center justify-center gap-1.5 p-0.5";
export const exrTab =
  "grid h-8 max-w-60 shrink-0 cursor-pointer grid-cols-[24px_minmax(0,1fr)] items-center gap-2 rounded-lg border-0 px-2 pl-2 text-left font-sans text-xs leading-5 whitespace-nowrap outline-none transition-colors duration-(--ui-duration-fast) focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring";
export const exrTabActive = "bg-card text-foreground shadow-sm ring-1 ring-border/50";
export const exrTabIdle = "bg-muted/70 text-muted-foreground hover:bg-muted hover:text-foreground";
export const exrLogo =
  "grid size-6 shrink-0 place-items-center rounded-md bg-card text-muted-foreground shadow-xs ring-1 ring-border [&_svg]:size-3.5";
export const exrMain =
  "relative grid min-w-0 grid-cols-[minmax(0,1fr)_28%] items-center gap-x-7 gap-y-6 @max-[860px]/exr:grid-cols-1 @max-[860px]/exr:gap-x-0";
export const exrSide = "grid min-w-0 content-start gap-3 pt-0";
export const exrCard =
  "min-w-0 rounded-xl bg-card text-card-foreground shadow-sm ring-1 ring-border";
export const exrStage =
  "relative grid min-w-0 grid-cols-[minmax(0,1.08fr)_minmax(0,1fr)] items-start gap-x-9 @max-[639px]/exr:grid-cols-1 @max-[639px]/exr:gap-x-0 @max-[639px]/exr:gap-y-3";
export const exrDocCard =
  "relative z-[1] min-w-0 rounded-xl bg-card p-2 text-card-foreground shadow-sm ring-1 ring-border";
export const exrDocHead = "flex min-w-0 items-start gap-2.5 px-1.5 pt-1.5 pb-0.5";
export const exrPaper =
  "mt-2 overflow-hidden rounded-lg bg-muted/50 shadow-[inset_0_0_0_0.5px_color-mix(in_srgb,var(--ui-foreground)_8%,transparent)]";
export const exrPaperScroll =
  "max-h-[206px] overflow-auto p-3 pb-3.5 text-left outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:-outline-offset-2 focus-visible:outline-ring";
export const exrPaperText =
  "m-0 mt-2.5 text-xs leading-[1.55] break-words whitespace-pre-wrap text-muted-foreground";
export const exrOutCard =
  "relative z-[1] flex min-w-0 flex-col gap-2 self-start rounded-xl bg-card p-2 text-card-foreground shadow-sm ring-1 ring-border";
export const exrOutHead = "flex min-w-0 items-center gap-2.5 px-1.5 pt-1.5 pb-0.5";
export const exrWho = "grid min-w-0";
export const exrWhoName = "truncate text-xs leading-4 font-medium text-foreground";
export const exrWhoSub = "truncate text-[11px] leading-4 text-muted-foreground";
export const exrFields =
  "m-0 grid list-none gap-0.5 rounded-lg bg-muted/50 p-0.5 shadow-[inset_0_0_0_0.5px_color-mix(in_srgb,var(--ui-foreground)_8%,transparent)]";
export const exrField =
  "group/field relative m-0 flex h-8 w-full min-w-0 cursor-pointer appearance-none items-center gap-1.5 rounded-md border-0 bg-transparent px-2.5 text-left font-sans text-xs leading-4 text-foreground outline-none transition-[background-color,box-shadow] duration-(--ui-duration-fast) focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring aria-pressed:bg-card aria-pressed:shadow-sm aria-pressed:ring-1 aria-pressed:ring-border disabled:cursor-default";
export const exrKey =
  "inline-block min-w-0 max-w-[46%] shrink truncate rounded-[5px] bg-muted px-1.5 py-0.5 font-mono text-[11px] leading-[13px] text-muted-foreground";
export const exrType = "shrink-0 font-mono text-[10.5px] leading-[13px] text-muted-foreground";
export const exrValue =
  "ml-auto min-w-0 flex-1 truncate text-right text-xs leading-4 font-medium text-foreground tabular-nums";
export const exrFrom =
  "inline-flex shrink-0 items-center gap-1 rounded-[5px] px-1 py-0.5 text-[11px] leading-[13px] text-muted-foreground shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--ui-foreground)_8%,transparent)]";
export const exrMiniLogo = "inline-flex size-3 shrink-0 items-center justify-center [&_svg]:size-3";
export const exrDetailCard =
  "min-w-0 rounded-xl bg-card p-3 text-card-foreground shadow-sm ring-1 ring-border";
export const exrDetailHead = "flex min-w-0 items-center gap-1.5";
export const exrDetailValue =
  "m-0 mt-1.5 flex min-w-0 flex-wrap items-center gap-2 text-lg leading-6 font-medium tracking-tight break-words text-foreground";
export const exrLabel = "m-0 text-[11.5px] leading-4 text-muted-foreground";
export const exrTrail =
  "m-0 mt-1.5 grid list-none gap-2 rounded-lg bg-muted/50 p-2.5 shadow-[inset_0_0_0_0.5px_color-mix(in_srgb,var(--ui-foreground)_8%,transparent)]";
export const exrTrailItem =
  "grid min-w-0 grid-cols-[18px_minmax(0,1fr)] items-center gap-2 text-xs leading-4";
export const exrDot =
  "grid size-[18px] shrink-0 place-items-center rounded-[5px] bg-card text-muted-foreground shadow-xs ring-1 ring-border [&_svg]:size-3";
export const exrStep = "min-w-0 text-xs leading-4 break-words text-muted-foreground";
export const exrCall = "min-w-0 truncate font-mono text-[11px] leading-4 text-foreground";
export const exrActions =
  "mt-3 grid grid-cols-2 items-center gap-1.5 border-0 border-t border-solid border-border pt-2.5";
export const exrBtn =
  "inline-flex h-7 shrink-0 cursor-pointer appearance-none items-center justify-center gap-1 rounded-[7px] border-0 bg-card px-1 font-sans text-[11px] leading-4 font-medium whitespace-nowrap text-foreground shadow-sm ring-1 ring-border outline-none transition-colors duration-(--ui-duration-fast) hover:bg-muted focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring";
export const exrSaveBtn =
  "inline-flex h-7 shrink-0 cursor-pointer appearance-none items-center justify-center gap-1 rounded-[7px] border-0 bg-primary px-2.5 font-sans text-xs leading-4 font-medium text-primary-foreground outline-none transition-opacity duration-(--ui-duration-fast) hover:opacity-90 focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring focus-visible:ring-offset-card";
export const exrForm = "mt-3 grid min-w-0 gap-1.5";
export const exrInput =
  "exr-input h-8 w-full min-w-0 rounded-[7px] border-0 bg-card px-2.5 font-sans text-[13px] leading-5 text-foreground";
export const exrReasons = "flex flex-wrap gap-1.5";
export const exrReason =
  "exr-reason relative inline-flex h-7 items-center rounded-[7px] px-2.5 text-xs leading-4";
export const exrLesson =
  "m-0 mt-1 flex items-start gap-2 rounded-lg bg-muted/60 px-2.5 py-2 text-[11.5px] leading-4 text-muted-foreground";
export const exrFormFoot = "mt-1.5 flex items-center justify-end gap-1.5";
export const exrSaved =
  "m-0 inline-flex min-w-0 items-center gap-1.5 text-[11.5px] leading-4 font-medium";
export const exrPlaceholder =
  "grid min-h-28 min-w-0 place-items-center rounded-xl bg-card p-5 text-center text-xs leading-5 text-muted-foreground shadow-sm ring-1 ring-border";
export const exrCases =
  "mx-auto grid w-full max-w-[480px] min-w-0 gap-2.5 rounded-xl bg-card p-3 text-card-foreground shadow-sm ring-1 ring-border";
export const exrCasesHead = "flex items-center justify-between gap-2 px-0.5";
export const exrCasesTitle = "m-0 text-xs leading-4 font-semibold text-foreground";
export const exrCasesSub = "mt-0.5 block text-[11px] leading-4 text-muted-foreground";
export const exrCasesCount =
  "inline-flex h-5 min-w-5 shrink-0 items-center justify-center rounded-[5px] bg-muted px-1.5 text-[11px] leading-4 font-medium text-muted-foreground tabular-nums";
export const exrCasesList =
  "m-0 grid max-h-[176px] list-none gap-0 overflow-y-auto rounded-lg bg-muted/50 p-0.5 shadow-[inset_0_0_0_0.5px_color-mix(in_srgb,var(--ui-foreground)_8%,transparent)] outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring";
export const exrCaseRow =
  "grid min-h-9 min-w-0 grid-cols-[18px_minmax(0,1fr)_auto] items-center gap-2 rounded-md px-2 text-xs leading-4 text-muted-foreground";
export const exrCaseMain = "flex min-w-0 items-center gap-1.5 overflow-hidden";
export const exrCaseField = "shrink-0 font-mono text-[11px] leading-4 font-medium text-foreground";
export const exrCaseWrong = "exr-case-wrong min-w-0 truncate text-muted-foreground line-through";
export const exrCaseRight = "min-w-0 truncate font-medium text-foreground";
export const exrCaseMeta =
  "shrink-0 whitespace-nowrap text-[11px] leading-4 text-muted-foreground tabular-nums";
