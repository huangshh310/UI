/**
 * 波纹的状态逻辑：在指针按下的位置生成波纹，动画结束后移除。
 */
import { useCallback, useEffect, useRef, useState, type PointerEvent } from "react";
import type { Ripple } from "./liquid-ripple-button.types.js";

/** 波纹从起点扩散到覆盖整个按钮所需的时间 */
const RIPPLE_DURATION_MS = 650;

const prefersReducedMotion = () =>
  typeof matchMedia === "function" && matchMedia("(prefers-reduced-motion: reduce)").matches;

const detachRipple = (
  id: number,
  animations: Map<number, Animation>,
  timers: Map<number, ReturnType<typeof setTimeout>>,
) => {
  animations.get(id)?.cancel();
  animations.delete(id);
  const timer = timers.get(id);
  if (timer) {
    clearTimeout(timer);
    timers.delete(id);
  }
};

const attachRipple = (
  id: number,
  element: HTMLSpanElement,
  animations: Map<number, Animation>,
  timers: Map<number, ReturnType<typeof setTimeout>>,
  onDone: (rippleId: number) => void,
) => {
  if (animations.has(id) || timers.has(id)) return;
  if (typeof element.animate !== "function") {
    const timer = setTimeout(() => {
      timers.delete(id);
      onDone(id);
    }, RIPPLE_DURATION_MS);
    timers.set(id, timer);
    return;
  }
  const animation = element.animate(
    [
      { transform: "translate(-50%, -50%) scale(0)", opacity: 0.45 },
      { transform: "translate(-50%, -50%) scale(1)", opacity: 0 },
    ],
    { duration: RIPPLE_DURATION_MS, easing: "cubic-bezier(0.16, 1, 0.3, 1)" },
  );
  animations.set(id, animation);
  animation.onfinish = () => {
    animations.delete(id);
    onDone(id);
  };
};

export const useRipples = () => {
  const [ripples, setRipples] = useState<Ripple[]>([]);
  const nextId = useRef(0);
  const animationsRef = useRef<Map<number, Animation>>(new Map());
  const timersRef = useRef<Map<number, ReturnType<typeof setTimeout>>>(new Map());

  useEffect(() => {
    const animations = animationsRef.current;
    const timers = timersRef.current;
    return () => {
      for (const anim of animations.values()) anim.cancel();
      animations.clear();
      for (const timer of timers.values()) clearTimeout(timer);
      timers.clear();
    };
  }, []);

  /** 在指针位置生成一道波纹；直径取按钮对角线的两倍，保证从任何位置出发都能盖满 */
  const spawn = useCallback((event: PointerEvent<HTMLButtonElement>) => {
    if (prefersReducedMotion()) return;
    const rect = event.currentTarget.getBoundingClientRect();
    const ripple = {
      id: nextId.current++,
      x: event.clientX - rect.left,
      y: event.clientY - rect.top,
      size: Math.hypot(rect.width, rect.height) * 2,
    };
    setRipples((current) => [...current, ripple]);
  }, []);

  const remove = useCallback((id: number) => {
    setRipples((current) => current.filter((ripple) => ripple.id !== id));
  }, []);

  /** 波纹元素首次挂载时启动动画（去重避免重渲染重放），结束后把它从列表中移除 */
  const animate = useCallback(
    (id: number) => (element: HTMLSpanElement | null) => {
      if (!element) {
        detachRipple(id, animationsRef.current, timersRef.current);
        return;
      }
      attachRipple(id, element, animationsRef.current, timersRef.current, remove);
    },
    [remove],
  );

  return { ripples, spawn, animate };
};
