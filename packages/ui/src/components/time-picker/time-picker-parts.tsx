"use client";

/**
 * TimePicker 内部子部件：scroll-snap 滚动列、浮层底栏与字段反馈。
 */
import { X } from "lucide-react";
import { useEffect, useRef } from "react";
import { timePickerColumnVariants, timePickerOptionVariants } from "./time-picker.variants.js";

export interface TimeColumnItem {
  /** 列内值：时列为显示小时（12 制为 1-12），分秒列为数值，meridiem 列为 "am"/"pm" */
  value: number | string;
  label: string;
  disabled: boolean;
}

export type ColumnKind = "hour" | "minute" | "second" | "meridiem";

interface TimeColumnProps {
  kind: ColumnKind;
  items: TimeColumnItem[];
  selected: number | string | null;
  ariaLabel: string;
  onSelect: (kind: ColumnKind, item: TimeColumnItem) => void;
}

const TYPEAHEAD_RESET_MS = 600;

/** 数字 typeahead：缓冲 600ms 内的连续数字键，匹配后跳转 */
const useTypeahead = (
  enabled: TimeColumnItem[],
  kind: ColumnKind,
  onSelect: TimeColumnProps["onSelect"],
) => {
  const bufferRef = useRef("");
  const timerRef = useRef<number>(0);

  useEffect(() => () => clearTimeout(timerRef.current), []);

  return (key: string) => {
    bufferRef.current += key;
    clearTimeout(timerRef.current);
    timerRef.current = window.setTimeout(() => {
      bufferRef.current = "";
    }, TYPEAHEAD_RESET_MS);
    const target = Number(bufferRef.current);
    const hit = enabled.find((item) => typeof item.value === "number" && item.value === target);
    if (hit) onSelect(kind, hit);
  };
};

/** 列容器键盘交互：ArrowUp/Down 步进、PageUp/Down 大跳、数字 typeahead */
const useColumnKeys =
  (
    enabled: TimeColumnItem[],
    selected: number | string | null,
    typeahead: (key: string) => void,
    commit: (index: number) => void,
  ) =>
  (event: React.KeyboardEvent) => {
    const index = enabled.findIndex((item) => item.value === selected);
    const keymap: Record<string, number> = { ArrowDown: 1, ArrowUp: -1, PageDown: 5, PageUp: -5 };
    const step = keymap[event.key];
    if (step !== undefined) {
      event.preventDefault();
      commit(Math.min(Math.max(index + step, 0), enabled.length - 1));
    } else if (/^[0-9]$/.test(event.key)) {
      event.preventDefault();
      typeahead(event.key);
    }
  };

/** 单个滚动列：选项为原生 button 并采用 roving tabindex，方向键步进同时移动焦点 */
export const TimeColumn = ({ kind, items, selected, ariaLabel, onSelect }: TimeColumnProps) => {
  const listRef = useRef<HTMLDivElement>(null);
  const enabled = items.filter((item) => !item.disabled);
  const typeahead = useTypeahead(enabled, kind, onSelect);
  const commit = (index: number) => {
    const item = enabled[index];
    if (item) onSelect(kind, item);
  };
  const handleKeyDown = useColumnKeys(enabled, selected, typeahead, commit);

  useEffect(() => {
    // 开启时滚动定位到当前值；scrollIntoView 在 jsdom 中可能不存在
    const node = listRef.current?.querySelector<HTMLElement>('[data-selected="true"]');
    node?.scrollIntoView?.({ block: "center" });
  }, []);

  useEffect(() => {
    // 键盘步进改变选中后：焦点跟随到新的选中项并滚动到可视区
    const list = listRef.current;
    if (!list?.contains(document.activeElement)) return;
    const index = enabled.findIndex((item) => item.value === selected);
    const node = list.querySelectorAll<HTMLElement>("button")[index];
    node?.focus();
    node?.scrollIntoView?.({ block: "nearest" });
  }, [selected, enabled]);

  return (
    <div
      ref={listRef}
      aria-label={ariaLabel}
      data-column={kind}
      className={timePickerColumnVariants()}
    >
      {items.map((item) => (
        <button
          key={String(item.value)}
          type="button"
          tabIndex={item.value === selected ? 0 : -1}
          aria-pressed={item.value === selected}
          disabled={item.disabled}
          data-selected={item.value === selected || undefined}
          data-disabled={item.disabled || undefined}
          className={timePickerOptionVariants({
            selected: item.value === selected,
            disabled: item.disabled,
          })}
          onClick={() => onSelect(kind, item)}
          onKeyDown={handleKeyDown}
        >
          {item.label}
        </button>
      ))}
    </div>
  );
};

const FOOTER_BTN_CLASSES =
  "h-7 cursor-pointer appearance-none rounded-md border-0 bg-transparent px-2 font-sans text-xs transition-colors duration-(--ui-duration-fast) outline-none hover:bg-accent focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring";

export const TimePickerFooter = ({
  showNow,
  nowLabel,
  doneLabel,
  onNow,
  onClose,
}: {
  showNow: boolean;
  nowLabel: string;
  doneLabel: string;
  onNow: () => void;
  onClose: () => void;
}) =>
  showNow ? (
    <div className="flex items-center justify-between border-t border-solid border-border/70 px-2 py-1.5 dark:border-white/10">
      <button
        type="button"
        onClick={onNow}
        className={`${FOOTER_BTN_CLASSES} font-medium text-foreground`}
      >
        {nowLabel}
      </button>
      <button
        type="button"
        onClick={onClose}
        className={`${FOOTER_BTN_CLASSES} text-muted-foreground hover:text-foreground`}
      >
        {doneLabel}
      </button>
    </div>
  ) : null;

export const TimePickerMessage = ({
  id,
  error,
  hint,
}: {
  id: string;
  error?: string;
  hint?: string;
}) => {
  if (error) {
    return (
      <p id={id} role="alert" className="m-0 text-xs font-medium text-destructive">
        {error}
      </p>
    );
  }
  return hint ? (
    <p id={id} className="m-0 text-xs text-muted-foreground">
      {hint}
    </p>
  ) : null;
};

/** 清空按钮：绝对定位在触发器内右侧，阻止冒泡避免触发弹层切换 */
export const ClearButton = ({ label, onClear }: { label: string; onClear: () => void }) => (
  <button
    type="button"
    aria-label={label}
    data-slot="time-picker-clear"
    onClick={(event) => {
      event.stopPropagation();
      onClear();
    }}
    className="absolute top-1/2 right-7 inline-flex size-5.5 -translate-y-1/2 cursor-pointer appearance-none items-center justify-center rounded-md border border-solid border-transparent bg-transparent text-muted-foreground outline-none transition-colors duration-(--ui-duration-fast) hover:bg-accent hover:text-foreground focus-visible:border-ring focus-visible:outline-2 focus-visible:outline-solid focus-visible:-outline-offset-2 focus-visible:outline-ring"
  >
    <X aria-hidden="true" className="size-3.5" />
  </button>
);
