/**
 * WorkTicker 的轮换调度 hook：单行 ticker 的帧状态机。
 *
 * 设计灵感来自 monocode（MIT）的 MonoWorkTicker，按 matt-ui 风格重写：
 * - 每条进行中状态最短停留 HOLD_MS，防止状态流刷屏抖动；
 * - 动画播放中到达的新状态不打断当次滚动，播完后直接跳到最新（突发合并，不排队积压）；
 * - prefers-reduced-motion 下跳过等待与滑入滑出，直接替换文本。
 */
import { useEffect, useRef, useState } from "react";
import type { WorkTickerItem } from "./work-ticker.types.js";
import { WORK_TICKER_HOLD_MS, WORK_TICKER_TICK_MS } from "./work-ticker.variants.js";

/** 一帧画面：当前行、正在滑出的旧行与递增的轮换序号 */
export interface WorkTickerFrame {
  current: WorkTickerItem;
  previous: WorkTickerItem | null;
  sequence: number;
}

/** 内容级相等：id、文案、进行中标记与图标引用完全一致才视为同一状态 */
const sameItem = (a: WorkTickerItem, b: WorkTickerItem): boolean =>
  a.id === b.id && a.label === b.label && Boolean(a.live) === Boolean(b.live) && a.icon === b.icon;

/** 减弱动效偏好探测（SSR/jsdom 无 matchMedia 时保守视为不减弱） */
const prefersReducedMotion = (): boolean =>
  typeof window !== "undefined" &&
  typeof window.matchMedia === "function" &&
  window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/**
 * 计算新状态的轮换等待时长。
 * 三条约束取最大：动画播放中不打断（TICK_MS）、进行中状态最短停留（HOLD_MS）、
 * 再扣除自上次轮换起已经流逝的时间；减弱动效时恒为 0。
 */
const rotationDelay = (playing: boolean, incomingLive: boolean, elapsed: number): number => {
  const animationGuard = playing ? WORK_TICKER_TICK_MS : 0;
  const holdGuard = incomingLive ? WORK_TICKER_HOLD_MS : 0;
  return Math.max(0, Math.max(animationGuard, holdGuard) - elapsed);
};

/**
 * 驱动单行 ticker 的轮换状态机。
 * 返回当前帧；调用方只负责按 frame 渲染轨道行。
 */
export function useWorkTicker(item: WorkTickerItem): WorkTickerFrame {
  const [frame, setFrame] = useState<WorkTickerFrame>(() => ({
    current: item,
    previous: null,
    sequence: 0,
  }));
  // null 哨兵：假时钟环境下 performance.now() 合法值可以是 0，不能用 0 作未初始化标记
  const lastRotatedAt = useRef<number | null>(null);

  // 首条状态自挂载起即已可见，最短停留从挂载时刻起算（effect 内写 ref，保持 render 纯净）
  useEffect(() => {
    if (lastRotatedAt.current === null) lastRotatedAt.current = performance.now();
  }, []);

  // 新状态到达：按突发合并规则调度轮换
  useEffect(() => {
    if (sameItem(frame.current, item)) return;
    const reduced = prefersReducedMotion();
    const elapsed =
      lastRotatedAt.current === null ? Infinity : performance.now() - lastRotatedAt.current;
    const delay = reduced ? 0 : rotationDelay(Boolean(frame.previous), Boolean(item.live), elapsed);

    const rotate = () => {
      lastRotatedAt.current = performance.now();
      setFrame((prev) => ({
        current: item,
        previous: reduced ? null : prev.current,
        sequence: prev.sequence + 1,
      }));
    };

    if (delay === 0) {
      rotate();
      return;
    }
    const timer = window.setTimeout(rotate, delay);
    return () => window.clearTimeout(timer);
  }, [item, frame]);

  // 滚动动画结束后裁掉滑出的旧行；sequence 守卫避免误裁更新的轮换
  useEffect(() => {
    if (!frame.previous) return;
    const sequence = frame.sequence;
    const timer = window.setTimeout(() => {
      setFrame((current) =>
        current.sequence === sequence ? { ...current, previous: null } : current,
      );
    }, WORK_TICKER_TICK_MS);
    return () => window.clearTimeout(timer);
  }, [frame.sequence, frame.previous]);

  return frame;
}
