"use client";

/**
 * TimePicker 控制器：受控/非受控值、浮层开合、输入会话（draft）与各部件 props 组装。
 */
import { useEffect, useId, useMemo, useRef, useState } from "react";
import { DEFAULT_TIME_PICKER_LABELS } from "./time-picker.model.js";
import type { TimePickerInputProps } from "./time-picker-input.js";
import type { TimePickerProps } from "./time-picker.types.js";
import {
  formatTimeDisplay,
  isValidTime,
  parseTimeInput,
  resolveInitialParts,
  serializeTime,
  snapTime,
  validOrNull,
} from "./time-utils.js";
import type { TimeOptions, TimeParts } from "./time-utils.js";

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

export const useTimePickerController = (props: TimePickerProps) => {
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
