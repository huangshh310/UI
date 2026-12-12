"use client";

/**
 * 演示专用的模拟电平 hook：录音期间每 50ms 追加一个平滑采样。
 * 叠加两路低频噪声加少量随机抖动，看起来像说话的气息起伏。
 * 电平数组按时间先后增长（最新在末尾），与 VoiceRecorder 的注入契约一致。
 */
import { useEffect, useState } from "react";

/** 平滑的模拟电平：两路正弦噪声叠加 + 随机抖动，截断到 0.03~1 */
const smoothLevel = (t: number, seed: number): number => {
  const wave =
    Math.sin(t / 310 + seed) * 0.32 + Math.sin(t / 127 + seed * 2.7) * 0.24 + Math.random() * 0.18;
  return Math.max(0.03, Math.min(1, 0.3 + wave));
};

/** 环形缓冲容量：与组件内部缓冲一致的 160 帧窗口 */
const BUFFER_SIZE = 160;

/**
 * 注入式模拟电平：active 期间每 50ms 追加一个新采样。
 * 停止激活后保留最后的波形残影——重新激活时旧采样自然滚出窗口，
 * 无需在 effect 里同步清空（保持渲染纯净）。
 */
export const useSimulatedLevels = (active: boolean, seed = 1.7): number[] => {
  const [levels, setLevels] = useState<number[]>([]);
  useEffect(() => {
    if (!active) return;
    const timer = window.setInterval(() => {
      setLevels((current) => [...current.slice(-BUFFER_SIZE), smoothLevel(Date.now(), seed)]);
    }, 50);
    return () => window.clearInterval(timer);
  }, [active, seed]);
  return levels;
};
