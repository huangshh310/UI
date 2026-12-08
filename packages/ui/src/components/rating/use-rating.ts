/**
 * Rating 的交互状态机。
 *
 * 受控/非受控双模、悬停预览与 slider 键盘模型集中在这里,
 * 组件本体只负责渲染与事件接线。交互语义与 matt-rating 内核逐项对称:
 * 指针按比例向上取整到星位、键盘先对齐当前值再步进、提交后悬停预览让位。
 */
import { useEffect, useMemo, useRef, useState } from "react";
import type { KeyboardEvent, MouseEvent } from "react";

/** step 的小数位数决定对齐精度:0.1 步进不会产出 0.30000000000000004 这类浮点噪声 */
const decimalPlaces = (step: number): number => {
  const text = String(step);
  const dot = text.indexOf(".");
  return dot === -1 ? 0 : text.length - dot - 1;
};

/** 值按 step 对齐并钳制在 [0, max];只在用户交互提交时应用,分数初始值保持完整填充精度 */
const alignValue = (value: number, step: number, max: number): number => {
  const aligned = Math.round(value / step) * step;
  const rounded = Number(aligned.toFixed(Math.max(decimalPlaces(step), 0)));
  return Math.min(Math.max(rounded, 0), max);
};

/** 显示值只钳制不对齐:3.5 星在 step=1 下仍渲染半颗填充 */
const clampValue = (value: number, max: number): number => Math.min(Math.max(value, 0), max);

/** 指针横向比例 → 候选值:向上对齐到所在星位,指向哪颗星就预览/提交到哪颗 */
const valueFromPointer = (
  event: MouseEvent<HTMLDivElement>,
  max: number,
  step: number,
): number | null => {
  const rect = event.currentTarget.getBoundingClientRect();
  if (rect.width === 0) return null;
  const ratio = Math.min(Math.max((event.clientX - rect.left) / rect.width, 0), 1);
  if (ratio === 0) return null;
  return alignValue(Math.ceil((ratio * max) / step) * step, step, max);
};

/** slider 键盘动作表:先把当前值对齐到 step 再步进,避免分数初始值一次跳两档 */
const keyActions = (committed: number, step: number, max: number): Record<string, number> => {
  const aligned = alignValue(committed, step, max);
  return {
    ArrowRight: alignValue(aligned + step, step, max),
    ArrowUp: alignValue(aligned + step, step, max),
    ArrowLeft: alignValue(aligned - step, step, max),
    ArrowDown: alignValue(aligned - step, step, max),
    Home: 0,
    End: max,
  };
};

/** step 规整:非有限数或小于等于 0 时回退为 1,下限 0.1;与 wc 内核同一规则 */
export const normalizeStep = (step: number): number =>
  Number.isFinite(step) && step > 0 ? Math.max(step, 0.1) : 1;

export interface UseRatingOptions {
  value?: number;
  defaultValue: number;
  max: number;
  step: number;
  interactive: boolean;
  onValueChange?: (value: number) => void;
}

export interface RatingController {
  /** 提交后的实际分值(受控时回读 value) */
  committed: number;
  /** 悬停预览时的展示值,否则等于 committed */
  displayValue: number;
  handleKeyDown: (event: KeyboardEvent<HTMLDivElement>) => void;
  handleClick: (event: MouseEvent<HTMLDivElement>) => void;
  handleMouseMove: (event: MouseEvent<HTMLDivElement>) => void;
  handleMouseLeave: () => void;
  /** 非受控时还原到初始 defaultValue;受控模式为空操作 */
  reset: () => void;
}

interface ControllerDeps {
  committed: number;
  controlled: boolean;
  defaultValue: number;
  displayValue: number;
  interactive: boolean;
  max: number;
  step: number;
  onValueChange?: (value: number) => void;
  setHoverValue: (next: number | null | ((previous: number | null) => number | null)) => void;
  setInnerValue: (next: number) => void;
}

/** 组装事件处理器与 commit/reset 动作;提取出来控制 useRating 本体的行数 */
const buildController = (deps: ControllerDeps): RatingController => {
  const {
    committed,
    controlled,
    defaultValue,
    displayValue,
    interactive,
    max,
    step,
    onValueChange,
    setHoverValue,
    setInnerValue,
  } = deps;
  const commit = (next: number): void => {
    if (!controlled) setInnerValue(next);
    // 提交后指针悬停预览必须让位,否则键盘步进结果不可见
    setHoverValue(null);
    if (next !== committed) onValueChange?.(next);
  };
  return {
    committed,
    displayValue,
    handleKeyDown: (event) => {
      if (!interactive) return;
      const next = keyActions(committed, step, max)[event.key];
      if (next === undefined) return;
      event.preventDefault();
      commit(next);
    },
    handleClick: (event) => {
      if (!interactive) return;
      const next = valueFromPointer(event, max, step);
      if (next !== null) commit(next);
    },
    handleMouseMove: (event) => {
      if (!interactive) return;
      const hover = valueFromPointer(event, max, step) ?? 0;
      setHoverValue((previous) => (previous === hover ? previous : hover));
    },
    handleMouseLeave: () => setHoverValue(null),
    reset: () => {
      if (!controlled) {
        setInnerValue(clampValue(defaultValue, max));
        setHoverValue(null);
      }
    },
  };
};

export const useRating = ({
  value,
  defaultValue,
  max,
  step: rawStep,
  interactive,
  onValueChange,
}: UseRatingOptions): RatingController => {
  const step = normalizeStep(rawStep);
  const controlled = value !== undefined;
  const [innerValue, setInnerValue] = useState(() => clampValue(defaultValue, max));
  const [hoverValue, setHoverValue] = useState<number | null>(null);
  const committed = controlled ? clampValue(value, max) : innerValue;
  const displayValue = interactive && hoverValue !== null ? hoverValue : committed;

  const controller = useMemo<RatingController>(
    () =>
      buildController({
        committed,
        controlled,
        defaultValue,
        displayValue,
        interactive,
        max,
        onValueChange,
        setHoverValue,
        setInnerValue,
        step,
      }),
    [committed, controlled, defaultValue, displayValue, interactive, max, onValueChange, step],
  );

  return controller;
};

/** 非受控表单参与:hidden input 的 reset 事件不会回写 React 状态,需要显式监听还原。
 * 返回挂到根节点的 ref;受控模式与表单缺失时为空操作。 */
export const useRatingFormReset = (
  controlled: boolean,
  reset: () => void,
): React.RefObject<HTMLDivElement | null> => {
  const rootRef = useRef<HTMLDivElement | null>(null);
  const resetRef = useRef(reset);
  useEffect(() => {
    resetRef.current = reset;
  }, [reset]);
  useEffect(() => {
    if (controlled) return;
    const form = rootRef.current?.closest("form");
    if (!form) return;
    const listener = () => resetRef.current();
    form.addEventListener("reset", listener);
    return () => form.removeEventListener("reset", listener);
  }, [controlled]);
  return rootRef;
};
