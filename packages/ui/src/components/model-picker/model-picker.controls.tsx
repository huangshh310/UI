"use client";

import { cn } from "@matt-ui/utils";
import { type KeyboardEvent, type ReactNode, useEffect, useRef, useState } from "react";
import { formatEstimatedLatency } from "./model-picker.groups.js";
import type { ModelPickerEffort, ModelPickerSurface, PickerModel } from "./model-picker.types.js";
import { EFFORT_OPTIONS, modelPickerSurfaceStyles } from "./model-picker.variants.js";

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

export function PickerSwitchRow(props: PickerSwitchRowProps) {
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

export function EffortRadioGroup({ open, value, surface, onChange }: EffortRadioGroupProps) {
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

export function PickerFooter({
  model,
  thinking,
  effort,
  currencySymbol,
  surface,
}: PickerFooterProps) {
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
