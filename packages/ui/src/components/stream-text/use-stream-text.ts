"use client";

/**
 * useStreamText：流式文本的平滑揭示 hook。
 *
 * 网络 delta 通常以约 100ms 的块状到达，直接渲染会显得一顿一顿。
 * 这个 hook 用 requestAnimationFrame 把已到达的文本按自适应速度匀速揭示：
 * 速度随积压自适应（低通平滑避免跳变）、切点对齐到词边界与代理对、
 * React 提交量化到最少间隔。非流式、减少动态效果或非追加更新时直出原文。
 *
 * 节奏引擎见 stream-reveal.ts 的纯函数，这里只做 React 接线。
 */
import { useEffect, useRef, useState } from "react";
import { alignStreamCut, createStreamRevealState, stepStreamReveal } from "./stream-reveal.js";

const prefersReducedMotion = (): boolean =>
  typeof window !== "undefined" &&
  typeof window.matchMedia === "function" &&
  window.matchMedia("(prefers-reduced-motion: reduce)").matches;

export interface UseStreamTextResult {
  /** 当前应渲染的文本前缀（已对齐到安全边界） */
  text: string;
  /** 是否还有未揭示的内容（可用于光标闪烁或进行中样式） */
  revealing: boolean;
  /** 未揭示积压是否大到应降级表现（粘贴整段代码式的突发冲刷） */
  burst: boolean;
}

/**
 * 突发降档的积压阈值（字符）：一次 delta 把积压推过这条线时，
 * 揭示以最高速度排干（引擎侧由 STREAM_MAX_CHARS_PER_SECOND 封顶），
 * 表现层的逐词动画随之关闭——几百个词同时淡入只剩噪音。
 */
export const STREAM_BURST_BACKLOG_CHARS = 240;

/** 揭示引擎跨帧持有的全部可变引用，hook 以一组 ref 承载 */
interface StreamLoopRefs {
  target: { current: string };
  state: { current: ReturnType<typeof createStreamRevealState> };
  emitted: { current: number };
  raf: { current: number | null };
  tick: { current: (now: number) => void };
}

const cancelFrame = (refs: StreamLoopRefs) => {
  if (refs.raf.current !== null && typeof cancelAnimationFrame === "function") {
    cancelAnimationFrame(refs.raf.current);
  }
  refs.raf.current = null;
};

const scheduleFrame = (refs: StreamLoopRefs) => {
  if (refs.raf.current !== null || typeof requestAnimationFrame !== "function") return;
  refs.raf.current = requestAnimationFrame((now) => {
    refs.raf.current = null;
    refs.tick.current(now);
  });
};

/** 单帧步进：推进引擎、按量化节奏提交对齐后的前缀；未排干则续帧，排干后休眠 */
const createTick = (refs: StreamLoopRefs, setRevealed: (text: string) => void) => (now: number) => {
  const target = refs.target.current;
  const step = stepStreamReveal(refs.state.current, now, target.length, refs.emitted.current);
  if (step.emitCount !== null) {
    refs.emitted.current = step.emitCount;
    // 追平后直接用全文（跳过对齐开销）；否则对齐到安全边界
    const count =
      step.emitCount >= target.length ? target.length : alignStreamCut(target, step.emitCount);
    setRevealed(target.slice(0, count));
  }
  if (!step.done) scheduleFrame(refs);
};

/** 文本更新同步：非流式/减少动态/非追加一律立即吸附；尾部追加则唤醒揭示循环 */
const syncTarget = (
  refs: StreamLoopRefs,
  text: string,
  animate: boolean,
  setRevealed: (text: string) => void,
) => {
  const previousTarget = refs.target.current;
  const isAppendOnly = text.length >= previousTarget.length && text.startsWith(previousTarget);
  refs.target.current = text;

  if (!animate || !isAppendOnly) {
    cancelFrame(refs);
    refs.state.current = createStreamRevealState(text.length);
    refs.emitted.current = text.length;
    setRevealed(text);
    return;
  }

  if (text.length > refs.state.current.shown) {
    scheduleFrame(refs);
  }
};

/**
 * 平滑揭示流式文本。
 * @param text 当前已到达的完整文本
 * @param streaming 是否仍在流式输出；结束的一瞬间立即吸附到全文，不拖尾
 */
export const useStreamText = (text: string, streaming = true): UseStreamTextResult => {
  const [revealed, setRevealed] = useState(text);
  const animate = streaming && !prefersReducedMotion();

  // 最新全文镜像到 ref，rAF 循环读取时不必随每次 delta 重新订阅
  const refs: StreamLoopRefs = {
    target: useRef(text),
    state: useRef(createStreamRevealState(text.length)),
    emitted: useRef(text.length),
    raf: useRef<number | null>(null),
    tick: useRef<(now: number) => void>(() => undefined),
  };

  // 挂载时装配 tick（而非渲染期写入，保持 hook 对 React Compiler 友好）；
  // tick 全部通过 ref 读取，一次装配永久新鲜
  useEffect(() => {
    refs.tick.current = createTick(refs, setRevealed);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    syncTarget(refs, text, animate, setRevealed);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [text, animate]);

  useEffect(
    () => () => cancelFrame(refs),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [],
  );

  if (!animate) {
    return { text, revealing: false, burst: false };
  }
  return {
    text: revealed,
    revealing: revealed.length < text.length,
    burst: text.length - revealed.length > STREAM_BURST_BACKLOG_CHARS,
  };
};
