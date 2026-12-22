import type { ModelPickerEffort, ModelPickerSurface } from "./model-picker.types.js";

export const EFFORT_MULTIPLIERS: Record<ModelPickerEffort, number> = {
  low: 1.6,
  medium: 2.5,
  high: 4,
};

export const EFFORT_OPTIONS: readonly { value: ModelPickerEffort; label: string }[] = [
  { value: "low", label: "低" },
  { value: "medium", label: "中" },
  { value: "high", label: "高" },
];

export const RATING_SEGMENTS = [0, 1, 2, 3, 4] as const;

export const modelPickerSurfaceStyles: Record<
  ModelPickerSurface,
  {
    trigger: string;
    triggerOpen: string;
    triggerIcon: string;
    triggerThinking: string;
    panelShell: string;
    panelCard: string;
    tabsBar: string;
    tabsTrack: string;
    tabActive: string;
    tabIdle: string;
    sectionHeader: string;
    header: string;
    headerText: string;
    option: string;
    optionPreview: string;
    optionIcon: string;
    modelBadge: string;
    checkIcon: string;
    barSegmentBase: string;
    barFilledActive: string;
    barFilledIdle: string;
    barEmpty: string;
    divider: string;
    switchTrackBase: string;
    switchTrackOn: string;
    switchTrackOff: string;
    switchThumb: string;
    effortGroup: string;
    effortIndicator: string;
    effortOptionActive: string;
    effortOptionIdle: string;
    footer: string;
  }
> = {
  clean: {
    trigger:
      "m-0 inline-flex cursor-pointer appearance-none items-center gap-1.5 rounded-md border-0 bg-transparent px-1.5 font-sans text-xs font-medium text-foreground outline-none transition-colors duration-(--ui-duration-fast) hover:bg-muted focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring disabled:pointer-events-none disabled:opacity-45",
    triggerOpen: "bg-muted",
    triggerIcon:
      "inline-flex shrink-0 items-center justify-center bg-card font-sans text-[10px] font-semibold text-foreground",
    triggerThinking: "text-trail-strong",
    panelShell: "bg-popover text-popover-foreground",
    panelCard: "flex flex-col",
    tabsBar: "border-b border-border px-2 py-1.5",
    tabsTrack: "flex items-center gap-1 overflow-x-auto",
    tabActive:
      "inline-flex shrink-0 cursor-pointer items-center gap-1.5 rounded-md border-0 bg-muted px-2 font-sans text-xs font-medium text-foreground outline-none transition-colors duration-(--ui-duration-fast) focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring",
    tabIdle:
      "inline-flex shrink-0 cursor-pointer items-center gap-1.5 rounded-md border-0 bg-transparent px-2 font-sans text-xs font-medium text-muted-foreground outline-none transition-colors duration-(--ui-duration-fast) hover:bg-muted/60 hover:text-foreground focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring",
    sectionHeader:
      "flex items-center justify-between gap-2 px-2 pt-2 pb-1 text-[11px] font-medium text-muted-foreground",
    header: "flex items-center justify-between px-3 pt-2.5 pb-1",
    headerText: "text-[10px] font-medium tracking-wider uppercase text-muted-foreground",
    option:
      "relative flex cursor-pointer items-center justify-between gap-2 rounded-md px-2 py-1.5 transition-colors duration-(--ui-duration-fast)",
    optionPreview: "bg-muted",
    optionIcon:
      "inline-flex shrink-0 items-center justify-center bg-card font-sans text-[11px] font-semibold text-foreground",
    modelBadge:
      "inline-flex shrink-0 items-center rounded bg-muted px-1 py-0.5 text-[10px] font-medium leading-none text-muted-foreground",
    checkIcon: "text-trail-strong",
    barSegmentBase: "h-1 rounded-xs",
    barFilledActive: "bg-trail",
    barFilledIdle: "bg-muted-foreground/35",
    barEmpty: "bg-muted-foreground/15",
    divider: "h-px bg-border",
    switchTrackBase:
      "relative inline-flex shrink-0 cursor-pointer items-center border-0 p-0.5 outline-none transition-colors duration-(--ui-duration-fast) focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring",
    switchTrackOn: "bg-trail",
    switchTrackOff: "bg-muted-foreground/25",
    switchThumb:
      "pointer-events-none block bg-white shadow-2xs transition-transform duration-(--ui-duration-fast)",
    effortGroup: "relative inline-flex items-center gap-1 rounded-md p-0.5",
    effortIndicator:
      "pointer-events-none absolute top-0.5 bottom-0.5 rounded-sm bg-muted ring-1 ring-border transition-[left,width] duration-(--ui-duration-normal)",
    effortOptionActive: "text-foreground",
    effortOptionIdle: "text-muted-foreground hover:text-foreground",
    footer:
      "flex min-h-9 items-center justify-between gap-2 border-t border-border px-3 py-1.5 text-xs",
  },
  classic: {
    trigger:
      "m-0 inline-flex cursor-pointer appearance-none items-center gap-1.5 rounded-full border-0 bg-muted px-2.5 font-sans text-xs font-medium text-foreground ring-1 ring-border outline-none transition-colors duration-(--ui-duration-fast) hover:bg-accent focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring disabled:pointer-events-none disabled:opacity-45",
    triggerOpen: "bg-accent",
    triggerIcon:
      "inline-flex shrink-0 items-center justify-center bg-card font-sans text-[10px] font-semibold text-foreground ring-1 ring-border",
    triggerThinking: "text-foreground",
    panelShell: "bg-muted p-1 text-popover-foreground ring-1 ring-border",
    panelCard: "flex flex-col rounded-2xl bg-popover ring-1 ring-border shadow-2xs",
    tabsBar: "px-2 pt-2 pb-1",
    tabsTrack: "flex items-center gap-1 overflow-x-auto rounded-full bg-muted p-0.5",
    tabActive:
      "inline-flex shrink-0 cursor-pointer items-center gap-1.5 rounded-full border-0 bg-card px-2.5 font-sans text-xs font-medium text-foreground ring-1 ring-border shadow-2xs outline-none transition-colors duration-(--ui-duration-fast) focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring",
    tabIdle:
      "inline-flex shrink-0 cursor-pointer items-center gap-1.5 rounded-full border-0 bg-transparent px-2.5 font-sans text-xs font-medium text-muted-foreground outline-none transition-colors duration-(--ui-duration-fast) hover:text-foreground focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring",
    sectionHeader:
      "flex items-center justify-between gap-2 px-2 pt-2 pb-1 text-[11px] font-medium text-muted-foreground",
    header: "flex items-center justify-between px-3 pt-2.5 pb-1",
    headerText: "text-[11px] font-medium text-muted-foreground",
    option:
      "relative flex cursor-pointer items-center justify-between gap-2 rounded-xl px-2 py-1.5 transition-colors duration-(--ui-duration-fast)",
    optionPreview: "bg-muted",
    optionIcon:
      "inline-flex shrink-0 items-center justify-center bg-card font-sans text-[11px] font-semibold text-foreground ring-1 ring-border shadow-2xs",
    modelBadge:
      "inline-flex shrink-0 items-center rounded-full bg-muted px-1.5 py-0.5 text-[10px] font-medium leading-none text-muted-foreground",
    checkIcon: "text-foreground",
    barSegmentBase: "h-1 rounded-full",
    barFilledActive: "bg-foreground",
    barFilledIdle: "bg-muted-foreground/35",
    barEmpty: "bg-muted-foreground/15",
    divider: "mx-2 h-px bg-border",
    switchTrackBase:
      "relative inline-flex shrink-0 cursor-pointer items-center rounded-full border-0 p-0.5 outline-none transition-colors duration-(--ui-duration-fast) focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring",
    switchTrackOn: "bg-foreground",
    switchTrackOff: "bg-muted-foreground/25",
    switchThumb:
      "pointer-events-none block rounded-full bg-background shadow-2xs transition-transform duration-(--ui-duration-fast)",
    effortGroup: "relative inline-flex items-center gap-1 rounded-full bg-muted p-0.5",
    effortIndicator:
      "pointer-events-none absolute top-0.5 bottom-0.5 rounded-full bg-card ring-1 ring-border shadow-2xs transition-[left,width] duration-(--ui-duration-normal)",
    effortOptionActive: "text-foreground",
    effortOptionIdle: "text-muted-foreground hover:text-foreground",
    footer: "flex min-h-9 items-center justify-between gap-2 px-3 py-1.5 text-xs",
  },
};

export const modelPickerMotion = `
[data-slot="model-picker"] { font-size: 13px; line-height: 20px; }
[data-slot="model-picker-trigger"] { height: 28px; font-size: 13px; line-height: 20px; }
[data-slot="model-picker"][data-surface="classic"] [data-slot="model-picker-trigger"] { height: 30px; }
[data-slot="model-picker-trigger"] [data-slot="model-picker-badge"] {
  width: 18px; height: 18px; border-radius: 5px;
  box-shadow: 0 0 0 0.5px rgba(19,20,24,0.12), 0 1px 1px -1px rgba(19,20,24,0.12);
}
[data-slot="model-picker-option"] { min-height: 44px; transition: background-color var(--ui-duration-fast), opacity var(--ui-duration-fast); }
[data-slot="model-picker-option"] [data-slot="model-picker-badge"] {
  width: 20px; height: 20px; border-radius: 5px;
  box-shadow: 0 0 0 0.5px rgba(19,20,24,0.12), 0 1px 1px -1px rgba(19,20,24,0.12);
}
[data-slot="model-picker"][data-surface="classic"] [data-slot="model-picker-option"] [data-slot="model-picker-badge"] {
  width: 22px; height: 22px; border-radius: 6px;
}
.dark [data-slot="model-picker-badge"],
[data-theme="dark"] [data-slot="model-picker-badge"] {
  box-shadow: 0 0 0 0.5px rgba(255,255,255,0.14), 0 1px 1px -1px rgba(0,0,0,0.4);
}
[data-slot="model-picker-metrics"] { width: 136px; flex-shrink: 0; }
[data-slot="model-picker-tabs"] {
  display: flex;
  align-items: center;
  gap: 4px;
  overflow-x: auto;
  overscroll-behavior-x: contain;
  scrollbar-width: none;
}
[data-slot="model-picker-tabs"]::-webkit-scrollbar { display: none; }
[data-slot="model-picker-tab"] { height: 24px; white-space: nowrap; }
[data-slot="model-picker-tab-scroll"] {
  position: absolute;
  top: 0;
  bottom: 0;
  z-index: 2;
  display: inline-flex;
  align-items: center;
  width: 24px;
  border: 0;
  padding: 0;
  cursor: pointer;
}
[data-slot="model-picker-tab-scroll"][data-dir="left"] {
  left: 0;
  justify-content: flex-start;
  background: linear-gradient(90deg, var(--ui-popover) 60%, transparent);
}
[data-slot="model-picker-tab-scroll"][data-dir="right"] {
  right: 0;
  justify-content: flex-end;
  background: linear-gradient(270deg, var(--ui-popover) 60%, transparent);
}
[data-slot="model-picker"][data-surface="classic"] [data-slot="model-picker-tab-scroll"][data-dir="left"] {
  background: linear-gradient(90deg, var(--ui-muted) 60%, transparent);
  border-radius: 9999px 0 0 9999px;
}
[data-slot="model-picker"][data-surface="classic"] [data-slot="model-picker-tab-scroll"][data-dir="right"] {
  background: linear-gradient(270deg, var(--ui-muted) 60%, transparent);
  border-radius: 0 9999px 9999px 0;
}
[data-slot="model-picker-list"][data-scrollable="true"] { max-height: 268px; overflow-y: auto; }
[data-slot="model-picker-panel"] {
  --mp-ease: cubic-bezier(0.32, 0.72, 0.24, 1);
  position: absolute;
  z-index: var(--ui-z-popover, 500);
  width: min(320px, calc(100vw - 32px));
  container-type: inline-size;
  border-radius: 10px;
  box-shadow: 0 0 0 0.5px rgba(19,20,24,0.08), 0 12px 28px -10px rgba(19,20,24,0.16), 0 1px 2px 0 rgba(19,20,24,0.05);
  transition: opacity 180ms var(--mp-ease), transform 220ms var(--mp-ease), visibility 220ms var(--mp-ease);
}
[data-slot="model-picker-panel"][data-grouped="true"] { width: min(352px, calc(100vw - 32px)); }
[data-slot="model-picker"][data-surface="classic"] [data-slot="model-picker-panel"] {
  border-radius: 20px;
  box-shadow: 0 14px 30px -10px rgba(19,20,24,0.18), 0 2px 4px 0 rgba(19,20,24,0.06);
}
.dark [data-slot="model-picker-panel"],
[data-theme="dark"] [data-slot="model-picker-panel"] {
  box-shadow: 0 0 0 0.5px rgba(255,255,255,0.12), 0 12px 28px -10px rgba(0,0,0,0.6), 0 1px 2px 0 rgba(0,0,0,0.4);
}
[data-slot="model-picker-panel"][data-side="bottom"] { top: calc(100% + 6px); }
[data-slot="model-picker-panel"][data-side="top"] { bottom: calc(100% + 6px); }
[data-slot="model-picker-panel"][data-align="start"] { left: 0; }
[data-slot="model-picker-panel"][data-align="end"] { right: 0; }
[data-slot="model-picker-panel"][data-side="bottom"][data-align="start"] { transform-origin: top left; }
[data-slot="model-picker-panel"][data-side="bottom"][data-align="end"] { transform-origin: top right; }
[data-slot="model-picker-panel"][data-side="top"][data-align="start"] { transform-origin: bottom left; }
[data-slot="model-picker-panel"][data-side="top"][data-align="end"] { transform-origin: bottom right; }
[data-slot="model-picker-panel"][data-open="false"] { opacity: 0; visibility: hidden; pointer-events: none; }
[data-slot="model-picker-panel"][data-side="bottom"][data-open="false"] { transform: translate3d(var(--mp-shift-x, 0px), -4px, 0) scale(0.96); }
[data-slot="model-picker-panel"][data-side="top"][data-open="false"] { transform: translate3d(var(--mp-shift-x, 0px), 4px, 0) scale(0.96); }
[data-slot="model-picker-panel"][data-open="true"] { opacity: 1; visibility: visible; transform: translate3d(var(--mp-shift-x, 0px), 0, 0) scale(1); }
[data-slot="model-picker-option"][data-dimmed="true"] { opacity: 0.55; }
[data-slot="model-picker-switch"] { width: 26px; height: 16px; border-radius: 5px; }
[data-slot="model-picker-switch-thumb"] { width: 12px; height: 12px; border-radius: 3.5px; }
[data-slot="model-picker-switch"][aria-checked="true"] [data-slot="model-picker-switch-thumb"] { transform: translateX(10px); }
[data-slot="model-picker"][data-surface="classic"] [data-slot="model-picker-switch"] { width: 28px; border-radius: 9999px; }
[data-slot="model-picker"][data-surface="classic"] [data-slot="model-picker-switch-thumb"] { border-radius: 9999px; }
[data-slot="model-picker"][data-surface="classic"] [data-slot="model-picker-switch"][aria-checked="true"] [data-slot="model-picker-switch-thumb"] { transform: translateX(12px); }
[data-slot="model-picker-effort-row"] { padding: 2px 10px 2px 34px; min-height: 32px; }
[data-slot="model-picker-effort-btn"] { height: 22px; font-size: 12px; }
[data-slot="model-picker-kbd"] { min-width: 20px; height: 20px; border-radius: 5px; font-size: 11px; line-height: 16px; }
[data-slot="model-picker-effort-wrap"] {
  display: grid;
  transition: grid-template-rows 360ms cubic-bezier(0.32, 0.72, 0.24, 1), opacity 240ms cubic-bezier(0.32, 0.72, 0.24, 1);
}
[data-slot="model-picker-effort-wrap"][data-open="true"] { grid-template-rows: 1fr; opacity: 1; }
[data-slot="model-picker-effort-wrap"][data-open="false"] { grid-template-rows: 0fr; opacity: 0; }
@container (max-width: 300px) {
  [data-slot="model-picker-option"] [data-slot="model-picker-badge"],
  [data-slot="model-picker-kbd-group"] { display: none; }
}
@media (pointer: coarse) {
  [data-slot="model-picker-trigger"] { height: 34px; }
  [data-slot="model-picker-tab"] { height: 30px; }
  [data-slot="model-picker-option"] { min-height: 52px; }
  [data-slot="model-picker-switch-row"],
  [data-slot="model-picker-effort-row"] { min-height: 40px; }
  [data-slot="model-picker-effort-btn"] { height: 30px; }
  [data-slot="model-picker-kbd-group"] { display: none; }
}
@media (prefers-reduced-motion: no-preference) {
  @keyframes matt-mp-bar-pop { 0% { transform: scaleY(1); } 45% { transform: scaleY(1.6); } 100% { transform: scaleY(1); } }
  @keyframes matt-mp-swap { from { opacity: 0.25; filter: blur(2px); } to { opacity: 1; filter: blur(0); } }
  [data-slot="model-picker-seg"][data-animate="true"] { animation: matt-mp-bar-pop 280ms cubic-bezier(0.32, 0.72, 0.24, 1) both; }
  [data-slot="model-picker-swap"] { animation: matt-mp-swap 240ms cubic-bezier(0.32, 0.72, 0.24, 1); }
}
@media (prefers-reduced-motion: reduce) {
  [data-slot="model-picker-panel"],
  [data-slot="model-picker-effort-wrap"] { transition: none; }
}`;
