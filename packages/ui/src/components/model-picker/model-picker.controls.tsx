"use client";

import { cn } from "@matt-ui/utils";
import { Globe, Lightbulb } from "lucide-react";
import { type KeyboardEvent, type ReactNode, useEffect, useRef, useState } from "react";
import type { ModelPickerController } from "./model-picker.state.js";
import type {
  ModelPickerEffort,
  ModelPickerLabels,
  ModelPickerSurface,
} from "./model-picker.types.js";
import { EFFORT_OPTIONS, modelPickerSurfaceStyles } from "./model-picker.variants.js";

interface PickerSwitchRowProps {
  icon: ReactNode;
  label: string;
  checked: boolean;
  locked?: boolean;
  surface: ModelPickerSurface;
  onToggle: () => void;
}

interface EffortOptionButtonProps {
  label: string;
  checked: boolean;
  hasIndicator: boolean;
  locked?: boolean;
  surface: ModelPickerSurface;
  buttonRef: (node: HTMLButtonElement | null) => void;
  onSelect: () => void;
  onKeyDown: (event: KeyboardEvent<HTMLButtonElement>) => void;
}

interface EffortRadioGroupProps {
  open: boolean;
  value: ModelPickerEffort;
  locked?: boolean;
  surface: ModelPickerSurface;
  labels: ModelPickerLabels;
  onChange: (next: ModelPickerEffort) => void;
}

function resolveNextEffortIndex(key: string, index: number, total: number): number {
  if (key === "ArrowRight" || key === "ArrowDown") return (index + 1) % total;
  if (key === "ArrowLeft" || key === "ArrowUp") return (index - 1 + total) % total;
  if (key === "Home") return 0;
  if (key === "End") return total - 1;
  return -1;
}

export function PickerSwitchRow(props: PickerSwitchRowProps) {
  const { icon, label, checked, locked, surface, onToggle } = props;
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
        disabled={locked}
        aria-checked={checked}
        aria-label={label}
        data-slot="model-picker-switch"
        onClick={onToggle}
        className={cn(
          styles.switchTrackBase,
          checked ? styles.switchTrackOn : styles.switchTrackOff,
          locked && "cursor-not-allowed opacity-55",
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
  const { label, checked, hasIndicator, locked, surface, buttonRef, onSelect, onKeyDown } = props;
  const styles = modelPickerSurfaceStyles[surface];
  return (
    <button
      // oxlint-disable-next-line jsx-a11y/prefer-tag-over-role -- 分段滑块使用 button[role=radio] 以支持单 Tab 停靠点与滑动指示条
      role="radio"
      ref={buttonRef}
      type="button"
      disabled={locked}
      aria-checked={checked}
      tabIndex={checked ? 0 : -1}
      data-slot="model-picker-effort-btn"
      onClick={onSelect}
      onKeyDown={onKeyDown}
      className={cn(
        "relative z-10 m-0 inline-flex cursor-pointer appearance-none items-center justify-center rounded-sm border-0 bg-transparent px-2 font-sans font-medium outline-none transition-colors duration-(--ui-duration-fast) focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring disabled:cursor-not-allowed disabled:opacity-55",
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

export function EffortRadioGroup(props: EffortRadioGroupProps) {
  const { open, value, locked, surface, labels, onChange } = props;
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
          <span className="text-xs text-muted-foreground">{labels.effortLabel}</span>
          <div role="radiogroup" aria-label={labels.effortLabel} className={styles.effortGroup}>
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
                label={labels.effortOptions[option.value]}
                checked={option.value === value}
                hasIndicator={indicator.width > 0}
                locked={locked}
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

export function PickerSettingsSection(props: {
  showThinking: boolean;
  showWebSearch: boolean;
  locked?: boolean;
  surface: ModelPickerSurface;
  labels: ModelPickerLabels;
  controller: ModelPickerController;
}) {
  const { showThinking, showWebSearch, locked, surface, labels, controller } = props;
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
              label={labels.thinking}
              checked={controller.thinking}
              locked={locked}
              surface={surface}
              onToggle={controller.onThinkingToggle}
            />
            <EffortRadioGroup
              open={controller.thinking}
              value={controller.effort}
              locked={locked}
              surface={surface}
              labels={labels}
              onChange={controller.onEffortSelect}
            />
          </>
        )}
        {showWebSearch && (
          <PickerSwitchRow
            icon={<Globe className="size-3.5" />}
            label={labels.webSearch}
            checked={controller.webSearch}
            locked={locked}
            surface={surface}
            onToggle={controller.onWebSearchToggle}
          />
        )}
      </div>
    </>
  );
}
