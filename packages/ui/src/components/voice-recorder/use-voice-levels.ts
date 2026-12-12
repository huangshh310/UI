"use client";

/**
 * useVoiceLevels：MediaStream → 归一化电平环形缓冲。
 *
 * 设计灵感来自 synara（MIT License）voiceRecorder.ts 的 RMS 电平采样与
 * t3code（MIT License）VoiceInputPill 的环形缓冲，按 matt-ui 约定重写为
 * 独立的可选 hook：AnalyserNode 以 rAF 节奏读取时域波形、计算 RMS、
 * 归一化后推入固定长度的环形缓冲。
 *
 * 缓冲是可变引用而非 React state——逐帧电平直通波形 DOM，
 * 不为 60fps 的可视化付出每帧一次 React 重渲染的成本。
 *
 * 本 hook 不调用 getUserMedia：流的获取与权限请求始终是使用方的事。
 */
import { useEffect, useRef } from "react";
import type { VoiceLevelsRef } from "./voice-recorder.types.js";

/** 环形缓冲容量：约 2.6 秒的电平历史（60fps 下 160 帧） */
const LEVEL_BUFFER_SIZE = 160;
/** 归一化增益：日常说话的 RMS 远低于 1，放大 3.2 倍后截断到 0~1 */
const RMS_GAIN = 3.2;

/** 从 AnalyserNode 读取当前帧的归一化 RMS 电平（0~1） */
const readLevel = (analyser: AnalyserNode, samples: Uint8Array<ArrayBuffer>): number => {
  analyser.getByteTimeDomainData(samples);
  let sumOfSquares = 0;
  for (const sample of samples) {
    // 时域字节以 128 为零点，偏差归一化到 ±1
    const centered = (sample - 128) / 128;
    sumOfSquares += centered * centered;
  }
  const rms = Math.sqrt(sumOfSquares / Math.max(1, samples.length));
  return Math.min(1, rms * RMS_GAIN);
};

/**
 * 分析外部传入的麦克风流，把实时电平写入环形缓冲。
 * 返回 { levelsRef }：数组最新值在末尾，消费者以 rAF 节奏读取。
 * stream 为 null 时缓冲保持静默；卸载或换流时完整释放音频图。
 */
export function useVoiceLevels(stream: MediaStream | null | undefined): VoiceLevelsRef {
  const levelsRef = useRef<number[]>([]);

  useEffect(() => {
    // 环境或输入不支持时静默退出：组件降级为基线波形
    if (!stream || typeof AudioContext !== "function") return;
    const context = new AudioContext();
    const source = context.createMediaStreamSource(stream);
    const analyser = context.createAnalyser();
    analyser.fftSize = 512;
    analyser.smoothingTimeConstant = 0.55;
    source.connect(analyser);
    // 分析图不接入 destination：纯旁听，不回放麦克风声音

    const samples = new Uint8Array(analyser.fftSize);
    levelsRef.current = [];
    let raf = 0;
    const pump = () => {
      const buffer = levelsRef.current;
      buffer.push(readLevel(analyser, samples));
      if (buffer.length > LEVEL_BUFFER_SIZE) buffer.splice(0, buffer.length - LEVEL_BUFFER_SIZE);
      raf = window.requestAnimationFrame(pump);
    };
    raf = window.requestAnimationFrame(pump);

    return () => {
      window.cancelAnimationFrame(raf);
      source.disconnect();
      analyser.disconnect();
      void context.close().catch(() => undefined);
    };
  }, [stream]);

  return { levelsRef };
}
