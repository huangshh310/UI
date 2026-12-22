/**
 * DecisionTable 的样式定义。颜色通过主题 Token 派生，可选覆盖 --ui-dmnc-* 变量。
 */
export const decisionTableVariants =
  "@container relative box-border w-full min-w-0 rounded-2xl bg-card font-sans text-[13px] leading-5 text-card-foreground tabular-nums shadow-sm ring-1 ring-border [&_*]:box-border [--dt-blue:var(--ui-dmnc-blue,var(--ui-trail-strong))] [--dt-ok:var(--ui-dmnc-ok,var(--ui-success))] [--dt-warn:var(--ui-dmnc-warn,var(--ui-warning))] [--dt-bad:var(--ui-dmnc-bad,var(--ui-destructive))] [--dt-info:var(--ui-dmnc-info,var(--ui-info))]";

export const dmnHead = "flex min-h-9 flex-wrap items-center gap-2 px-4 pt-3";
export const dmnMark = "grid size-4 shrink-0 grid-cols-3 content-center justify-center gap-[1.5px]";
export const dmnPixelOn = "size-[3px] bg-(--dt-blue)";
export const dmnPixelOff = "size-[3px] opacity-0";
export const dmnName =
  "min-w-0 max-w-full truncate text-[13px] leading-5 font-medium text-card-foreground";
export const dmnVersion =
  "rounded-md bg-muted px-1.5 text-[11.5px] leading-5 text-muted-foreground";
export const dmnMeta = "ml-auto text-xs leading-5 whitespace-nowrap text-muted-foreground";
export const dmnPolicy =
  "inline-flex h-6 shrink-0 items-center gap-1.5 rounded-lg bg-card pr-2 pl-0.5 text-xs whitespace-nowrap text-muted-foreground shadow-xs ring-1 ring-border";
export const dmnPolicyCode =
  "grid size-[18px] place-items-center rounded-md bg-card-foreground font-sans text-[11px] leading-none font-semibold text-card";
export const dmnRequest =
  "mx-3.5 mt-2.5 flex flex-wrap items-center gap-x-4 gap-y-2 rounded-xl bg-foreground/[.025] px-3 py-2.5 ring-1 ring-border ring-inset dark:bg-foreground/[.04]";
export const dmnWho = "flex min-w-0 shrink-0 items-center gap-2.5";
export const dmnAvatar =
  "relative grid size-8 shrink-0 place-items-center overflow-hidden rounded-full bg-muted text-xs font-medium text-muted-foreground ring-1 ring-border";
export const dmnAvatarSmall = "size-[22px] text-[10px]";
export const dmnAvatarImage = "absolute inset-0 size-full object-cover";
export const dmnWhoText = "flex min-w-0 flex-col";
export const dmnRequestName = "truncate text-[13px] leading-4 font-medium text-card-foreground";
export const dmnSource = "flex min-w-0 items-center gap-1 text-xs leading-4 text-muted-foreground";
export const dmnSourceLogo =
  "inline-flex size-3.5 shrink-0 items-center justify-center text-(--dt-blue) [&_svg]:size-3.5";
export const dmnSourceText = "truncate";
export const dmnValues =
  "flex min-w-0 flex-1 flex-wrap items-center gap-1.5 @max-[520px]:basis-full";
export const dmnValue =
  "inline-flex h-[26px] min-w-0 items-center gap-1.5 rounded-lg bg-card px-2 text-xs leading-5 text-muted-foreground shadow-xs ring-1 ring-border transition-[background-color,box-shadow,color] duration-(--ui-duration-fast)";
export const dmnValueLabel = "shrink-0";
export const dmnValueText = "truncate font-medium text-card-foreground";
export const dmnFrame =
  "mx-3.5 mt-2.5 overflow-x-auto rounded-lg bg-card ring-1 ring-border/40 outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:-outline-offset-2 focus-visible:outline-ring";
export const dmnTable = "grid w-full";
export const dmnHeadRow =
  "sticky top-0 z-(--ui-z-sticky) grid min-h-[46px] items-stretch border-b border-border bg-card";
export const dmnCorner = "grid place-items-center text-[11px] font-semibold text-muted-foreground";
export const dmnTh =
  "flex min-w-0 flex-col justify-center gap-0.5 px-2.5 py-1.5 text-left leading-4";
export const dmnThLabel = "truncate text-[12.5px] font-medium text-card-foreground";
export const dmnThType = "truncate text-[11px] text-muted-foreground";
export const dmnRow =
  "group/row relative grid min-h-[40px] cursor-pointer items-stretch overflow-hidden border-t border-border/45 text-muted-foreground outline-none transition-[background-color] duration-(--ui-duration-fast) hover:bg-foreground/[.03] focus-visible:outline-2 focus-visible:outline-solid focus-visible:-outline-offset-2 focus-visible:outline-ring data-[state=now]:bg-(--dt-blue)/8 data-[state=hit]:bg-success/10 data-[state=skip]:bg-foreground/[.015]";
export const dmnNum = "grid place-items-center text-xs font-semibold tabular-nums";
export const dmnNumActive = "text-(--dt-blue)";
export const dmnNumHit = "text-(--dt-ok)";
export const dmnCell = "flex min-h-[40px] min-w-0 items-center gap-1.5 px-2.5 py-1.5 text-[13px]";
export const dmnCellDivider = "border-l border-border";
export const dmnNote = "m-0 line-clamp-2 min-w-0 text-xs leading-4 text-muted-foreground";
export const dmnExpr = "min-w-0 truncate text-[13px] text-card-foreground";
export const dmnAny = "text-muted-foreground";
export const dmnChips = "flex min-w-0 items-center gap-1 overflow-hidden";
export const dmnStrChip =
  "inline-flex h-5 max-w-[110px] shrink-0 truncate rounded-md bg-foreground/[.05] px-1.5 text-[11.5px] leading-5 text-card-foreground dark:bg-foreground/[.07]";
export const dmnResult =
  "ml-auto inline-flex size-4 shrink-0 items-center justify-center rounded-sm";
export const dmnResultYes = "bg-success/15 text-success";
export const dmnResultNo = "bg-destructive/12 text-destructive";
export const dmnResultUnknown = "bg-warning/15 text-warning";
export const dmnOut = "inline-flex h-6 min-w-0 max-w-full items-center gap-1.5 text-xs font-medium";
export const dmnOutTone = "rounded-md px-2";
export const dmnOutTones = {
  ok: "bg-success/15 text-success",
  warn: "bg-warning/15 text-warning",
  bad: "bg-destructive/12 text-destructive",
  info: "bg-info/12 text-info",
};
export const dmnOutPlain = "text-card-foreground";
export const dmnOutLogo =
  "inline-flex size-4 shrink-0 items-center justify-center [&_svg]:size-3.5";
export const dmnOutText = "min-w-0 truncate";
export const dmnFoot =
  "mt-3 flex min-h-11 flex-wrap items-center justify-between gap-x-3 gap-y-1.5 border-t border-border px-3.5 py-2";
export const dmnResultArea = "flex min-w-0 flex-1 items-center";
export const dmnDecided = "flex min-w-0 flex-wrap items-center gap-1.5";
export const dmnQuiet = "text-xs leading-5 text-muted-foreground";
export const dmnArrow = "text-muted-foreground";
export const dmnDivider = "h-3 w-px shrink-0 bg-border";
export const dmnHistory = "flex shrink-0 items-center gap-1.5";
export const dmnFaceButton =
  "grid size-7 cursor-pointer appearance-none place-items-center rounded-full border-0 bg-transparent p-0 font-sans outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring focus-visible:ring-offset-1 focus-visible:ring-offset-card";
export const dmnFaceCurrent = "ring-2 ring-(--dt-blue) ring-offset-1 ring-offset-card";
export const dmnFaceStatic = "grid size-7 place-items-center";
export const dmnPopover =
  "absolute z-(--ui-z-popover) grid w-[340px] max-w-[calc(100%-16px)] gap-2 rounded-xl bg-popover p-3 text-[13px] leading-5 text-popover-foreground shadow-lg ring-1 ring-border";
export const dmnPopHead = "flex items-center justify-between gap-2";
export const dmnPopTitle = "text-[13px] font-medium text-popover-foreground";
export const dmnPopTag = "rounded-md px-1.5 py-0.5 text-[11px] leading-4 font-medium";
export const dmnPopTagHit = "bg-success/15 text-success";
export const dmnPopTagMiss = "bg-muted text-muted-foreground";
export const dmnWhyList = "m-0 grid list-none gap-1.5 p-0";
export const dmnWhyRow =
  "grid grid-cols-[minmax(0,72px)_minmax(0,1fr)_auto] items-start gap-2 text-xs leading-5";
export const dmnWhyLabel = "truncate text-muted-foreground";
export const dmnWhyTest = "flex min-w-0 flex-wrap items-center gap-1.5";
export const dmnWhyValue = "font-medium text-card-foreground";
export const dmnWhyExpr =
  "rounded-sm bg-foreground/[.05] px-1.5 py-px text-[11.5px] leading-4 text-muted-foreground dark:bg-foreground/[.07]";
export const dmnPopNote = "m-0 border-t border-border pt-2 text-xs leading-4 text-muted-foreground";
export const dmnEmpty = "grid place-items-center gap-1 px-4 py-10 text-center";
export const dmnEmptyTitle = "text-[13px] font-medium text-card-foreground";
export const dmnEmptyHint = "text-xs text-muted-foreground";
export const dmnSrOnly = "sr-only";

/** 状态着色、容器响应与关键帧动画；所有时长取自 --ui-duration-*。 */
export const decisionTableStyle = `
[data-slot=decision-table] [data-grid-row] { grid-template-columns: var(--dt-cols); }
[data-slot=decision-table] [data-grid-table] { min-width: var(--dt-min-full); }
[data-slot=decision-table] [data-live] {
  background: color-mix(in srgb, var(--dt-blue) 10%, var(--ui-card, var(--card)));
  box-shadow: inset 0 0 0 1px color-mix(in srgb, var(--dt-blue) 45%, transparent);
  color: var(--dt-blue);
}
[data-slot=decision-table] [data-live] b { color: var(--dt-blue); }
[data-slot=decision-table] [data-sweep] {
  position: absolute;
  inset: 0;
  pointer-events: none;
  background: linear-gradient(100deg, transparent 25%, color-mix(in srgb, var(--dt-ok) 24%, transparent) 50%, transparent 75%);
  transform: translateX(-120%);
}
@container (width < 800px) {
  [data-slot=decision-table] [data-col=note] { display: none; }
  [data-slot=decision-table] [data-grid-row] { grid-template-columns: var(--dt-cols-compact); }
  [data-slot=decision-table] [data-grid-table] { min-width: var(--dt-min-compact); }
}
@media (prefers-reduced-motion: no-preference) {
  @keyframes matt-dmn-twinkle { 50% { opacity: .25; } }
  @keyframes matt-dmn-sweep { from { transform: translateX(-120%); } to { transform: translateX(120%); } }
  @keyframes matt-dmn-pop { from { opacity: 0; transform: translateY(2px) scale(.95); } }
  @keyframes matt-dmn-cell { from { opacity: 0; transform: scale(.6); } }
  @keyframes matt-dmn-detail { from { opacity: 0; transform: translateY(-3px); } }
  @keyframes matt-dmn-enter { from { opacity: 0; transform: translateY(3px); } }
  [data-slot=decision-table][data-state=checking] [data-pixel][data-on] {
    animation: matt-dmn-twinkle calc(2 * var(--ui-duration-slow)) var(--ui-ease-in-out) infinite;
  }
  [data-slot=decision-table] [data-sweep] {
    animation: matt-dmn-sweep calc(2 * var(--ui-duration-slow)) var(--ui-ease-out) both;
  }
  [data-slot=decision-table] [data-result-in] {
    animation: matt-dmn-cell var(--ui-duration-fast) var(--ui-ease-out) both;
  }
  [data-slot=decision-table] [data-out-pop] {
    animation: matt-dmn-pop var(--ui-duration-normal) var(--ui-ease-out) both;
  }
  [data-slot=decision-table] [data-detail-card] {
    animation: matt-dmn-detail var(--ui-duration-fast) var(--ui-ease-out) both;
  }
  [data-slot=decision-table] [data-empty-enter] {
    animation: matt-dmn-enter var(--ui-duration-normal) var(--ui-ease-out) both;
  }
}
`;
