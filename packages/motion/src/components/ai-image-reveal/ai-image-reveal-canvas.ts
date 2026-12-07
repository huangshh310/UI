"use client";

/**
 * AiImageReveal 画布驱动与图像预加载 Hook：
 * 管理容器尺寸监听、潜空间去噪帧循环与图像加载状态切换。
 */
import { useEffect, useLayoutEffect, useState } from "react";
import {
  createGrainTile,
  createLatentColorField,
  drawDiffusionFrame,
} from "./ai-image-reveal-draw.js";
import type { AiImageRevealPhase } from "./ai-image-reveal.types.js";

const useIsoLayoutEffect = typeof window !== "undefined" ? useLayoutEffect : useEffect;

export interface RevealEngineState {
  mode: "idle" | "gather" | "hold";
  gatherStart: number;
  refined: boolean;
  latentImg: HTMLCanvasElement | null;
  kick: () => void;
  halt?: () => void;
}

export const useRevealBoxSize = (ref: React.RefObject<HTMLDivElement | null>) => {
  const [size, setSize] = useState({ w: 0, h: 0 });
  useIsoLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    const sync = () => {
      const w = Math.round(el.clientWidth);
      const h = Math.round(el.clientHeight);
      if (w && h) setSize((prev) => (prev.w === w && prev.h === h ? prev : { w, h }));
    };
    sync();
    if (typeof ResizeObserver !== "function") return;
    const ro = new ResizeObserver(sync);
    ro.observe(el);
    return () => ro.disconnect();
  }, [ref]);
  return size;
};

interface CanvasLoopOptions {
  w: number;
  h: number;
  colors?: string[];
  durationRef: React.RefObject<number>;
  onRefine: () => void;
}

const advanceGatherProgress = (
  eng: RevealEngineState,
  now: number,
  duration: number,
  onRefine: () => void,
  stop: () => void,
): number => {
  if (eng.mode !== "gather") return 0;
  if (eng.gatherStart < 0) eng.gatherStart = now;
  const dur = Math.max(0.45, duration * 0.36);
  const progress = Math.min(1, (now - eng.gatherStart) / 1000 / dur);
  if (!eng.refined && progress >= 0.82) {
    eng.refined = true;
    onRefine();
  }
  if (progress >= 1) {
    eng.mode = "hold";
    stop();
  }
  return progress;
};

export const runCanvasLoop = (
  canvas: HTMLCanvasElement,
  ctx: CanvasRenderingContext2D,
  eng: RevealEngineState,
  opts: CanvasLoopOptions,
) => {
  const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
  canvas.width = Math.round(opts.w * dpr);
  canvas.height = Math.round(opts.h * dpr);
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  const grain = createGrainTile();

  let raf = 0;
  let last = performance.now();
  let t = 0;
  const stop = () => {
    window.cancelAnimationFrame(raf);
    raf = 0;
  };
  const frame = (now: number) => {
    raf = window.requestAnimationFrame(frame);
    t += Math.min(0.05, (now - last) / 1000);
    last = now;
    const progress = advanceGatherProgress(eng, now, opts.durationRef.current, opts.onRefine, stop);
    drawDiffusionFrame(ctx, eng.latentImg, grain, {
      w: opts.w,
      h: opts.h,
      t,
      progress,
      colors: opts.colors,
    });
  };
  const start = () => {
    if (raf || eng.mode === "hold") return;
    last = performance.now();
    raf = window.requestAnimationFrame(frame);
  };
  eng.kick = start;
  eng.halt = stop;
  start();
  return () => {
    stop();
    eng.kick = () => {};
    eng.halt = undefined;
  };
};

interface ImageLoaderOptions {
  src?: string | null;
  waiting: boolean;
  runId: number;
  w: number;
  h: number;
  density: number;
  crossOrigin: "" | "anonymous" | "use-credentials";
  reduce: boolean;
  onPhase: (phase: AiImageRevealPhase, src: string | null) => void;
  onError: () => void;
}

export const useImageLoaderEffect = (
  engineRef: React.RefObject<RevealEngineState>,
  opts: ImageLoaderOptions,
) => {
  const { src, waiting, runId, w, h, density, crossOrigin, reduce, onPhase, onError } = opts;

  useEffect(() => {
    const eng = engineRef.current;
    eng.mode = "idle";
    eng.refined = false;
    eng.latentImg = null;
    eng.kick();
    if (runId < 0 || !src || waiting || (!reduce && !w)) return;

    let alive = true;
    const img = new Image();
    if (crossOrigin) img.crossOrigin = crossOrigin;
    img.decoding = "async";
    const handleError = () => {
      if (!alive) return;
      eng.mode = "hold";
      eng.halt?.();
      onPhase("error", null);
      onError();
    };
    const handleLoad = () => {
      if (!alive) return;
      if (reduce) return onPhase("refine", src);
      eng.latentImg = createLatentColorField(img, w, h, density);
      eng.gatherStart = -1;
      eng.refined = false;
      eng.mode = "gather";
      onPhase("gather", src);
      eng.kick();
    };
    img.addEventListener("load", handleLoad);
    img.addEventListener("error", handleError);
    img.src = src;
    return () => {
      alive = false;
      img.removeEventListener("load", handleLoad);
      img.removeEventListener("error", handleError);
    };
  }, [engineRef, src, waiting, runId, w, h, density, crossOrigin, reduce, onPhase, onError]);
};
