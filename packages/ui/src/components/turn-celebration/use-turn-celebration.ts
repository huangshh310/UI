"use client";

/**
 * useTurnCelebration：一次性回合庆祝的播放裁决 hook。
 *
 * 设计灵感来自 monocode（MIT License）的 turnCelebration.ts，按 matt-ui 约定重写：
 * - 新鲜度窗口：只有完成于 4 秒之内的回合才庆祝，重开旧会话保持安静；
 * - 播放记录按 turnId 记忆：同一 id 重挂载（标签页切换、会话窗口重排）不重播；
 * - 裁决在挂载瞬间一次性做出（useState 惰性初始化），播放窗口由定时器收口，
 *   全程零 rAF——动画本身是纯 CSS 关键帧的事。
 */
import { useCallback, useEffect, useState } from "react";
import type {
  UseTurnCelebrationOptions,
  UseTurnCelebrationResult,
} from "./turn-celebration.types.js";

/** 新鲜度窗口（毫秒）：完成超过这么久的回合不值得再庆祝 */
const FRESH_WINDOW_MS = 4000;

/**
 * 播放记录：模块级集合，跨挂载记忆哪些回合已经庆祝过。
 * 刻意的模块级语义——防重放必须穿透标签页切换与会话窗口重排导致的重挂载。
 */
const playedTurns = new Set<string>();

/** 挂载瞬间的裁决：新鲜、未播放过的回合才允许播放 */
const decideInitialPlay = (turnId: string, completedAt: number | undefined): boolean => {
  if (completedAt === undefined || playedTurns.has(turnId)) return false;
  const age = Date.now() - completedAt;
  // 未来时刻（时钟偏移）视为非法输入，不播放
  return age >= 0 && age < FRESH_WINDOW_MS;
};

/**
 * 裁决一个回合此刻是否处于庆祝播放窗口内。
 * 返回 { shouldPlay, markPlayed }；markPlayed 用于提前结束播放（并记入播放记录）。
 */
export function useTurnCelebration({
  turnId,
  completedAt,
  durationMs,
}: UseTurnCelebrationOptions): UseTurnCelebrationResult {
  const [fresh] = useState(() => decideInitialPlay(turnId, completedAt));
  const [done, setDone] = useState(false);

  useEffect(() => {
    if (!fresh) return;
    // 播放一开始即记入播放记录：即便中途卸载，重挂载也不重播
    playedTurns.add(turnId);
    const timer = window.setTimeout(() => setDone(true), Math.max(0, durationMs));
    return () => window.clearTimeout(timer);
  }, [turnId, fresh, durationMs]);

  const markPlayed = useCallback(() => {
    playedTurns.add(turnId);
    setDone(true);
  }, [turnId]);

  return { shouldPlay: fresh && !done, markPlayed };
}
