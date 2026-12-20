// 本文件由 scripts/generate-registry.mjs 从组件源码生成，请勿手工修改。
"use client";

/**
 * TimePicker：时间选择器。值模型为 "HH:mm" / "HH:mm:ss"（24h 存储）或 null，
 * 触发器为可键盘输入的文本框（输入解析 + 失焦/Enter 步长吸附，非法回退并报错），
 * 浮层为 scroll-snap 滚动列（时/分/秒/上下午），支持 min/max、禁用谓词与表单隐藏 input。
 * 浮层锚定输入框（Positioner anchor），输入框不担任 popover 触发器以免打字被切换语义干扰。
 * 交互与状态逻辑集中在 use-time-picker-controller，本文件只做部件装配。
 */

import { cn } from "@/lib/utils";
import { Popover } from "@base-ui/react/popover";
import { cva } from "class-variance-authority";
import { Clock, X } from "lucide-react";
import { type CSSProperties, useEffect, useId, useMemo, useRef, useState } from "react";

export const timePickerTriggerVariants = cva(
  "group inline-flex w-full cursor-text items-center justify-between gap-2.5 border border-solid font-sans text-foreground transition-[border-color,background-color,box-shadow] duration-(--ui-duration-fast) outline-none focus-visible:border-ring focus-visible:ring-1 focus-visible:ring-ring focus-visible:ring-inset disabled:pointer-events-none disabled:opacity-50 data-popup-open:border-ring",
  {
    variants: {
      variant: {
        default:
          "border-input bg-card shadow-2xs hover:border-foreground/22 dark:hover:border-white/22",
        filled:
          "border-transparent bg-secondary/75 hover:bg-secondary data-popup-open:bg-card dark:bg-white/7 dark:hover:bg-white/11",
        elevated:
          "border-border/85 bg-card shadow-[0_2px_8px_-2px_rgba(0,0,0,0.06),0_1px_2px_rgba(0,0,0,0.04)] hover:border-foreground/20 dark:border-white/12 dark:shadow-[0_4px_16px_-4px_rgba(0,0,0,0.5)]",
      },
      size: {
        sm: "h-8.5 px-2.5 text-xs",
        md: "h-9.5 px-3 text-sm",
        lg: "h-11 px-3.5 text-sm",
      },
      radius: {
        md: "rounded-lg",
        lg: "rounded-xl",
        pill: "rounded-full",
      },
      invalid: {
        true: "border-destructive hover:border-destructive data-popup-open:border-destructive focus-visible:border-destructive focus-visible:ring-destructive dark:border-destructive dark:hover:border-destructive",
        false: "",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "md",
      radius: "md",
      invalid: false,
    },
  },
);

export const timePickerPopupVariants = cva(
  "origin-(--transform-origin) overflow-hidden border border-solid border-border/80 bg-popover/96 text-popover-foreground shadow-[0_10px_30px_-8px_rgba(0,0,0,0.12),0_2px_6px_-1px_rgba(0,0,0,0.04)] outline-none backdrop-blur-xl transition-[transform,opacity] duration-(--ui-duration-normal) ease-[cubic-bezier(0.34,1.56,0.64,1)] data-ending-style:-translate-y-0.5 data-ending-style:scale-[0.98] data-ending-style:opacity-0 data-starting-style:-translate-y-1 data-starting-style:scale-[0.97] data-starting-style:opacity-0 motion-reduce:transition-none dark:border-white/10 dark:bg-popover/95 dark:shadow-[0_18px_40px_-10px_rgba(0,0,0,0.65)]",
  {
    variants: {
      radius: {
        md: "rounded-xl",
        lg: "rounded-2xl",
        pill: "rounded-2xl",
      },
    },
    defaultVariants: {
      radius: "md",
    },
  },
);

/** 滚动列：scroll-snap 吸附，隐藏滚动条 */
export const timePickerColumnVariants = cva(
  "flex h-40 w-14 flex-col gap-0.5 overflow-y-auto overscroll-contain scroll-smooth py-16 [scrollbar-width:none] snap-y snap-proximity motion-reduce:scroll-auto focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none [&::-webkit-scrollbar]:hidden",
);

export const timePickerOptionVariants = cva(
  "flex h-8 shrink-0 cursor-pointer snap-center items-center justify-center rounded-md font-mono text-[13px] tabular-nums transition-colors duration-(--ui-duration-fast)",
  {
    variants: {
      selected: {
        true: "bg-signal/12 font-medium text-foreground dark:bg-signal/20",
        false: "text-muted-foreground hover:bg-accent/70 hover:text-foreground",
      },
      disabled: {
        true: "pointer-events-none opacity-35",
        false: "",
      },
    },
    defaultVariants: {
      selected: false,
      disabled: false,
    },
  },
);
export type TimePickerVariant = "default" | "filled" | "elevated";
export type TimePickerSize = "sm" | "md" | "lg";
export type TimePickerRadius = "md" | "lg" | "pill";

/** 组件内部生成的界面文案 */
export interface TimePickerLabels {
  /** 默认占位文字与默认无障碍名称 */
  placeholder: string;
  /** 浮层底栏「现在」按钮 */
  now: string;
  /** 浮层底栏「完成」按钮 */
  done: string;
  /** 清空按钮无障碍名称 */
  clear: string;
  /** 输入无法解析时的错误提示 */
  invalidFormat: string;
  /** 输入超出 min/max 或落在禁用时段时的错误提示 */
  outOfRange: string;
  /** 小时列无障碍名称 */
  hour: string;
  /** 分钟列无障碍名称 */
  minute: string;
  /** 秒列无障碍名称 */
  second: string;
  /** 上下午列无障碍名称 */
  meridiem: string;
  /** 上午选项 */
  am: string;
  /** 下午选项 */
  pm: string;
}

export interface TimePickerProps {
  /** 受控值："HH:mm" / "HH:mm:ss"（24h 存储）或 null */
  value?: string | null;
  /** 非受控初始值 */
  defaultValue?: string | null;
  /** 值变更回调 */
  onValueChange?: (value: string | null) => void;
  /** 受控浮层打开状态 */
  open?: boolean;
  /** 非受控初始浮层打开状态 */
  defaultOpen?: boolean;
  /** 浮层打开状态变化回调 */
  onOpenChange?: (open: boolean) => void;
  /** 精度：分钟或秒 */
  granularity?: TimeGranularity;
  /** 显示制式：12 或 24 小时；存储恒为 24h */
  hourCycle?: 12 | 24;
  /** 分钟步长，吸附与滚动列均按此分档 */
  step?: number;
  /** 最早可选时间（"HH:mm" 或 "HH:mm:ss"） */
  min?: string;
  /** 最晚可选时间 */
  max?: string;
  /** 自定义不可用时段谓词，接收序列化时间串 */
  isTimeUnavailable?: (time: string) => boolean;
  /** 本地化语言标签；缺省时使用运行环境语言 */
  locale?: string;
  /** 覆盖输入框中时间值的展示格式，接收 "HH:mm" / "HH:mm:ss" */
  formatValue?: (value: string) => string;
  /** 覆盖组件内部文案 */
  labels?: Partial<TimePickerLabels>;
  /** 有值时是否显示清空按钮 */
  clearable?: boolean;
  /** 浮层底部是否显示「现在」快捷键 */
  showNow?: boolean;
  /** 字段标签 */
  label?: string;
  /** 辅助提示说明 */
  hint?: string;
  /** 校验错误提示（非空时切换无效态与 aria-invalid） */
  error?: string;
  /** 占位文案，默认 labels.placeholder */
  placeholder?: string;
  /** 触发器视觉风格 */
  variant?: TimePickerVariant;
  /** 触发器高度与字号 */
  size?: TimePickerSize;
  /** 触发器圆角风格 */
  radius?: TimePickerRadius;
  /** 弹层水平对齐方式 */
  align?: "start" | "center" | "end";
  /** 表单提交字段名；提供后渲染隐藏 input 同步值 */
  name?: string;
  required?: boolean;
  readOnly?: boolean;
  disabled?: boolean;
  className?: string;
  style?: CSSProperties;
  "aria-label"?: string;
}
interface BuiltColumns {
  hours: TimeColumnItem[];
  minutes: TimeColumnItem[];
  seconds: TimeColumnItem[];
  meridiems: TimeColumnItem[];
  meridiem: "am" | "pm";
}

/** 生成四列选项：禁用判定以「该值与当前其他部分组合后是否可选」为准 */
const buildColumns = (parts: TimeParts, opts: TimeOptions): BuiltColumns => {
  const meridiem = parts.hour >= 12 ? "pm" : "am";
  const invalid = (next: TimeParts) => !isValidTime(next, opts);
  const minuteStops = Array.from({ length: Math.ceil(60 / opts.step) }, (_, i) => i * opts.step);

  const hoursRaw = Array.from({ length: 24 }, (_, h) => ({
    value: toDisplayHour(h, opts.hourCycle),
    label: pad2(toDisplayHour(h, opts.hourCycle)),
    disabled: minuteStops.every((m) => invalid({ ...parts, hour: h, minute: m })),
  }));
  // 12 小时制下 0-11 与 12-23 显示值重复，去重保留首份
  const hours = hoursRaw.filter(
    (item, index, arr) => arr.findIndex((x) => x.value === item.value) === index,
  );
  const minutes = minuteStops.map((m) => ({
    value: m,
    label: pad2(m),
    disabled: invalid({ ...parts, minute: m }),
  }));
  const seconds = Array.from({ length: 60 }, (_, s) => ({
    value: s,
    label: pad2(s),
    disabled: invalid({ ...parts, second: s }),
  }));
  const meridiems = (["am", "pm"] as const).map((m) => ({
    value: m as string,
    label: opts.labels[m],
    disabled: invalid({ ...parts, hour: toHour24(toDisplayHour(parts.hour, 12), m) }),
  }));
  return { hours, minutes, seconds, meridiems, meridiem };
};

interface TimeColumnsProps {
  parts: TimeParts;
  opts: TimeOptions;
  onCommit: (next: TimeParts) => void;
}

/** 滚动列组：点击或键盘选择后组合出新时间并提交 */
const TimeColumns = ({ parts, opts, onCommit }: TimeColumnsProps) => {
  const { hours, minutes, seconds, meridiems, meridiem } = buildColumns(parts, opts);

  const handleSelect = (kind: ColumnKind, item: TimeColumnItem) => {
    onCommit(nextPartsForSelect(parts, kind, item, opts.hourCycle, meridiem));
  };

  const selectedHour = toDisplayHour(parts.hour, opts.hourCycle);
  const shared = { onSelect: handleSelect };
  const { labels } = opts;
  return (
    <div className="flex divide-x divide-solid divide-border/60 px-1 dark:divide-white/10">
      <TimeColumn
        kind="hour"
        ariaLabel={labels.hour}
        items={hours}
        selected={selectedHour}
        {...shared}
      />
      <TimeColumn
        kind="minute"
        ariaLabel={labels.minute}
        items={minutes}
        selected={parts.minute}
        {...shared}
      />
      {opts.granularity === "second" && (
        <TimeColumn
          kind="second"
          ariaLabel={labels.second}
          items={seconds}
          selected={parts.second}
          {...shared}
        />
      )}
      {opts.hourCycle === 12 && (
        <TimeColumn
          kind="meridiem"
          ariaLabel={labels.meridiem}
          items={meridiems}
          selected={meridiem}
          {...shared}
        />
      )}
    </div>
  );
};

/** 组合式提交：点击/键盘选择某列档位后，与当前其余部分合成新的完整时间 */
const nextPartsForSelect = (
  parts: TimeParts,
  kind: ColumnKind,
  item: TimeColumnItem,
  hourCycle: 12 | 24,
  meridiem: "am" | "pm",
): TimeParts => {
  const next = { ...parts };
  if (kind === "hour") {
    next.hour = hourCycle === 24 ? Number(item.value) : toHour24(Number(item.value), meridiem);
  } else if (kind === "minute") {
    next.minute = Number(item.value);
  } else if (kind === "second") {
    next.second = Number(item.value);
  } else {
    next.hour = toHour24(toDisplayHour(parts.hour, 12), item.value as "am" | "pm");
  }
  return next;
};
interface TimePickerInputProps {
  bindRef: (node: HTMLInputElement | null) => void;
  inputId: string;
  popupId: string;
  messageId?: string;
  open: boolean;
  value: string;
  placeholder: string;
  clearLabel: string;
  ariaLabel: string;
  invalid: boolean;
  canClear: boolean;
  disabled?: boolean;
  readOnly?: boolean;
  required?: boolean;
  variant: TimePickerVariant;
  size: TimePickerSize;
  radius: TimePickerRadius;
  onOpen: () => void;
  onClear: () => void;
  onChange: (text: string) => void;
  onBlurInput: () => void;
  onKeyInput: (key: string) => void;
}

const TimePickerInput = ({ bindRef, popupId, ...p }: TimePickerInputProps) => (
  <div className="relative">
    <input
      ref={bindRef}
      id={p.inputId}
      type="text"
      role="combobox"
      aria-expanded={p.open}
      aria-controls={popupId}
      aria-invalid={p.invalid || undefined}
      aria-describedby={p.messageId}
      aria-label={p.ariaLabel}
      disabled={p.disabled}
      readOnly={p.readOnly}
      required={p.required}
      placeholder={p.placeholder}
      value={p.value}
      className={cn(
        timePickerTriggerVariants({
          variant: p.variant,
          size: p.size,
          radius: p.radius,
          invalid: p.invalid,
        }),
        p.canClear && "pr-12",
        !p.canClear && "pr-9",
      )}
      onClick={p.onOpen}
      onFocus={p.onOpen}
      onChange={(event) => p.onChange(event.target.value)}
      onBlur={p.onBlurInput}
      onKeyDown={(event) => p.onKeyInput(event.key)}
    />
    {p.canClear && <ClearButton label={p.clearLabel} onClear={p.onClear} />}
    <Clock
      aria-hidden="true"
      className="pointer-events-none absolute top-1/2 right-2.5 size-4 -translate-y-1/2 text-muted-foreground"
    />
  </div>
);
interface TimeColumnItem {
  /** 列内值：时列为显示小时（12 制为 1-12），分秒列为数值，meridiem 列为 "am"/"pm" */
  value: number | string;
  label: string;
  disabled: boolean;
}

type ColumnKind = "hour" | "minute" | "second" | "meridiem";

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
const TimeColumn = ({ kind, items, selected, ariaLabel, onSelect }: TimeColumnProps) => {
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
  "h-7 cursor-pointer appearance-none rounded-md border-0 bg-transparent px-2 font-sans text-xs transition-colors duration-(--ui-duration-fast) outline-none hover:bg-accent focus-visible:ring-2 focus-visible:ring-ring";

const TimePickerFooter = ({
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

const TimePickerMessage = ({ id, error, hint }: { id: string; error?: string; hint?: string }) => {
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
const ClearButton = ({ label, onClear }: { label: string; onClear: () => void }) => (
  <button
    type="button"
    aria-label={label}
    data-slot="time-picker-clear"
    onClick={(event) => {
      event.stopPropagation();
      onClear();
    }}
    className="absolute top-1/2 right-7 inline-flex size-5.5 -translate-y-1/2 cursor-pointer appearance-none items-center justify-center rounded-md border border-solid border-transparent bg-transparent text-muted-foreground outline-none transition-colors duration-(--ui-duration-fast) hover:bg-accent hover:text-foreground focus-visible:border-ring focus-visible:ring-1 focus-visible:ring-ring focus-visible:ring-inset"
  >
    <X aria-hidden="true" className="size-3.5" />
  </button>
);
interface TimePickerPopupProps {
  popupId: string;
  anchor: HTMLInputElement | null;
  align: "start" | "center" | "end";
  radius: TimePickerRadius;
  parts: TimeParts;
  opts: TimeOptions;
  showNow: boolean;
  onCommit: (next: TimeParts) => void;
  onNow: () => void;
  onClose: () => void;
}

const TimePickerPopup = ({
  popupId,
  anchor,
  align,
  radius,
  parts,
  opts,
  showNow,
  onCommit,
  onNow,
  onClose,
}: TimePickerPopupProps) => (
  <Popover.Portal>
    <Popover.Positioner
      anchor={anchor}
      sideOffset={6}
      align={align}
      className="z-(--ui-z-popover) outline-none"
    >
      <Popover.Popup
        id={popupId}
        initialFocus={false}
        className={timePickerPopupVariants({ radius })}
      >
        <TimeColumns parts={parts} opts={opts} onCommit={onCommit} />
        <TimePickerFooter
          showNow={showNow}
          nowLabel={opts.labels.now}
          doneLabel={opts.labels.done}
          onNow={onNow}
          onClose={() => {
            onClose();
            anchor?.focus();
          }}
        />
      </Popover.Popup>
    </Popover.Positioner>
  </Popover.Portal>
);
export const DEFAULT_TIME_PICKER_LABELS: TimePickerLabels = {
  placeholder: "选择时间",
  now: "现在",
  done: "完成",
  clear: "清空时间",
  invalidFormat: "无法识别的时间格式",
  outOfRange: "该时间不在可选范围内",
  hour: "小时",
  minute: "分钟",
  second: "秒",
  meridiem: "上午或下午",
  am: "上午",
  pm: "下午",
};
interface TimeParts {
  hour: number;
  minute: number;
  second: number;
}

type TimeGranularity = "minute" | "second";

const pad2 = (n: number) => String(n).padStart(2, "0");

/** 解析 "HH:mm" / "HH:mm:ss"，非法返回 null */
const parseTimeValue = (value: string): TimeParts | null => {
  const match = /^(\d{1,2}):(\d{2})(?::(\d{2}))?$/.exec(value.trim());
  if (!match) return null;
  const hour = Number(match[1]);
  const minute = Number(match[2]);
  const second = match[3] === undefined ? 0 : Number(match[3]);
  if (hour > 23 || minute > 59 || second > 59) return null;
  return { hour, minute, second };
};

/** 按精度序列化：minute 精度丢弃秒 */
const serializeTime = (parts: TimeParts, granularity: TimeGranularity) =>
  granularity === "second"
    ? `${pad2(parts.hour)}:${pad2(parts.minute)}:${pad2(parts.second)}`
    : `${pad2(parts.hour)}:${pad2(parts.minute)}`;

const toSecondsOfDay = (parts: TimeParts, granularity: TimeGranularity) =>
  parts.hour * 3600 + parts.minute * 60 + (granularity === "second" ? parts.second : 0);

/** 分钟步长吸附：按四舍五入贴到最近的 step 倍数，跨小时/跨日自动进位回绕 */
const snapTime = (parts: TimeParts, step: number): TimeParts => {
  const totalMinutes = parts.hour * 60 + parts.minute;
  const snapped = Math.round(totalMinutes / step) * step;
  const hour = Math.floor(snapped / 60) % 24;
  return { hour, minute: snapped % 60, second: parts.second };
};

/** 约束判定：min/max 边界与使用方谓词（谓词接收完整序列化串） */
const isValidTime = (
  parts: TimeParts,
  opts: {
    granularity: TimeGranularity;
    min?: string;
    max?: string;
    isTimeUnavailable?: (time: string) => boolean;
  },
) => {
  const target = toSecondsOfDay(parts, opts.granularity);
  const min = opts.min ? parseTimeValue(opts.min) : null;
  const max = opts.max ? parseTimeValue(opts.max) : null;
  if (min && target < toSecondsOfDay(min, opts.granularity)) return false;
  if (max && target > toSecondsOfDay(max, opts.granularity)) return false;
  if (opts.isTimeUnavailable?.(serializeTime(parts, opts.granularity))) return false;
  return true;
};

/** 触发器展示文本：locale + 制式格式化，如「14:05」「下午2:05」；locale 缺省时使用运行环境语言 */
const formatTimeDisplay = (
  value: string,
  opts: { locale: string | undefined; hourCycle: 12 | 24; granularity: TimeGranularity },
): string | null => {
  const parts = parseTimeValue(value);
  if (!parts) return null;
  const date = new Date(2000, 0, 1, parts.hour, parts.minute, parts.second);
  const formatter = new Intl.DateTimeFormat(opts.locale, {
    hour: "2-digit",
    minute: "2-digit",
    ...(opts.granularity === "second" ? { second: "2-digit" as const } : {}),
    hourCycle: opts.hourCycle === 12 ? "h12" : "h23",
  });
  return formatter.format(date);
};

/** 12 小时制列显示值（0/12 都显示为 12） */
const toDisplayHour = (hour24: number, hourCycle: 12 | 24) =>
  hourCycle === 24 ? hour24 : hour24 % 12 === 0 ? 12 : hour24 % 12;

/** 12 小时制列值换算回 24 小时存储值 */
const toHour24 = (displayHour: number, meridiem: "am" | "pm") => {
  if (meridiem === "am") return displayHour === 12 ? 0 : displayHour;
  return displayHour === 12 ? 12 : displayHour + 12;
};

const stripMeridiem = (input: string): { text: string; meridiem: "am" | "pm" | null } => {
  let meridiem: "am" | "pm" | null = null;
  const text = input
    .replace(/(上午|下午|a\.?m\.?|p\.?m\.?)/gi, (token) => {
      meridiem = /^p|^下午/i.test(token) ? "pm" : "am";
      return "";
    })
    .trim();
  return { text, meridiem };
};

const parseDigitString = (digits: string): { hour: number; minute: number } | null => {
  if (digits.length <= 2) {
    const hour = Number(digits);
    return hour <= 23 ? { hour, minute: 0 } : null;
  }
  if (digits.length <= 4) {
    const hour = Number(digits.slice(0, digits.length - 2));
    const minute = Number(digits.slice(-2));
    return hour <= 23 && minute <= 59 ? { hour, minute } : null;
  }
  return null;
};

const applyMeridiem = (hour: number, meridiem: "am" | "pm" | null) => {
  if (!meridiem) return hour;
  if (hour > 12) return -1;
  if (meridiem === "am") return hour === 12 ? 0 : hour;
  return hour === 12 ? 12 : hour + 12;
};

const parseSegmentedInput = (text: string) => {
  const segs = text.split(":").map((seg) => seg.trim());
  if (segs.length < 2 || segs.length > 3 || segs.some((seg) => !/^\d{1,2}$/.test(seg))) {
    return null;
  }
  const hour = Number(segs[0]);
  const minute = Number(segs[1]);
  const second = segs[2] === undefined ? 0 : Number(segs[2]);
  if (hour > 24 || minute > 59 || second > 59) return null;
  return { hour, minute, second };
};

const parseBareDigits = (text: string) => {
  const digits = text.replace(/\D/g, "");
  if (!digits) return null;
  const parsed = parseDigitString(digits);
  return parsed ? { ...parsed, second: 0 } : null;
};

/**
 * 解析自由键盘输入：支持「930」「14:30」「下午2:30」「2:30 pm」等。
 * 返回 null 表示无法解析；不做 step 吸附与约束判定（由调用方负责）。
 */
const parseTimeInput = (input: string): TimeParts | null => {
  const { text, meridiem } = stripMeridiem(input);
  if (!text) return null;
  const raw = text.includes(":") ? parseSegmentedInput(text) : parseBareDigits(text);
  if (!raw) return null;
  const hour = applyMeridiem(raw.hour, meridiem);
  return hour >= 0 && hour <= 23 ? { ...raw, hour } : null;
};

/** 滚动列与约束判定共享的解析后配置 */
interface TimeOptions {
  granularity: TimeGranularity;
  hourCycle: 12 | 24;
  step: number;
  locale: string | undefined;
  /** 已合并默认值的界面文案 */
  labels: TimePickerLabels;
  min?: string;
  max?: string;
  isTimeUnavailable?: (time: string) => boolean;
}

/** 约束校验：null 或越界/禁用时段返回 null */
const validOrNull = (parts: TimeParts | null, opts: TimeOptions) =>
  parts && isValidTime(parts, opts) ? parts : null;

/** 浮层初始位置：当前值 > min 起始 > 午夜 */
const resolveInitialParts = (value: string | null, opts: TimeOptions): TimeParts => {
  const parsed = value ? parseTimeValue(value) : null;
  if (parsed) return parsed;
  const fromMin = opts.min ? parseTimeValue(opts.min) : null;
  return fromMin ?? { hour: 0, minute: 0, second: 0 };
};
const useTimePickerState = (props: TimePickerProps, opts: TimeOptions) => {
  const [innerOpen, setInnerOpen] = useState(props.defaultOpen ?? false);
  const [innerValue, setInnerValue] = useState<string | null>(props.defaultValue ?? null);
  const [parts, setParts] = useState<TimeParts>(() =>
    resolveInitialParts(props.value ?? props.defaultValue ?? null, opts),
  );
  const current = props.value !== undefined ? props.value : innerValue;
  const open = props.open ?? innerOpen;

  const setOpen = (next: boolean) => {
    if (next === open) return;
    if (props.open === undefined) setInnerOpen(next);
    props.onOpenChange?.(next);
  };

  const commit = (next: TimeParts | null) => {
    const serialized = next ? serializeTime(next, opts.granularity) : null;
    if (props.value === undefined) setInnerValue(serialized);
    props.onValueChange?.(serialized);
  };

  const commitParts = (next: TimeParts) => {
    setParts(next);
    if (isValidTime(next, opts)) commit(next);
  };

  const clear = () => {
    commit(null);
    setParts(resolveInitialParts(null, opts));
  };

  const now = () => {
    const date = new Date();
    const raw = { hour: date.getHours(), minute: date.getMinutes(), second: date.getSeconds() };
    commitParts(snapTime(raw, opts.step));
  };

  return { open, setOpen, current, parts, setParts, commit, commitParts, clear, now };
};

type PickerState = ReturnType<typeof useTimePickerState>;

/** 格式化展示文本：formatValue 优先，否则按 locale + 制式 + 精度 */
const useDisplayText = (
  current: string | null,
  opts: TimeOptions,
  formatValue: TimePickerProps["formatValue"],
) => {
  if (!current) return null;
  if (formatValue) return formatValue(current);
  return formatTimeDisplay(current, {
    locale: opts.locale,
    hourCycle: opts.hourCycle,
    granularity: opts.granularity,
  });
};

const useDraftInput = (state: PickerState, opts: TimeOptions, display: string | null) => {
  const [draft, setDraft] = useState<string | null>(null);
  const [inputError, setInputError] = useState<string | null>(null);

  // 外部值变化时（列选择/Now/Clear 提交）结束输入会话，让输入框回到格式化值；
  // 用户正在输入（draft 与旧 display 不同）则保留其编辑内容
  const prevDisplayRef = useRef(display);
  useEffect(() => {
    if (display !== prevDisplayRef.current && draft !== null && draft === prevDisplayRef.current) {
      setDraft(null);
      setInputError(null);
    }
    prevDisplayRef.current = display;
  }, [display, draft]);

  const resetDraft = () => {
    setDraft(null);
    setInputError(null);
  };

  const commitDraft = (raw: string) => {
    const trimmed = raw.trim();
    if (!trimmed) {
      state.clear();
      resetDraft();
      return;
    }
    const parsed = parseTimeInput(trimmed);
    const valid = validOrNull(parsed ? snapTime(parsed, opts.step) : null, opts);
    if (valid) {
      state.setParts(valid);
      state.commit(valid);
      resetDraft();
    } else {
      setInputError(parsed ? opts.labels.outOfRange : opts.labels.invalidFormat);
    }
  };

  return { draft, inputError, resetDraft, commitDraft, setDraft, setInputError };
};

type DraftInput = ReturnType<typeof useDraftInput>;

/** 输入框交互回调：变更、失焦提交与 Enter/Escape 键 */
const buildInputHandlers = (state: PickerState, input: DraftInput, display: string | null) => ({
  onChange: (text: string) => {
    input.setDraft(text);
    input.setInputError(null);
  },
  onBlurInput: () => {
    if (input.draft !== null && input.draft !== (display ?? "")) input.commitDraft(input.draft);
    else input.resetDraft();
  },
  onKeyInput: (key: string) => {
    if (key === "Enter") {
      if (input.draft !== null) input.commitDraft(input.draft);
      state.setOpen(false);
    } else if (key === "Escape") {
      input.resetDraft();
    }
  },
});

/** 解析 props 为运行时配置：默认值合并 */
const resolveTimeOptions = (
  props: TimePickerProps,
  labels: TimeOptions["labels"],
): TimeOptions => ({
  granularity: props.granularity ?? "minute",
  hourCycle: props.hourCycle ?? 24,
  step: props.step ?? 5,
  locale: props.locale,
  labels,
  min: props.min,
  max: props.max,
  isTimeUnavailable: props.isTimeUnavailable,
});

interface InputAssembly {
  props: TimePickerProps;
  state: PickerState;
  input: DraftInput;
  display: string | null;
  error: string | undefined;
  inactive: boolean;
  canClear: boolean;
  baseId: string;
  labels: TimeOptions["labels"];
  bindRef: (node: HTMLInputElement | null) => void;
}

/** 外观与无障碍字段：placeholder、aria、变体与值文本 */
const buildStaticInputProps = (a: InputAssembly) => ({
  bindRef: a.bindRef,
  inputId: `${a.baseId}-trigger`,
  popupId: `${a.baseId}-popup`,
  messageId: a.error || a.props.hint ? `${a.baseId}-message` : undefined,
  open: a.state.open,
  value: a.input.draft ?? a.display ?? "",
  placeholder: a.props.placeholder ?? a.labels.placeholder,
  clearLabel: a.labels.clear,
  invalid: Boolean(a.error),
  canClear: a.canClear,
  disabled: a.props.disabled,
  readOnly: a.props.readOnly,
  required: a.props.required,
  ...resolveVariantProps(a.props, a.labels),
});

const resolveVariantProps = (props: TimePickerProps, labels: TimeOptions["labels"]) => ({
  ariaLabel: props["aria-label"] ?? props.label ?? labels.placeholder,
  variant: props.variant ?? "default",
  size: props.size ?? "md",
  radius: props.radius ?? "md",
});

/** 交互回调字段：开合、清空与键盘/输入处理 */
const buildBehaviorProps = (a: InputAssembly) => ({
  onOpen: () => {
    if (!a.inactive) a.state.setOpen(true);
  },
  onClear: () => {
    a.state.clear();
    a.input.resetDraft();
  },
  ...buildInputHandlers(a.state, a.input, a.display),
});

/** 输入框部件的完整 props */
const buildInputProps = (a: InputAssembly): TimePickerInputProps => ({
  ...buildStaticInputProps(a),
  ...buildBehaviorProps(a),
});

const useTimePickerController = (props: TimePickerProps) => {
  const baseId = useId();
  const [anchor, setAnchor] = useState<HTMLInputElement | null>(null);
  const labels = useMemo(
    () => ({ ...DEFAULT_TIME_PICKER_LABELS, ...props.labels }),
    [props.labels],
  );
  const opts: TimeOptions = resolveTimeOptions(props, labels);
  const state = useTimePickerState(props, opts);
  const display = useDisplayText(state.current, opts, props.formatValue);
  const input = useDraftInput(state, opts, display);

  const error = props.error ?? input.inputError ?? undefined;
  const inactive = Boolean(props.disabled) || Boolean(props.readOnly);
  const canClear = Boolean((props.clearable ?? true) && state.current && !inactive);

  const inputProps = buildInputProps({
    props,
    state,
    input,
    display,
    error,
    inactive,
    canClear,
    baseId,
    labels,
    bindRef: setAnchor,
  });

  return {
    state,
    opts,
    error,
    anchor,
    inputProps,
    popupId: `${baseId}-popup`,
    triggerId: `${baseId}-trigger`,
    labelId: `${baseId}-label`,
    messageId: `${baseId}-message`,
    hiddenValue: state.current ?? "",
    hasMessage: Boolean(error || props.hint),
  };
};
export const TimePicker = (props: TimePickerProps) => {
  const controller = useTimePickerController(props);
  const { state } = controller;

  return (
    <div
      data-slot="time-picker"
      className={cn("flex w-full max-w-xs flex-col gap-1.5 font-sans", props.className)}
      style={props.style}
    >
      {props.label && (
        <label
          id={controller.labelId}
          htmlFor={controller.triggerId}
          className="text-[13px] font-medium tracking-tight text-foreground"
        >
          {props.label}
        </label>
      )}
      {props.name && <input type="hidden" name={props.name} value={controller.hiddenValue} />}
      <Popover.Root
        open={state.open}
        onOpenChange={(next) => !props.readOnly && state.setOpen(next)}
      >
        <TimePickerInput {...controller.inputProps} />
        <TimePickerPopup
          popupId={controller.popupId}
          anchor={controller.anchor}
          align={props.align ?? "start"}
          radius={props.radius ?? "md"}
          parts={state.parts}
          opts={controller.opts}
          showNow={props.showNow ?? false}
          onCommit={state.commitParts}
          onNow={state.now}
          onClose={() => state.setOpen(false)}
        />
      </Popover.Root>
      <TimePickerMessage id={controller.messageId} error={controller.error} hint={props.hint} />
    </div>
  );
};
