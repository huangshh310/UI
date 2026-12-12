"use client";

/**
 * VoiceWaveform：VoiceRecorder 的内部波形绘制子组件。
 *
 * 设计灵感来自 t3code（MIT License）VoiceInputPill.tsx 的直写 DOM 模式：
 * 竖条只渲染一次，实时电平在 rAF 循环里直接写进每根竖条的 style，
 * 完全绕过 React state——60fps 的可视化不该付出每帧重渲染的成本。
 *
 * 右对齐流动窗口：最新电平在最右侧竖条，历史依次向左。
 * prefers-reduced-motion 下滚动波形降级为静态电平柱：
 * 全体竖条等高，齐刷刷地跟随当前电平，不再呈现滚动的时间感。
 */
import { useEffect, useRef } from "react";
import type { RefObject } from "react";
import type { VoiceRecorderState } from "./voice-recorder.types.js";
import {
  levelToOpacity,
  levelToScale,
  VOICE_BAR_REST_SCALE,
  voiceRecorderBarVariants,
  voiceRecorderWaveformVariants,
} from "./voice-recorder.variants.js";

interface VoiceWaveformProps {
  /** 录音流程状态：只有 recording 期间 rAF 循环运转，其余状态波形定格 */
  state: VoiceRecorderState;
  /** 电平缓冲引用：rAF 每帧读取，最新值在数组末尾 */
  levelsRef: RefObject<number[]>;
  /** 竖条数量 */
  barCount: number;
  /** 减弱动效：滚动波形降级为静态电平柱 */
  reduced: boolean;
}

/** 把一帧电平写进所有竖条：绘制完全在 React 之外进行 */
const paintFrame = (
  bars: (HTMLSpanElement | null)[],
  levels: readonly number[],
  reduced: boolean,
) => {
  const count = bars.length;
  for (let i = 0; i < count; i += 1) {
    const bar = bars[i];
    if (!bar) continue;
    // 最右侧竖条（i = count-1）读取最新电平（数组末尾），向左依次取历史
    const newest = levels.at(-1) ?? 0;
    const level = reduced ? newest : (levels.at(-(count - i)) ?? 0);
    bar.style.transform = `scaleY(${levelToScale(level, reduced).toFixed(3)})`;
    bar.style.opacity = levelToOpacity(level).toFixed(3);
  }
};

export const VoiceWaveform = ({ state, levelsRef, barCount, reduced }: VoiceWaveformProps) => {
  const barsRef = useRef<(HTMLSpanElement | null)[]>([]);
  // 绘制参数经 ref 进入循环，rAF 回调闭包无需随渲染重建；提交后同步保持渲染纯净
  const paramsRef = useRef({ levelsRef, reduced });
  useEffect(() => {
    paramsRef.current = { levelsRef, reduced };
  });

  useEffect(() => {
    if (state !== "recording" || typeof requestAnimationFrame !== "function") return;
    let raf = 0;
    const tick = () => {
      paintFrame(
        barsRef.current,
        paramsRef.current.levelsRef.current ?? [],
        paramsRef.current.reduced,
      );
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [state]);

  return (
    <div
      data-slot="voice-recorder-waveform"
      aria-hidden="true"
      className={voiceRecorderWaveformVariants()}
    >
      {Array.from({ length: barCount }, (_, i) => (
        <span
          key={i}
          data-slot="voice-recorder-bar"
          ref={(el) => {
            barsRef.current[i] = el;
          }}
          className={voiceRecorderBarVariants({ state })}
          style={{ transform: `scaleY(${VOICE_BAR_REST_SCALE})` }}
        />
      ))}
    </div>
  );
};
