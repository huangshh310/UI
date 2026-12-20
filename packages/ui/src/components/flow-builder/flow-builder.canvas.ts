/**
 * FlowBuilder 的画布交互：鼠标拖拽平移、打开时居中、键盘在阅读顺序中移动。
 */
import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type KeyboardEvent,
  type PointerEvent,
  type RefObject,
} from "react";
import { flowEntries, type FlowEntry } from "./flow-builder.model.js";
import type { FlowStep } from "./flow-builder.types.js";

export interface FlowPanControl {
  panning: boolean;
  onPointerDown: (event: PointerEvent<HTMLDivElement>) => void;
  onPointerMove: (event: PointerEvent<HTMLDivElement>) => void;
  onPointerUp: () => void;
  onPointerCancel: () => void;
}

/** 画布拖拽平移：只在空白处按下才平移，不干扰按钮 */
export function useFlowPan(canvasRef: RefObject<HTMLDivElement | null>): FlowPanControl {
  const drag = useRef<{ x: number; y: number; left: number; top: number } | null>(null);
  const [panning, setPanning] = useState(false);
  const onPointerDown = useCallback(
    (event: PointerEvent<HTMLDivElement>) => {
      const canvas = canvasRef.current;
      if (!canvas || event.button !== 0) return;
      if ((event.target as HTMLElement).closest("button, [role='menu']")) return;
      drag.current = {
        x: event.clientX,
        y: event.clientY,
        left: canvas.scrollLeft,
        top: canvas.scrollTop,
      };
      setPanning(true);
      canvas.setPointerCapture(event.pointerId);
    },
    [canvasRef],
  );
  const onPointerMove = useCallback(
    (event: PointerEvent<HTMLDivElement>) => {
      const canvas = canvasRef.current;
      const start = drag.current;
      if (!canvas || !start) return;
      canvas.scrollLeft = start.left - (event.clientX - start.x);
      canvas.scrollTop = start.top - (event.clientY - start.y);
    },
    [canvasRef],
  );
  const endPan = useCallback(() => {
    drag.current = null;
    setPanning(false);
  }, []);
  return { panning, onPointerDown, onPointerMove, onPointerUp: endPan, onPointerCancel: endPan };
}

/** 只滚动画布，不挪动页面或抢焦点。节点已完整露出时保留手动平移位置。 */
function followStep(canvas: HTMLDivElement, step: HTMLElement) {
  const frame = canvas.getBoundingClientRect();
  const rect = step.getBoundingClientRect();
  const outsideY = rect.top < frame.top + 20 || rect.bottom > frame.bottom - 20;
  const outsideX = rect.left < frame.left + 16 || rect.right > frame.right - 16;
  if (!outsideY && !outsideX) return;
  // 给下一条连线留出空间，同时让当前分支与上游步骤仍然可见。
  const margin = Math.min(56, Math.max(0, (frame.height - rect.height) / 2));
  const top =
    canvas.scrollTop +
    (rect.top < frame.top + 20
      ? rect.top - frame.top - margin
      : rect.bottom - frame.bottom + margin);
  const left = canvas.scrollLeft + rect.left - frame.left - (frame.width - rect.width) / 2;
  canvas.scrollTo({
    top: outsideY
      ? Math.max(0, Math.min(top, canvas.scrollHeight - frame.height - 24))
      : canvas.scrollTop,
    left: outsideX ? left : canvas.scrollLeft,
    behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth",
  });
}

export function useFlowCenter(canvasRef: RefObject<HTMLDivElement | null>, activeId?: string) {
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const direction = getComputedStyle(canvas).direction === "rtl" ? -1 : 1;
    canvas.scrollLeft = (direction * (canvas.scrollWidth - canvas.clientWidth)) / 2;
  }, [canvasRef]);
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas?.clientHeight || activeId === undefined) return;
    const step = canvas.querySelector<HTMLElement>(
      '[data-slot="flow-builder-step"][data-status="running"]',
    );
    if (step) followStep(canvas, step);
  }, [canvasRef, activeId]);
}

export interface FlowKeyboardOptions {
  steps: readonly FlowStep[];
  rootRef: RefObject<HTMLDivElement | null>;
  onSelect: (id: string | null) => void;
  /** 只读时传入空操作 */
  onMove: (id: string, delta: -1 | 1) => void;
  onRemove?: (id: string) => void;
  /** 只读时传入空操作 */
  onUndo: () => void;
}

/** 聚焦某个步骤卡片 */
export function focusFlowStep(root: HTMLElement | null, id: string | null) {
  if (!root || !id) return;
  const card = root.querySelector<HTMLButtonElement>(
    `[data-step="${id}"] [data-slot="flow-builder-card"]`,
  );
  card?.focus();
}

/** 阅读顺序跳转键 → 目标下标；非跳转键返回 null */
function readingJump(key: string, index: number, length: number): number | null {
  if (key === "ArrowDown") return index + 1;
  if (key === "ArrowUp") return index - 1;
  if (key === "Home") return 0;
  if (key === "End") return length - 1;
  return null;
}

/** 修饰键与编辑键的动作表；命中返回动作，未命中返回 null */
function editAction(
  event: KeyboardEvent<HTMLButtonElement>,
  id: string,
  options: FlowKeyboardOptions,
): (() => void) | null {
  const key = event.key;
  if ((event.metaKey || event.ctrlKey) && key.toLowerCase() === "z") return options.onUndo;
  if (event.altKey && key === "ArrowUp") return () => options.onMove(id, -1);
  if (event.altKey && key === "ArrowDown") return () => options.onMove(id, 1);
  if (key === "Backspace") return () => options.onRemove?.(id);
  if (key === "Escape") return () => options.onSelect(null);
  return null;
}

/** 步骤卡片上的按键：方向键在阅读顺序中移动，Alt+方向排序，Backspace 删除，Cmd/Ctrl+Z 撤销 */
export function useFlowKeyboard(options: FlowKeyboardOptions) {
  const { steps, rootRef } = options;
  return useCallback(
    (event: KeyboardEvent<HTMLButtonElement>, id: string) => {
      const action = editAction(event, id, options);
      if (action) {
        if (event.key !== "Escape") event.preventDefault();
        action();
        return;
      }
      const entries: FlowEntry[] = flowEntries(steps);
      const index = entries.findIndex((entry) => entry.step.id === id);
      const jump = index < 0 ? null : readingJump(event.key, index, entries.length);
      if (jump === null) return;
      event.preventDefault();
      const target = entries[Math.max(0, Math.min(entries.length - 1, jump))];
      if (target) focusFlowStep(rootRef.current, target.step.id);
    },
    [steps, rootRef, options],
  );
}

/** 结构变更后聚焦目标步骤；rAF 里执行，晚于 Base UI Menu 关闭时的焦点归还 */
export function useFlowFocusAfterRemove(rootRef: RefObject<HTMLDivElement | null>) {
  const pending = useRef<string | null | undefined>(undefined);
  const request = useCallback((id: string | null) => {
    pending.current = id;
  }, []);
  useEffect(() => {
    if (pending.current === undefined) return;
    // 不挂清理：每次提交的 effect 重跑不得取消尚未执行的聚焦帧；
    // 回调执行时若组件已卸载，rootRef.current 为 null，自然空操作。
    requestAnimationFrame(() => {
      const id = pending.current;
      if (id === undefined) return;
      pending.current = undefined;
      if (id === null) {
        rootRef.current
          ?.querySelector<HTMLButtonElement>("[data-slot='flow-builder-start']")
          ?.focus();
        return;
      }
      focusFlowStep(rootRef.current, id);
    });
  });
  return request;
}
