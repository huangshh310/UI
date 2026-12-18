// 本文件由 scripts/generate-registry.mjs 从组件源码生成，请勿手工修改。
"use client";

import { cn } from "@/lib/utils";
import { Check, ChevronDown, ChevronLeft, ChevronRight, Globe, Lightbulb } from "lucide-react";
import {
  type CSSProperties,
  type ComponentProps,
  type KeyboardEvent,
  type ReactNode,
  type RefObject,
  useCallback,
  useEffect,
  useId,
  useRef,
  useState,
} from "react";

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
      "m-0 inline-flex cursor-pointer appearance-none items-center gap-1.5 rounded-md border-0 bg-transparent px-1.5 font-sans text-xs font-medium text-foreground outline-none transition-colors duration-(--ui-duration-fast) hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring disabled:pointer-events-none disabled:opacity-45",
    triggerOpen: "bg-muted",
    triggerIcon:
      "inline-flex shrink-0 items-center justify-center bg-card font-sans text-[10px] font-semibold text-foreground",
    triggerThinking: "text-trail-strong",
    panelShell: "bg-popover text-popover-foreground",
    panelCard: "flex flex-col",
    tabsBar: "border-b border-border px-2 py-1.5",
    tabsTrack: "flex items-center gap-1 overflow-x-auto",
    tabActive:
      "inline-flex shrink-0 cursor-pointer items-center gap-1.5 rounded-md border-0 bg-muted px-2 font-sans text-xs font-medium text-foreground outline-none transition-colors duration-(--ui-duration-fast) focus-visible:ring-2 focus-visible:ring-ring",
    tabIdle:
      "inline-flex shrink-0 cursor-pointer items-center gap-1.5 rounded-md border-0 bg-transparent px-2 font-sans text-xs font-medium text-muted-foreground outline-none transition-colors duration-(--ui-duration-fast) hover:bg-muted/60 hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring",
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
      "relative inline-flex shrink-0 cursor-pointer items-center border-0 p-0.5 outline-none transition-colors duration-(--ui-duration-fast) focus-visible:ring-2 focus-visible:ring-ring",
    switchTrackOn: "bg-trail",
    switchTrackOff: "bg-muted-foreground/25",
    switchThumb:
      "pointer-events-none block bg-white shadow-2xs transition-transform duration-(--ui-duration-fast)",
    effortGroup: "relative inline-flex items-center gap-1 rounded-md p-0.5",
    effortIndicator:
      "pointer-events-none absolute top-0.5 bottom-0.5 rounded-sm bg-muted ring-1 ring-border transition-[left,width] duration-200",
    effortOptionActive: "text-foreground",
    effortOptionIdle: "text-muted-foreground hover:text-foreground",
    footer:
      "flex min-h-9 items-center justify-between gap-2 border-t border-border px-3 py-1.5 text-xs",
  },
  classic: {
    trigger:
      "m-0 inline-flex cursor-pointer appearance-none items-center gap-1.5 rounded-full border-0 bg-muted px-2.5 font-sans text-xs font-medium text-foreground ring-1 ring-border outline-none transition-colors duration-(--ui-duration-fast) hover:bg-accent focus-visible:ring-2 focus-visible:ring-ring disabled:pointer-events-none disabled:opacity-45",
    triggerOpen: "bg-accent",
    triggerIcon:
      "inline-flex shrink-0 items-center justify-center bg-card font-sans text-[10px] font-semibold text-foreground ring-1 ring-border",
    triggerThinking: "text-foreground",
    panelShell: "bg-muted p-1 text-popover-foreground ring-1 ring-border",
    panelCard: "flex flex-col rounded-2xl bg-popover ring-1 ring-border shadow-2xs",
    tabsBar: "px-2 pt-2 pb-1",
    tabsTrack: "flex items-center gap-1 overflow-x-auto rounded-full bg-muted p-0.5",
    tabActive:
      "inline-flex shrink-0 cursor-pointer items-center gap-1.5 rounded-full border-0 bg-card px-2.5 font-sans text-xs font-medium text-foreground ring-1 ring-border shadow-2xs outline-none transition-colors duration-(--ui-duration-fast) focus-visible:ring-2 focus-visible:ring-ring",
    tabIdle:
      "inline-flex shrink-0 cursor-pointer items-center gap-1.5 rounded-full border-0 bg-transparent px-2.5 font-sans text-xs font-medium text-muted-foreground outline-none transition-colors duration-(--ui-duration-fast) hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring",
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
      "relative inline-flex shrink-0 cursor-pointer items-center rounded-full border-0 p-0.5 outline-none transition-colors duration-(--ui-duration-fast) focus-visible:ring-2 focus-visible:ring-ring",
    switchTrackOn: "bg-foreground",
    switchTrackOff: "bg-muted-foreground/25",
    switchThumb:
      "pointer-events-none block rounded-full bg-background shadow-2xs transition-transform duration-(--ui-duration-fast)",
    effortGroup: "relative inline-flex items-center gap-1 rounded-full bg-muted p-0.5",
    effortIndicator:
      "pointer-events-none absolute top-0.5 bottom-0.5 rounded-full bg-card ring-1 ring-border shadow-2xs transition-[left,width] duration-200",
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
export type ModelPickerEffort = "low" | "medium" | "high";

export type ModelPickerSurface = "clean" | "classic";

export type ModelPickerAlign = "start" | "end";

export type ModelPickerSide = "bottom" | "top";

export type ModelPickerGroupLayout = "tabs" | "sections";

export interface PickerGroup {
  id: string;
  label: string;
  icon?: ReactNode;
  meta?: string;
}

export interface PickerModel {
  id: string;
  name: string;
  description?: string;
  icon?: ReactNode;
  group?: string;
  groupLabel?: string;
  badge?: string;
  speed?: number;
  quality?: number;
  cost?: number;
  latencyMs?: number;
  pricePerM?: number;
}

export interface ModelPickerProps extends Omit<ComponentProps<"div">, "onChange" | "defaultValue"> {
  models: readonly PickerModel[];
  groups?: readonly PickerGroup[];
  groupLayout?: ModelPickerGroupLayout;
  showAllGroup?: boolean;
  activeGroup?: string;
  defaultActiveGroup?: string;
  onActiveGroupChange?: (groupId: string) => void;
  showGroupInTrigger?: boolean;
  value?: string;
  defaultValue?: string;
  onChange?: (id: string) => void;
  thinking?: boolean;
  defaultThinking?: boolean;
  onThinkingChange?: (on: boolean) => void;
  effort?: ModelPickerEffort;
  defaultEffort?: ModelPickerEffort;
  onEffortChange?: (effort: ModelPickerEffort) => void;
  webSearch?: boolean;
  defaultWebSearch?: boolean;
  onWebSearchChange?: (on: boolean) => void;
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  showThinking?: boolean;
  showWebSearch?: boolean;
  surface?: ModelPickerSurface;
  align?: ModelPickerAlign;
  side?: ModelPickerSide;
  currencySymbol?: string;
  disabled?: boolean;
}
interface PickerSwitchRowProps {
  icon: ReactNode;
  label: string;
  checked: boolean;
  surface: ModelPickerSurface;
  onToggle: () => void;
}

interface EffortOptionButtonProps {
  label: string;
  checked: boolean;
  hasIndicator: boolean;
  surface: ModelPickerSurface;
  buttonRef: (node: HTMLButtonElement | null) => void;
  onSelect: () => void;
  onKeyDown: (event: KeyboardEvent<HTMLButtonElement>) => void;
}

interface EffortRadioGroupProps {
  open: boolean;
  value: ModelPickerEffort;
  surface: ModelPickerSurface;
  onChange: (next: ModelPickerEffort) => void;
}

interface PickerFooterProps {
  model: PickerModel | undefined;
  thinking: boolean;
  effort: ModelPickerEffort;
  currencySymbol: string;
  surface: ModelPickerSurface;
}

function resolveNextEffortIndex(key: string, index: number, total: number): number {
  if (key === "ArrowRight" || key === "ArrowDown") return (index + 1) % total;
  if (key === "ArrowLeft" || key === "ArrowUp") return (index - 1 + total) % total;
  if (key === "Home") return 0;
  if (key === "End") return total - 1;
  return -1;
}

function PickerSwitchRow(props: PickerSwitchRowProps) {
  const { icon, label, checked, surface, onToggle } = props;
  const styles = modelPickerSurfaceStyles[surface];

  return (
    <div
      data-slot="model-picker-switch-row"
      className="flex min-h-8 items-center justify-between gap-2 px-2.5 py-0.5"
    >
      <div className="flex min-w-0 items-center gap-2 text-[13px] font-normal text-foreground">
        <span
          aria-hidden="true"
          className="inline-flex size-4 shrink-0 items-center justify-center text-muted-foreground"
        >
          {icon}
        </span>
        <span className="truncate">{label}</span>
      </div>
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        aria-label={label}
        data-slot="model-picker-switch"
        onClick={onToggle}
        className={cn(
          styles.switchTrackBase,
          checked ? styles.switchTrackOn : styles.switchTrackOff,
        )}
      >
        <span
          aria-hidden="true"
          data-slot="model-picker-switch-thumb"
          className={styles.switchThumb}
        />
      </button>
    </div>
  );
}

function EffortOptionButton(props: EffortOptionButtonProps) {
  const { label, checked, hasIndicator, surface, buttonRef, onSelect, onKeyDown } = props;
  const styles = modelPickerSurfaceStyles[surface];
  return (
    <button
      // oxlint-disable-next-line jsx-a11y/prefer-tag-over-role -- 分段滑块使用 button[role=radio] 以支持单 Tab 停靠点与滑动指示条
      role="radio"
      ref={buttonRef}
      type="button"
      aria-checked={checked}
      tabIndex={checked ? 0 : -1}
      data-slot="model-picker-effort-btn"
      onClick={onSelect}
      onKeyDown={onKeyDown}
      className={cn(
        "relative z-10 m-0 inline-flex cursor-pointer appearance-none items-center justify-center rounded-sm border-0 bg-transparent px-2 font-sans font-medium outline-none transition-colors duration-(--ui-duration-fast) focus-visible:ring-2 focus-visible:ring-ring",
        checked ? styles.effortOptionActive : styles.effortOptionIdle,
        checked && !hasIndicator && "bg-muted ring-1 ring-border",
      )}
    >
      {label}
    </button>
  );
}

function handleEffortArrowKey(
  event: KeyboardEvent<HTMLButtonElement>,
  index: number,
  onChange: (next: ModelPickerEffort) => void,
  btnRefs: React.RefObject<(HTMLButtonElement | null)[]>,
) {
  const nextIndex = resolveNextEffortIndex(event.key, index, EFFORT_OPTIONS.length);
  const nextOption = nextIndex >= 0 ? EFFORT_OPTIONS[nextIndex] : undefined;
  if (!nextOption) return;
  event.preventDefault();
  onChange(nextOption.value);
  btnRefs.current[nextIndex]?.focus();
}

function EffortRadioGroup({ open, value, surface, onChange }: EffortRadioGroupProps) {
  const styles = modelPickerSurfaceStyles[surface];
  const btnRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const [indicator, setIndicator] = useState({ left: 0, width: 0 });
  const activeIndex = EFFORT_OPTIONS.findIndex((item) => item.value === value);

  useEffect(() => {
    const activeBtn = open ? btnRefs.current[activeIndex] : null;
    if (activeBtn) setIndicator({ left: activeBtn.offsetLeft, width: activeBtn.offsetWidth });
  }, [activeIndex, open]);

  return (
    <div data-slot="model-picker-effort-wrap" data-open={open ? "true" : "false"} inert={!open}>
      <div className="overflow-hidden">
        <div
          data-slot="model-picker-effort-row"
          className="flex items-center justify-between gap-2"
        >
          <span className="text-xs text-muted-foreground">推理强度</span>
          <div role="radiogroup" aria-label="推理强度" className={styles.effortGroup}>
            {indicator.width > 0 && (
              <span
                aria-hidden="true"
                className={styles.effortIndicator}
                style={{ left: `${indicator.left}px`, width: `${indicator.width}px` }}
              />
            )}
            {EFFORT_OPTIONS.map((option, index) => (
              <EffortOptionButton
                key={option.value}
                label={option.label}
                checked={option.value === value}
                hasIndicator={indicator.width > 0}
                surface={surface}
                buttonRef={(node) => {
                  btnRefs.current[index] = node;
                }}
                onSelect={() => onChange(option.value)}
                onKeyDown={(event) => handleEffortArrowKey(event, index, onChange, btnRefs)}
              />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

function FooterSummaryContent(props: {
  latencyText: string | null;
  priceText: string | null;
  fallback: string;
  swapKey: string;
}) {
  const { latencyText, priceText, fallback, swapKey } = props;
  if (!latencyText && !priceText) {
    return (
      <span key={swapKey} data-slot="model-picker-swap">
        {fallback}
      </span>
    );
  }
  return (
    <span
      key={swapKey}
      data-slot="model-picker-swap"
      className="inline-flex flex-wrap items-center gap-1"
    >
      {latencyText && (
        <>
          <span className="font-medium text-foreground">{latencyText}</span>
          <span>首字</span>
        </>
      )}
      {latencyText && priceText && <span aria-hidden="true">·</span>}
      {priceText && (
        <>
          <span className="font-medium text-foreground">{priceText}</span>
          <span>/ 百万 tokens</span>
        </>
      )}
    </span>
  );
}

function PickerFooter({ model, thinking, effort, currencySymbol, surface }: PickerFooterProps) {
  const styles = modelPickerSurfaceStyles[surface];
  const latencyText = formatEstimatedLatency(model?.latencyMs, thinking, effort);
  const priceText = model?.pricePerM !== undefined ? `${currencySymbol}${model.pricePerM}` : null;
  const swapKey = `${model?.id ?? "none"}-${thinking ? effort : "off"}`;

  return (
    <div data-slot="model-picker-footer" className={styles.footer}>
      <div
        data-slot="model-picker-footer-summary"
        className="min-w-0 truncate tabular-nums text-muted-foreground"
      >
        <FooterSummaryContent
          latencyText={latencyText}
          priceText={priceText}
          fallback={model?.description ?? "按消息自动分配"}
          swapKey={swapKey}
        />
      </div>

      <div
        aria-hidden="true"
        data-slot="model-picker-kbd-group"
        className="flex shrink-0 items-center gap-1"
      >
        <kbd
          data-slot="model-picker-kbd"
          className="inline-flex items-center justify-center border border-solid border-border bg-card px-1 font-sans text-muted-foreground"
        >
          ↑↓
        </kbd>
        <kbd
          data-slot="model-picker-kbd"
          className="inline-flex items-center justify-center border border-solid border-border bg-card px-1 font-sans text-muted-foreground"
        >
          ↵
        </kbd>
      </div>
    </div>
  );
}
const ALL_GROUP_ID = "__all__";

interface PickerModelEntry {
  model: PickerModel;
  flatIndex: number;
}

interface PickerModelSection {
  key: string;
  group: PickerGroup | null;
  dividerBefore?: boolean;
  entries: PickerModelEntry[];
}

function hasModelRatings(model: PickerModel): boolean {
  return model.speed !== undefined || model.quality !== undefined || model.cost !== undefined;
}

function clampRating(value: number | undefined): number {
  if (value === undefined || Number.isNaN(value)) return 0;
  return Math.max(0, Math.min(5, Math.round(value)));
}

function formatEstimatedLatency(
  latencyMs: number | undefined,
  thinking: boolean,
  effort: ModelPickerEffort,
): string | null {
  if (latencyMs === undefined || latencyMs <= 0) return null;
  const effectiveMs = thinking ? latencyMs * EFFORT_MULTIPLIERS[effort] : latencyMs;
  const seconds = Math.round((effectiveMs / 1000) * 10) / 10;
  return `~${seconds.toFixed(1)}s`;
}

function resolveListKeyIndex(key: string, current: number, total: number): number | null {
  if (key === "ArrowDown") return (current + 1) % total;
  if (key === "ArrowUp") return (current - 1 + total) % total;
  if (key === "Home") return 0;
  if (key === "End") return total - 1;
  return null;
}

function resolveVisibleIndices(params: {
  visibleModels: readonly PickerModel[];
  selectedModel: PickerModel | undefined;
  activeIndex: number;
  hoveredIndex: number | null;
  listFocused: boolean;
}) {
  const { visibleModels, selectedModel, activeIndex, hoveredIndex, listFocused } = params;
  const selectedVisibleIndex = selectedModel
    ? visibleModels.findIndex((item) => item.id === selectedModel.id)
    : -1;
  const maxIndex = Math.max(0, visibleModels.length - 1);
  const safeActiveIndex = Math.max(0, Math.min(maxIndex, activeIndex));
  const defaultPreview = selectedVisibleIndex >= 0 ? selectedVisibleIndex : 0;
  const previewIndex =
    hoveredIndex !== null ? hoveredIndex : listFocused ? safeActiveIndex : defaultPreview;
  return {
    selectedVisibleIndex,
    previewIndex,
    previewModel: visibleModels[previewIndex] ?? selectedModel,
    activeIndex: safeActiveIndex,
  };
}

function resolvePickerGroups(
  models: readonly PickerModel[],
  explicitGroups?: readonly PickerGroup[],
): PickerGroup[] {
  const result: PickerGroup[] = [];
  const seen = new Set<string>();

  for (const group of explicitGroups ?? []) {
    if (seen.has(group.id)) continue;
    seen.add(group.id);
    result.push(group);
  }
  for (const model of models) {
    if (!model.group || seen.has(model.group)) continue;
    seen.add(model.group);
    result.push({ id: model.group, label: model.groupLabel ?? model.group });
  }
  return result;
}

function resolveDefaultGroupId(
  groups: readonly PickerGroup[],
  selectedModel: PickerModel | undefined,
  defaultActiveGroup: string | undefined,
  showAllGroup: boolean,
): string {
  if (defaultActiveGroup) return defaultActiveGroup;
  if (selectedModel?.group && groups.some((g) => g.id === selectedModel.group)) {
    return selectedModel.group;
  }
  if (showAllGroup) return ALL_GROUP_ID;
  return groups[0]?.id ?? ALL_GROUP_ID;
}

function appendGroupedSections(
  models: readonly PickerModel[],
  groups: readonly PickerGroup[],
): { visibleModels: PickerModel[]; sections: PickerModelSection[] } {
  const visibleModels: PickerModel[] = [];
  const sections: PickerModelSection[] = [];

  for (const group of groups) {
    const entries: PickerModelEntry[] = [];
    for (const model of models) {
      if (model.group !== group.id) continue;
      entries.push({ model, flatIndex: visibleModels.length });
      visibleModels.push(model);
    }
    if (entries.length > 0) sections.push({ key: group.id, group, entries });
  }

  const ungrouped: PickerModelEntry[] = [];
  for (const model of models) {
    if (model.group) continue;
    ungrouped.push({ model, flatIndex: visibleModels.length });
    visibleModels.push(model);
  }
  if (ungrouped.length > 0) {
    sections.push({
      key: "__ungrouped__",
      group: null,
      dividerBefore: sections.length > 0,
      entries: ungrouped,
    });
  }
  return { visibleModels, sections };
}

function buildTabSection(
  models: readonly PickerModel[],
  activeGroupId: string,
): { visibleModels: PickerModel[]; sections: PickerModelSection[] } {
  const visibleModels: PickerModel[] = [];
  const primary: PickerModelEntry[] = [];
  const fallback: PickerModelEntry[] = [];

  for (const model of models) {
    if (model.group === activeGroupId) {
      primary.push({ model, flatIndex: visibleModels.length });
      visibleModels.push(model);
    }
  }
  for (const model of models) {
    if (!model.group) {
      fallback.push({ model, flatIndex: visibleModels.length });
      visibleModels.push(model);
    }
  }

  const sections: PickerModelSection[] = [];
  if (primary.length > 0) sections.push({ key: activeGroupId, group: null, entries: primary });
  if (fallback.length > 0) {
    sections.push({
      key: "__shared__",
      group: null,
      dividerBefore: primary.length > 0,
      entries: fallback,
    });
  }
  return { visibleModels, sections };
}

function buildPickerSections(
  models: readonly PickerModel[],
  groups: readonly PickerGroup[],
  layout: ModelPickerGroupLayout,
  activeGroupId: string,
): { visibleModels: PickerModel[]; sections: PickerModelSection[] } {
  if (groups.length < 2) {
    const entries = models.map((model, flatIndex) => ({ model, flatIndex }));
    return {
      visibleModels: [...models],
      sections: [{ key: "__flat__", group: null, entries }],
    };
  }
  if (layout === "sections" || activeGroupId === ALL_GROUP_ID) {
    return appendGroupedSections(models, groups);
  }
  return buildTabSection(models, activeGroupId);
}
interface PickerListSectionProps {
  baseId: string;
  listboxRef: RefObject<HTMLDivElement | null>;
  surface: ModelPickerSurface;
  controller: ModelPickerController;
}

interface PickerSettingsSectionProps {
  showThinking: boolean;
  showWebSearch: boolean;
  surface: ModelPickerSurface;
  controller: ModelPickerController;
}

interface PickerPanelProps {
  baseId: string;
  panelId: string;
  listboxRef: RefObject<HTMLDivElement | null>;
  surface: ModelPickerSurface;
  side: ModelPickerSide;
  align: ModelPickerAlign;
  showAllGroup: boolean;
  showThinking: boolean;
  showWebSearch: boolean;
  currencySymbol: string;
  controller: ModelPickerController;
}

function PickerSectionHeading({
  group,
  surface,
}: {
  group: PickerGroup;
  surface: ModelPickerSurface;
}) {
  const styles = modelPickerSurfaceStyles[surface];
  return (
    <div
      role="presentation"
      data-slot="model-picker-section-header"
      className={styles.sectionHeader}
    >
      <span className="inline-flex min-w-0 items-center gap-1.5 truncate">
        {group.icon && (
          <span aria-hidden="true" className="inline-flex shrink-0">
            {group.icon}
          </span>
        )}
        <span className="truncate">{group.label}</span>
      </span>
      {group.meta && (
        <span className="shrink-0 text-[10px] font-normal text-muted-foreground">{group.meta}</span>
      )}
    </div>
  );
}

function PickerSectionBlock(props: {
  baseId: string;
  section: PickerModelSection;
  surface: ModelPickerSurface;
  controller: ModelPickerController;
}) {
  const { baseId, section, surface, controller } = props;
  const styles = modelPickerSurfaceStyles[surface];
  return (
    <div className="flex flex-col gap-0.5">
      {section.dividerBefore && <div className={cn("my-0.5", styles.divider)} />}
      {section.group && <PickerSectionHeading group={section.group} surface={surface} />}
      {section.entries.map(({ model, flatIndex }) => {
        const isPreview = flatIndex === controller.previewIndex;
        return (
          <ModelOptionRow
            key={model.id}
            id={`${baseId}-opt-${flatIndex}`}
            model={model}
            selected={flatIndex === controller.selectedVisibleIndex}
            barsHighlighted={isPreview}
            rowHighlighted={controller.isExploring && isPreview}
            dimmed={controller.isExploring && !isPreview}
            surface={surface}
            onSelect={() => controller.selectByVisibleIndex(flatIndex, true)}
            onHover={() => controller.setHoveredIndex(flatIndex)}
          />
        );
      })}
    </div>
  );
}

function PickerListSection(props: PickerListSectionProps) {
  const { baseId, listboxRef, surface, controller } = props;
  const styles = modelPickerSurfaceStyles[surface];
  const activeOptionId =
    controller.visibleModels.length > 0 ? `${baseId}-opt-${controller.activeIndex}` : undefined;
  const activeMeta = controller.groupLayout === "tabs" ? controller.activeGroup?.meta : undefined;

  return (
    <>
      <div data-slot="model-picker-header" className={styles.header}>
        <span className="inline-flex min-w-0 items-center gap-1.5 truncate">
          <span className={styles.headerText}>模型</span>
          {activeMeta && (
            <span className="truncate text-[10px] font-normal text-muted-foreground">
              · {activeMeta}
            </span>
          )}
        </span>
        <div data-slot="model-picker-metrics" className="flex items-center gap-2 text-center">
          <span className={cn("w-10", styles.headerText)}>速度</span>
          <span className={cn("w-10", styles.headerText)}>质量</span>
          <span className={cn("w-10", styles.headerText)}>成本</span>
        </div>
      </div>

      <div
        // oxlint-disable-next-line jsx-a11y/prefer-tag-over-role -- 自定义模型列表包含多列评分条与图标，原生 select 无法承载
        role="listbox"
        ref={listboxRef}
        tabIndex={0}
        aria-label="可用模型"
        aria-activedescendant={activeOptionId}
        data-slot="model-picker-list"
        data-scrollable={controller.visibleModels.length > 5 ? "true" : undefined}
        onFocus={() => controller.setListFocused(true)}
        onBlur={() => controller.setListFocused(false)}
        onPointerLeave={() => controller.setHoveredIndex(null)}
        onKeyDown={controller.onListKeyDown}
        className="flex flex-col gap-0.5 p-1 outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset"
      >
        {controller.sections.map((section) => (
          <PickerSectionBlock
            key={section.key}
            baseId={baseId}
            section={section}
            surface={surface}
            controller={controller}
          />
        ))}
      </div>
    </>
  );
}

function PickerSettingsSection(props: PickerSettingsSectionProps) {
  const { showThinking, showWebSearch, surface, controller } = props;
  if (!showThinking && !showWebSearch) return null;
  const styles = modelPickerSurfaceStyles[surface];

  return (
    <>
      <div className={styles.divider} />
      <div data-slot="model-picker-settings" className="flex flex-col py-1">
        {showThinking && (
          <>
            <PickerSwitchRow
              icon={<Lightbulb className="size-3.5" />}
              label="深度思考"
              checked={controller.thinking}
              surface={surface}
              onToggle={controller.onThinkingToggle}
            />
            <EffortRadioGroup
              open={controller.thinking}
              value={controller.effort}
              surface={surface}
              onChange={controller.onEffortSelect}
            />
          </>
        )}
        {showWebSearch && (
          <PickerSwitchRow
            icon={<Globe className="size-3.5" />}
            label="联网搜索"
            checked={controller.webSearch}
            surface={surface}
            onToggle={controller.onWebSearchToggle}
          />
        )}
      </div>
    </>
  );
}

function useViewportClampShift(panelRef: RefObject<HTMLDivElement | null>, open: boolean) {
  const [shiftX, setShiftX] = useState(0);

  useEffect(() => {
    if (!open) return;
    const update = () => {
      const el = panelRef.current;
      if (!el) return;
      const prevTransform = el.style.transform;
      el.style.transform = "none";
      const rect = el.getBoundingClientRect();
      el.style.transform = prevTransform;
      if (rect.width === 0) return;
      const pad = 12;
      const vw = window.innerWidth;
      if (rect.left < pad) setShiftX(Math.ceil(pad - rect.left));
      else if (rect.right > vw - pad) setShiftX(Math.floor(vw - pad - rect.right));
      else setShiftX(0);
    };
    update();
    window.addEventListener("resize", update);
    return () => window.removeEventListener("resize", update);
  }, [open, panelRef]);

  return shiftX;
}

function renderPanelFooter(props: PickerPanelProps) {
  const { controller, currencySymbol, surface } = props;
  return (
    <PickerFooter
      model={controller.previewModel}
      thinking={controller.thinking}
      effort={controller.effort}
      currencySymbol={currencySymbol}
      surface={surface}
    />
  );
}

function PickerPanel(props: PickerPanelProps) {
  const { surface, side, align, controller } = props;
  const styles = modelPickerSurfaceStyles[surface];
  const panelRef = useRef<HTMLDivElement | null>(null);
  const shiftX = useViewportClampShift(panelRef, controller.open);

  return (
    <div
      // oxlint-disable-next-line jsx-a11y/prefer-tag-over-role -- 锚定式非模态浮层使用 role="dialog" 配合 inert 控制交互边界
      role="dialog"
      ref={panelRef}
      id={props.panelId}
      aria-label="模型选择菜单"
      data-slot="model-picker-panel"
      data-open={controller.open ? "true" : "false"}
      data-grouped={controller.hasGroups ? "true" : undefined}
      data-side={side}
      data-align={align}
      inert={!controller.open}
      style={{ "--mp-shift-x": `${shiftX}px` } as CSSProperties}
      className={styles.panelShell}
    >
      <div className={styles.panelCard}>
        <PickerGroupTabs
          surface={surface}
          showAllGroup={props.showAllGroup}
          listboxRef={props.listboxRef}
          controller={controller}
        />
        <PickerListSection
          baseId={props.baseId}
          listboxRef={props.listboxRef}
          surface={surface}
          controller={controller}
        />
        <PickerSettingsSection
          showThinking={props.showThinking}
          showWebSearch={props.showWebSearch}
          surface={surface}
          controller={controller}
        />
        {surface === "clean" && renderPanelFooter(props)}
      </div>
      {surface === "classic" && renderPanelFooter(props)}
    </div>
  );
}
interface ModelOptionRowProps {
  id: string;
  model: PickerModel;
  selected: boolean;
  barsHighlighted: boolean;
  rowHighlighted: boolean;
  dimmed: boolean;
  surface: ModelPickerSurface;
  onSelect: () => void;
  onHover: () => void;
}

function AutoStarGlyph() {
  return (
    <svg aria-hidden="true" viewBox="0 0 16 16" fill="currentColor" className="size-3">
      <path d="M8 1.6c.45 3.35 3.05 5.95 6.4 6.4-3.35.45-5.95 3.05-6.4 6.4-.45-3.35-3.05-5.95-6.4-6.4 3.35-.45 5.95-3.05 6.4-6.4z" />
    </svg>
  );
}

function ModelBadgeIcon({ model, className }: { model: PickerModel; className: string }) {
  if (model.icon !== undefined) {
    return (
      <span aria-hidden="true" data-slot="model-picker-badge" className={className}>
        {model.icon}
      </span>
    );
  }
  if (!hasModelRatings(model)) {
    return (
      <span aria-hidden="true" data-slot="model-picker-badge" className={className}>
        <AutoStarGlyph />
      </span>
    );
  }
  const initial = model.name.trim().charAt(0).toUpperCase() || "M";
  return (
    <span aria-hidden="true" data-slot="model-picker-badge" className={className}>
      {initial}
    </span>
  );
}

function RatingColumn(props: {
  count: number;
  colIndex: number;
  highlighted: boolean;
  surface: ModelPickerSurface;
}) {
  const { count, colIndex, highlighted, surface } = props;
  const styles = modelPickerSurfaceStyles[surface];
  return (
    <div className="grid w-10 grid-cols-5 gap-0.5">
      {RATING_SEGMENTS.map((segIndex) => {
        const filled = segIndex < count;
        const animate = highlighted && filled;
        const delayMs = colIndex * 70 + segIndex * 45;
        const tone = filled
          ? highlighted
            ? styles.barFilledActive
            : styles.barFilledIdle
          : styles.barEmpty;
        return (
          <span
            key={segIndex}
            data-slot="model-picker-seg"
            data-filled={filled ? "true" : "false"}
            data-animate={animate ? "true" : undefined}
            style={animate ? { animationDelay: `${delayMs}ms` } : undefined}
            className={cn(styles.barSegmentBase, tone)}
          />
        );
      })}
    </div>
  );
}

function ModelRatingBars(props: {
  model: PickerModel;
  highlighted: boolean;
  surface: ModelPickerSurface;
}) {
  const { model, highlighted, surface } = props;
  if (!hasModelRatings(model)) {
    return (
      <div
        data-slot="model-picker-metrics"
        className="flex items-center justify-center text-xs text-muted-foreground"
      >
        按需匹配
      </div>
    );
  }
  const scores = [clampRating(model.speed), clampRating(model.quality), clampRating(model.cost)];
  return (
    <div aria-hidden="true" data-slot="model-picker-metrics" className="flex items-center gap-2">
      {scores.map((count, colIndex) => (
        <RatingColumn
          key={colIndex}
          count={count}
          colIndex={colIndex}
          highlighted={highlighted}
          surface={surface}
        />
      ))}
    </div>
  );
}

function ModelOptionRow(props: ModelOptionRowProps) {
  const { id, model, selected, barsHighlighted, rowHighlighted, dimmed, surface } = props;
  const styles = modelPickerSurfaceStyles[surface];

  return (
    // oxlint-disable-next-line jsx-a11y/click-events-have-key-events, jsx-a11y/interactive-supports-focus -- 键盘交互由父级 role="listbox" 配合 aria-activedescendant 统一管理
    <div
      // oxlint-disable-next-line jsx-a11y/prefer-tag-over-role -- 选项包含图标、描述与评分条，无法使用原生 option
      role="option"
      id={id}
      aria-selected={selected}
      data-slot="model-picker-option"
      data-highlighted={rowHighlighted ? "true" : undefined}
      data-dimmed={dimmed ? "true" : undefined}
      onClick={props.onSelect}
      onPointerEnter={props.onHover}
      className={cn(styles.option, rowHighlighted && styles.optionPreview)}
    >
      <div className="flex min-w-0 flex-1 items-center gap-2.5">
        <ModelBadgeIcon model={model} className={styles.optionIcon} />
        <div className="flex min-w-0 flex-col">
          <div className="flex items-center gap-1.5">
            <span className="truncate text-[13px] font-medium leading-5 text-foreground">
              {model.name}
            </span>
            {model.badge && <span className={styles.modelBadge}>{model.badge}</span>}
            {selected && (
              <Check
                aria-hidden="true"
                className={cn("size-3.5 shrink-0 stroke-[2.25]", styles.checkIcon)}
              />
            )}
          </div>
          {model.description && (
            <span className="truncate text-[12px] leading-4 text-muted-foreground">
              {model.description}
            </span>
          )}
        </div>
      </div>
      <ModelRatingBars model={model} highlighted={barsHighlighted} surface={surface} />
    </div>
  );
}
interface ModelPickerController {
  open: boolean;
  groups: PickerGroup[];
  hasGroups: boolean;
  groupLayout: ModelPickerGroupLayout;
  activeGroupId: string;
  activeGroup: PickerGroup | undefined;
  selectedGroup: PickerGroup | undefined;
  visibleModels: PickerModel[];
  sections: PickerModelSection[];
  selectedModel: PickerModel | undefined;
  selectedVisibleIndex: number;
  previewModel: PickerModel | undefined;
  previewIndex: number;
  activeIndex: number;
  isExploring: boolean;
  thinking: boolean;
  effort: ModelPickerEffort;
  webSearch: boolean;
  announce: string;
  setOpen: (next: boolean) => void;
  toggleOpen: () => void;
  openFromKeyboard: () => void;
  selectGroup: (groupId: string) => void;
  selectByVisibleIndex: (index: number, returnFocus?: boolean) => void;
  setHoveredIndex: (index: number | null) => void;
  setListFocused: (focused: boolean) => void;
  onListKeyDown: (event: KeyboardEvent<HTMLDivElement>) => void;
  onThinkingToggle: () => void;
  onEffortSelect: (next: ModelPickerEffort) => void;
  onWebSearchToggle: () => void;
}

interface PickerRefs {
  rootRef: RefObject<HTMLDivElement | null>;
  triggerRef: RefObject<HTMLButtonElement | null>;
  listboxRef: RefObject<HTMLDivElement | null>;
}

const EFFORT_LABELS: Record<ModelPickerEffort, string> = { low: "低", medium: "中", high: "高" };

function usePickerSettingsState(props: ModelPickerProps, setAnnounce: (msg: string) => void) {
  const [innerThinking, setInnerThinking] = useState(props.defaultThinking ?? false);
  const [innerEffort, setInnerEffort] = useState<ModelPickerEffort>(
    props.defaultEffort ?? "medium",
  );
  const [innerWebSearch, setInnerWebSearch] = useState(props.defaultWebSearch ?? false);
  const thinking = props.thinking ?? innerThinking;
  const effort = props.effort ?? innerEffort;
  const webSearch = props.webSearch ?? innerWebSearch;

  const onThinkingToggle = useCallback(() => {
    const next = !thinking;
    if (props.thinking === undefined) setInnerThinking(next);
    props.onThinkingChange?.(next);
    setAnnounce(next ? `已开启深度思考（推理强度：${EFFORT_LABELS[effort]}）` : "已关闭深度思考");
  }, [effort, props, setAnnounce, thinking]);

  const onEffortSelect = useCallback(
    (next: ModelPickerEffort) => {
      if (props.effort === undefined) setInnerEffort(next);
      props.onEffortChange?.(next);
      setAnnounce(`推理强度已切换为${EFFORT_LABELS[next]}`);
    },
    [props, setAnnounce],
  );

  const onWebSearchToggle = useCallback(() => {
    const next = !webSearch;
    if (props.webSearch === undefined) setInnerWebSearch(next);
    props.onWebSearchChange?.(next);
    setAnnounce(next ? "已开启联网搜索" : "已关闭联网搜索");
  }, [props, setAnnounce, webSearch]);

  return { thinking, effort, webSearch, onThinkingToggle, onEffortSelect, onWebSearchToggle };
}

function usePickerDismissEffects(
  open: boolean,
  setOpen: (next: boolean) => void,
  focusListOnOpenRef: RefObject<boolean>,
  refs: PickerRefs,
) {
  useEffect(() => {
    if (!open || !focusListOnOpenRef.current) return;
    focusListOnOpenRef.current = false;
    refs.listboxRef.current?.focus();
  }, [focusListOnOpenRef, open, refs.listboxRef]);

  useEffect(() => {
    if (!open) return;
    const onPointerDown = (event: PointerEvent) => {
      const root = refs.rootRef.current;
      if (root && !root.contains(event.target as Node)) setOpen(false);
    };
    const onKeyDown = (event: globalThis.KeyboardEvent) => {
      if (event.key !== "Escape") return;
      event.preventDefault();
      setOpen(false);
      refs.triggerRef.current?.focus();
    };
    document.addEventListener("pointerdown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [open, refs.rootRef, refs.triggerRef, setOpen]);
}

function usePickerRawStates(props: ModelPickerProps) {
  const [innerValue, setInnerValue] = useState(props.defaultValue ?? props.models[0]?.id ?? "");
  const [innerOpen, setInnerOpen] = useState(props.defaultOpen ?? false);
  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null);
  const [listFocused, setListFocused] = useState(false);
  const [activeIndex, setActiveIndex] = useState(0);
  const [announce, setAnnounce] = useState("");
  return {
    innerValue,
    innerOpen,
    hoveredIndex,
    listFocused,
    activeIndex,
    announce,
    setInnerValue,
    setInnerOpen,
    setHoveredIndex,
    setListFocused,
    setActiveIndex,
    setAnnounce,
  };
}

function usePickerCoreState(props: ModelPickerProps) {
  const raw = usePickerRawStates(props);
  const groups = resolvePickerGroups(props.models, props.groups);
  const selectedModel =
    props.models.find((m) => m.id === (props.value ?? raw.innerValue)) ?? props.models[0];
  const [innerGroup, setInnerGroup] = useState(() =>
    resolveDefaultGroupId(
      groups,
      selectedModel,
      props.defaultActiveGroup,
      props.showAllGroup ?? false,
    ),
  );
  const groupLayout = props.groupLayout ?? "tabs";
  const activeGroupId = props.activeGroup ?? innerGroup;
  const { visibleModels, sections } = buildPickerSections(
    props.models,
    groups,
    groupLayout,
    activeGroupId,
  );
  const indices = resolveVisibleIndices({
    visibleModels,
    selectedModel,
    activeIndex: raw.activeIndex,
    hoveredIndex: raw.hoveredIndex,
    listFocused: raw.listFocused,
  });

  return {
    open: props.open ?? raw.innerOpen,
    groups,
    groupLayout,
    activeGroupId,
    selectedModel,
    visibleModels,
    sections,
    indices,
    hoveredIndex: raw.hoveredIndex,
    listFocused: raw.listFocused,
    announce: raw.announce,
    setters: { ...raw, setInnerGroup },
  };
}

function useOpenHandlers(props: ModelPickerProps, core: ReturnType<typeof usePickerCoreState>) {
  const focusListOnOpenRef = useRef(false);
  const setOpen = useCallback(
    (next: boolean) => {
      if (props.disabled && next) return;
      if (props.open === undefined) core.setters.setInnerOpen(next);
      props.onOpenChange?.(next);
      core.setters.setHoveredIndex(null);
      if (!next) {
        core.setters.setListFocused(false);
        return;
      }
      if (props.activeGroup === undefined && core.selectedModel?.group) {
        core.setters.setInnerGroup(core.selectedModel.group);
      }
      core.setters.setActiveIndex(Math.max(0, core.indices.selectedVisibleIndex));
    },
    [core, props],
  );

  return {
    focusListOnOpenRef,
    setOpen,
    toggleOpen: () => {
      focusListOnOpenRef.current = false;
      setOpen(!core.open);
    },
    openFromKeyboard: () => {
      focusListOnOpenRef.current = true;
      setOpen(true);
    },
  };
}

function useSelectionHandlers(
  props: ModelPickerProps,
  core: ReturnType<typeof usePickerCoreState>,
  setOpen: (next: boolean) => void,
  refs: PickerRefs,
) {
  const selectGroup = useCallback(
    (groupId: string) => {
      if (props.activeGroup === undefined) core.setters.setInnerGroup(groupId);
      props.onActiveGroupChange?.(groupId);
      core.setters.setHoveredIndex(null);
      core.setters.setActiveIndex(0);
      const label = core.groups.find((g) => g.id === groupId)?.label ?? "全部";
      core.setters.setAnnounce(`已切换分组为 ${label}`);
    },
    [core, props],
  );

  const selectByVisibleIndex = useCallback(
    (index: number, returnFocus = false) => {
      const target = core.visibleModels[index];
      if (!target) return;
      if (props.value === undefined) core.setters.setInnerValue(target.id);
      props.onChange?.(target.id);
      core.setters.setAnnounce(`已切换模型为 ${target.name}`);
      setOpen(false);
      if (returnFocus) refs.triggerRef.current?.focus();
    },
    [core, props, refs.triggerRef, setOpen],
  );

  const onListKeyDown = useCallback(
    (event: KeyboardEvent<HTMLDivElement>) => {
      const total = core.visibleModels.length;
      if (total === 0) return;
      const moved = resolveListKeyIndex(event.key, core.indices.activeIndex, total);
      if (moved !== null) {
        event.preventDefault();
        core.setters.setHoveredIndex(null);
        core.setters.setActiveIndex(moved);
        return;
      }
      if (event.key === "Enter" || event.key === " ") {
        event.preventDefault();
        selectByVisibleIndex(core.indices.activeIndex, true);
      }
    },
    [core, selectByVisibleIndex],
  );

  return { selectGroup, selectByVisibleIndex, onListKeyDown };
}

function useModelPickerController(
  props: ModelPickerProps,
  refs: PickerRefs,
): ModelPickerController {
  const core = usePickerCoreState(props);
  const settings = usePickerSettingsState(props, core.setters.setAnnounce);
  const { focusListOnOpenRef, ...openActions } = useOpenHandlers(props, core);
  const selectionActions = useSelectionHandlers(props, core, openActions.setOpen, refs);

  usePickerDismissEffects(core.open, openActions.setOpen, focusListOnOpenRef, refs);

  return {
    open: core.open,
    groups: core.groups,
    hasGroups: core.groups.length >= 2,
    groupLayout: core.groupLayout,
    activeGroupId: core.activeGroupId,
    activeGroup: core.groups.find((g) => g.id === core.activeGroupId),
    selectedGroup: core.groups.find((g) => g.id === core.selectedModel?.group),
    visibleModels: core.visibleModels,
    sections: core.sections,
    selectedModel: core.selectedModel,
    ...core.indices,
    isExploring: core.hoveredIndex !== null || core.listFocused,
    ...settings,
    announce: core.announce,
    ...openActions,
    ...selectionActions,
    setHoveredIndex: core.setters.setHoveredIndex,
    setListFocused: core.setters.setListFocused,
  };
}
interface PickerGroupTabsProps {
  surface: ModelPickerSurface;
  showAllGroup: boolean;
  listboxRef: RefObject<HTMLDivElement | null>;
  controller: ModelPickerController;
}

function buildTabItems(groups: readonly PickerGroup[], showAllGroup: boolean): PickerGroup[] {
  if (!showAllGroup) return [...groups];
  return [{ id: ALL_GROUP_ID, label: "全部" }, ...groups];
}

function scrollTabIntoView(node: HTMLButtonElement | null) {
  if (node && typeof node.scrollIntoView === "function") {
    node.scrollIntoView({ behavior: "smooth", inline: "nearest", block: "nearest" });
  }
}

function handleTabKeyDown(
  event: KeyboardEvent<HTMLButtonElement>,
  index: number,
  items: readonly PickerGroup[],
  tabRefs: RefObject<(HTMLButtonElement | null)[]>,
  listboxRef: RefObject<HTMLDivElement | null>,
  onSelect: (id: string) => void,
) {
  if (event.key === "ArrowDown") {
    event.preventDefault();
    listboxRef.current?.focus();
    return;
  }
  const delta = event.key === "ArrowRight" ? 1 : event.key === "ArrowLeft" ? -1 : 0;
  if (delta === 0) return;
  event.preventDefault();
  const nextIndex = (index + delta + items.length) % items.length;
  const target = items[nextIndex];
  if (!target) return;
  onSelect(target.id);
  const nextNode = tabRefs.current[nextIndex] ?? null;
  nextNode?.focus();
  scrollTabIntoView(nextNode);
}

function useTabsHorizontalScroll(trackRef: RefObject<HTMLDivElement | null>, open: boolean) {
  const [edges, setEdges] = useState({ left: false, right: false });

  const syncEdges = useCallback(() => {
    const el = trackRef.current;
    if (!el) return;
    const maxScroll = el.scrollWidth - el.clientWidth;
    setEdges({
      left: el.scrollLeft > 2,
      right: maxScroll > 2 && el.scrollLeft < maxScroll - 2,
    });
  }, [trackRef]);

  useEffect(() => {
    const el = trackRef.current;
    if (!el || !open) return;
    syncEdges();
    const onWheel = (event: WheelEvent) => {
      if (el.scrollWidth <= el.clientWidth) return;
      if (Math.abs(event.deltaY) <= Math.abs(event.deltaX)) return;
      event.preventDefault();
      el.scrollLeft += event.deltaY;
      syncEdges();
    };
    const ro = typeof ResizeObserver !== "undefined" ? new ResizeObserver(syncEdges) : null;
    ro?.observe(el);
    el.addEventListener("scroll", syncEdges, { passive: true });
    el.addEventListener("wheel", onWheel, { passive: false });
    window.addEventListener("resize", syncEdges);
    return () => {
      ro?.disconnect();
      el.removeEventListener("scroll", syncEdges);
      el.removeEventListener("wheel", onWheel);
      window.removeEventListener("resize", syncEdges);
    };
  }, [open, syncEdges, trackRef]);

  const scrollByStep = (direction: -1 | 1) => {
    const el = trackRef.current;
    if (!el) return;
    const amount = Math.max(120, Math.round(el.clientWidth * 0.55));
    if (typeof el.scrollBy === "function") {
      el.scrollBy({ left: direction * amount, behavior: "smooth" });
    } else {
      el.scrollLeft += direction * amount;
    }
    syncEdges();
  };

  return { edges, scrollByStep };
}

function TabScrollButton({
  dir,
  visible,
  onClick,
}: {
  dir: "left" | "right";
  visible: boolean;
  onClick: () => void;
}) {
  if (!visible) return null;
  const label = dir === "left" ? "向左滚动分组" : "向右滚动分组";
  return (
    <button
      type="button"
      tabIndex={-1}
      aria-label={label}
      data-slot="model-picker-tab-scroll"
      data-dir={dir}
      onClick={onClick}
      className="text-muted-foreground transition-colors hover:text-foreground"
    >
      {dir === "left" ? (
        <ChevronLeft aria-hidden="true" className="size-3.5" />
      ) : (
        <ChevronRight aria-hidden="true" className="size-3.5" />
      )}
    </button>
  );
}

function PickerTabButton(props: {
  item: PickerGroup;
  active: boolean;
  surface: ModelPickerSurface;
  buttonRef: (node: HTMLButtonElement | null) => void;
  onClick: () => void;
  onKeyDown: (event: KeyboardEvent<HTMLButtonElement>) => void;
}) {
  const { item, active, surface, buttonRef, onClick, onKeyDown } = props;
  const styles = modelPickerSurfaceStyles[surface];
  return (
    <button
      ref={buttonRef}
      type="button"
      role="tab"
      aria-selected={active}
      tabIndex={active ? 0 : -1}
      data-slot="model-picker-tab"
      onClick={onClick}
      onKeyDown={onKeyDown}
      className={active ? styles.tabActive : styles.tabIdle}
    >
      {item.icon && (
        <span aria-hidden="true" className="inline-flex shrink-0 items-center">
          {item.icon}
        </span>
      )}
      <span>{item.label}</span>
    </button>
  );
}

function PickerGroupTabs(props: PickerGroupTabsProps) {
  const { surface, showAllGroup, listboxRef, controller } = props;
  const tabRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const trackRef = useRef<HTMLDivElement | null>(null);
  const items = buildTabItems(controller.groups, showAllGroup);
  const enabled = controller.hasGroups && controller.groupLayout === "tabs";
  const { edges, scrollByStep } = useTabsHorizontalScroll(trackRef, enabled && controller.open);

  if (!enabled) return null;
  const styles = modelPickerSurfaceStyles[surface];

  return (
    <div data-slot="model-picker-tabs-bar" className={styles.tabsBar}>
      <div className="relative">
        <TabScrollButton dir="left" visible={edges.left} onClick={() => scrollByStep(-1)} />
        <div
          ref={trackRef}
          role="tablist"
          aria-label="模型分组"
          data-slot="model-picker-tabs"
          className={styles.tabsTrack}
        >
          {items.map((item, index) => (
            <PickerTabButton
              key={item.id}
              item={item}
              active={item.id === controller.activeGroupId}
              surface={surface}
              buttonRef={(node) => {
                tabRefs.current[index] = node;
              }}
              onClick={() => {
                controller.selectGroup(item.id);
                scrollTabIntoView(tabRefs.current[index] ?? null);
              }}
              onKeyDown={(event) =>
                handleTabKeyDown(event, index, items, tabRefs, listboxRef, controller.selectGroup)
              }
            />
          ))}
        </div>
        <TabScrollButton dir="right" visible={edges.right} onClick={() => scrollByStep(1)} />
      </div>
    </div>
  );
}
interface PickerTriggerProps {
  triggerRef: RefObject<HTMLButtonElement | null>;
  panelId: string;
  side: ModelPickerSide;
  surface: ModelPickerSurface;
  showThinking: boolean;
  showGroupInTrigger: boolean;
  disabled?: boolean;
  controller: ModelPickerController;
}

function shouldOpenFromTriggerKey(key: string, open: boolean, side: ModelPickerSide): boolean {
  if (key === "ArrowDown") return true;
  if (side === "top" && key === "ArrowUp") return true;
  return !open && (key === "Enter" || key === " ");
}

function buildTriggerLabel(
  name: string | undefined,
  groupLabel: string | undefined,
  thinking: boolean,
): string {
  if (!name) return "选择模型";
  const prefix = groupLabel ? `${groupLabel} · ${name}` : name;
  return thinking ? `当前模型：${prefix}，已开启深度思考` : `当前模型：${prefix}`;
}

function extractRootDivProps(props: ModelPickerProps) {
  const {
    models: _m,
    groups: _g,
    groupLayout: _gl,
    showAllGroup: _sag,
    activeGroup: _ag,
    defaultActiveGroup: _dag,
    onActiveGroupChange: _oagc,
    showGroupInTrigger: _sgit,
    value: _v,
    defaultValue: _dv,
    onChange: _oc,
    thinking: _t,
    defaultThinking: _dt,
    onThinkingChange: _otc,
    effort: _e,
    defaultEffort: _de,
    onEffortChange: _oec,
    webSearch: _ws,
    defaultWebSearch: _dws,
    onWebSearchChange: _owsc,
    open: _o,
    defaultOpen: _do,
    onOpenChange: _ooc,
    showThinking: _st,
    showWebSearch: _sws,
    surface: _sf,
    align: _al,
    side: _sd,
    currencySymbol: _cs,
    disabled: _dis,
    className: _cn,
    ref: _ref,
    ...rest
  } = props;
  return rest;
}

function TriggerNameDisplay({
  model,
  groupLabel,
}: {
  model: PickerModel | undefined;
  groupLabel: string | undefined;
}) {
  return (
    <span
      key={model ? model.id : "empty"}
      data-slot="model-picker-swap"
      className="inline-flex max-w-48 items-center gap-1 truncate"
    >
      {groupLabel && <span className="shrink-0 text-muted-foreground">{groupLabel} ·</span>}
      <span className="truncate">{model ? model.name : "选择模型"}</span>
    </span>
  );
}

function PickerTrigger(props: PickerTriggerProps) {
  const { triggerRef, panelId, side, surface, showThinking, showGroupInTrigger, disabled } = props;
  const { controller } = props;
  const styles = modelPickerSurfaceStyles[surface];
  const model = controller.selectedModel;
  const groupLabel = showGroupInTrigger ? controller.selectedGroup?.label : undefined;

  const onKeyDown = (event: KeyboardEvent<HTMLButtonElement>) => {
    if (disabled || !shouldOpenFromTriggerKey(event.key, controller.open, side)) return;
    event.preventDefault();
    controller.openFromKeyboard();
  };

  return (
    <button
      ref={triggerRef}
      type="button"
      disabled={disabled}
      aria-haspopup="dialog"
      aria-expanded={controller.open}
      aria-controls={panelId}
      aria-label={buildTriggerLabel(model?.name, groupLabel, controller.thinking)}
      data-slot="model-picker-trigger"
      onClick={controller.toggleOpen}
      onKeyDown={onKeyDown}
      className={cn(styles.trigger, controller.open && styles.triggerOpen)}
    >
      {model && <ModelBadgeIcon model={model} className={styles.triggerIcon} />}
      <TriggerNameDisplay model={model} groupLabel={groupLabel} />
      {showThinking && controller.thinking && (
        <Lightbulb
          aria-hidden="true"
          data-slot="model-picker-thinking-indicator"
          className={cn("size-3.5 shrink-0", styles.triggerThinking)}
        />
      )}
      <ChevronDown
        aria-hidden="true"
        className={cn(
          "size-3.5 shrink-0 text-muted-foreground transition-transform duration-(--ui-duration-fast)",
          controller.open && "rotate-180",
        )}
      />
    </button>
  );
}

function assignDivRef(
  node: HTMLDivElement | null,
  localRef: RefObject<HTMLDivElement | null>,
  externalRef: ModelPickerProps["ref"],
) {
  localRef.current = node;
  if (typeof externalRef === "function") externalRef(node);
  else if (externalRef) externalRef.current = node;
}

export function ModelPicker(props: ModelPickerProps) {
  const surface = props.surface ?? "clean";
  const side = props.side ?? "bottom";
  const showThinking = props.showThinking ?? true;
  const baseId = useId();
  const rootRef = useRef<HTMLDivElement | null>(null);
  const triggerRef = useRef<HTMLButtonElement | null>(null);
  const listboxRef = useRef<HTMLDivElement | null>(null);
  const controller = useModelPickerController(props, { rootRef, triggerRef, listboxRef });

  return (
    <div
      ref={(node) => assignDivRef(node, rootRef, props.ref)}
      data-slot="model-picker"
      data-surface={surface}
      className={cn(
        "relative inline-block font-sans text-foreground [&_*]:box-border",
        props.className,
      )}
      {...extractRootDivProps(props)}
    >
      <style>{modelPickerMotion}</style>
      <PickerTrigger
        triggerRef={triggerRef}
        panelId={`${baseId}-panel`}
        side={side}
        surface={surface}
        showThinking={showThinking}
        showGroupInTrigger={props.showGroupInTrigger ?? false}
        disabled={props.disabled}
        controller={controller}
      />
      <PickerPanel
        baseId={baseId}
        panelId={`${baseId}-panel`}
        listboxRef={listboxRef}
        surface={surface}
        side={side}
        align={props.align ?? "start"}
        showAllGroup={props.showAllGroup ?? false}
        showThinking={showThinking}
        showWebSearch={props.showWebSearch ?? true}
        currencySymbol={props.currencySymbol ?? "$"}
        controller={controller}
      />
      <output aria-live="polite" className="sr-only">
        {controller.announce}
      </output>
    </div>
  );
}
