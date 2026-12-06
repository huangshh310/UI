/**
 * ThinkingOrb 的 WebGL/2D 双引擎渲染循环、离屏可见性监听、指针视差与减动效响应。
 */
import { useEffect, useRef, useState } from "react";
import {
  ORB_FLUID_CONFIGS,
  cloneOrbFluidConfig,
  lerpOrbFluidConfig,
  type OrbFluidConfig,
} from "./thinking-orb-config.js";
import { renderOrbFallback2dFrame } from "./thinking-orb-render.js";
import {
  createOrbWebGlEngine,
  disposeOrbWebGlEngine,
  renderOrbWebGlFrame,
  type OrbWebGlEngine,
} from "./thinking-orb-shader.js";
import type { ThinkingOrbState } from "./thinking-orb.types.js";

const readDarkTheme = (): boolean => {
  if (typeof document === "undefined") return false;
  const root = document.documentElement;
  if (root.getAttribute("data-theme") === "dark" || root.classList.contains("dark")) return true;
  if (root.getAttribute("data-theme") === "light" || root.classList.contains("light")) return false;
  return window.matchMedia?.("(prefers-color-scheme: dark)").matches ?? false;
};

export const useAutoDarkTheme = (darkProp: boolean | undefined) => {
  const [detected, setDetected] = useState(readDarkTheme);

  useEffect(() => {
    if (darkProp !== undefined || typeof document === "undefined") return;
    const sync = () => setDetected(readDarkTheme());
    sync();
    const observer = new MutationObserver(sync);
    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["class", "data-theme"],
    });
    return () => observer.disconnect();
  }, [darkProp]);

  return darkProp ?? detected;
};

const usePrefersReducedMotion = () => {
  const ref = useRef(false);
  useEffect(() => {
    if (typeof window === "undefined" || typeof window.matchMedia !== "function") return;
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    const sync = () => {
      ref.current = media.matches;
    };
    sync();
    media.addEventListener("change", sync);
    return () => media.removeEventListener("change", sync);
  }, []);
  return ref;
};

const watchCanvasVisibility = (canvas: HTMLCanvasElement, onChange: (visible: boolean) => void) => {
  if (typeof IntersectionObserver !== "function") return undefined;
  const observer = new IntersectionObserver(
    ([entry]) => onChange(entry ? entry.isIntersecting || entry.intersectionRatio > 0 : true),
    { rootMargin: "100px 0px" },
  );
  observer.observe(canvas);
  return observer;
};

interface OrbPointer {
  x: number;
  y: number;
}

interface OrbRenderer {
  draw: (cfg: OrbFluidConfig, time: number, isDark: boolean, pointer: OrbPointer) => void;
  dispose: () => void;
}

const createOrbRenderer = (canvas: HTMLCanvasElement, size: number): OrbRenderer | null => {
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  canvas.width = Math.round(size * dpr);
  canvas.height = Math.round(size * dpr);

  const webgl: OrbWebGlEngine | null = createOrbWebGlEngine(canvas);
  if (webgl) {
    return {
      draw: (cfg, time, isDark, pointer) =>
        renderOrbWebGlFrame(webgl, { cfg, time, isDark, pointer }),
      dispose: () => disposeOrbWebGlEngine(webgl),
    };
  }

  const ctx = canvas.getContext("2d");
  if (!ctx) return null;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  return {
    draw: (cfg, time, isDark) => renderOrbFallback2dFrame(ctx, { cfg, size, time, isDark }),
    dispose: () => {},
  };
};

interface LoopRefs {
  dynamic: React.RefObject<{ state: ThinkingOrbState; speed: number }>;
  config: React.RefObject<OrbFluidConfig>;
  time: React.RefObject<number>;
  last: React.RefObject<number>;
  reduced: React.RefObject<boolean>;
  pointerTarget: React.RefObject<OrbPointer>;
  pointerSmooth: React.RefObject<OrbPointer>;
}

const stepFluidState = (refs: LoopRefs, dt: number, frozen: boolean) => {
  const dyn = refs.dynamic.current;
  const target = ORB_FLUID_CONFIGS[dyn.state] ?? ORB_FLUID_CONFIGS.working;
  if (frozen) {
    refs.config.current = cloneOrbFluidConfig(dyn.state);
    return;
  }
  const k = 1 - Math.exp(-dt * 4.8);
  lerpOrbFluidConfig(refs.config.current, target, k);
  refs.time.current += dt * dyn.speed * refs.config.current.flowSpeed;
  const pk = 1 - Math.exp(-dt * 7.5);
  refs.pointerSmooth.current.x +=
    (refs.pointerTarget.current.x - refs.pointerSmooth.current.x) * pk;
  refs.pointerSmooth.current.y +=
    (refs.pointerTarget.current.y - refs.pointerSmooth.current.y) * pk;
};

const mountOrbLoop = (
  canvas: HTMLCanvasElement,
  renderer: OrbRenderer,
  opts: { isDark: boolean; paused: boolean },
  refs: LoopRefs,
) => {
  let rafId: number | null = null;
  let visible = true;
  const canTick = () => visible && !opts.paused && !refs.reduced.current;

  const drawFrame = (ts: number) => {
    const dt = refs.last.current === 0 ? 0.016 : Math.min(ts - refs.last.current, 40) / 1000;
    refs.last.current = ts;
    stepFluidState(refs, dt, opts.paused || refs.reduced.current);
    renderer.draw(refs.config.current, refs.time.current, opts.isDark, refs.pointerSmooth.current);
    rafId = canTick() ? window.requestAnimationFrame(drawFrame) : null;
  };

  const observer = watchCanvasVisibility(canvas, (nextVisible) => {
    visible = nextVisible;
    if (canTick() && rafId === null) {
      refs.last.current = 0;
      rafId = window.requestAnimationFrame(drawFrame);
    } else if (!visible && rafId !== null) {
      window.cancelAnimationFrame(rafId);
      rafId = null;
    }
  });

  drawFrame(performance.now());
  return () => {
    observer?.disconnect();
    if (rafId !== null) window.cancelAnimationFrame(rafId);
    refs.last.current = 0;
    renderer.dispose();
  };
};

const attachPointerParallax = (
  canvas: HTMLCanvasElement,
  interactive: boolean,
  targetRef: React.RefObject<OrbPointer>,
) => {
  const host = canvas.parentElement;
  if (!interactive || !host) return undefined;
  const onMove = (e: PointerEvent) => {
    const rect = host.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    targetRef.current = {
      x: ((e.clientX - rect.left) / rect.width - 0.5) * 2,
      y: ((e.clientY - rect.top) / rect.height - 0.5) * 2,
    };
  };
  const onLeave = () => {
    targetRef.current = { x: 0, y: 0 };
  };
  host.addEventListener("pointermove", onMove);
  host.addEventListener("pointerleave", onLeave);
  return () => {
    host.removeEventListener("pointermove", onMove);
    host.removeEventListener("pointerleave", onLeave);
  };
};

interface OrbFluidLoopOptions {
  state: ThinkingOrbState;
  size: number;
  speed: number;
  isDark: boolean;
  paused: boolean;
  interactive: boolean;
}

export const useOrbFluidLoop = (
  canvasRef: React.RefObject<HTMLCanvasElement | null>,
  opts: OrbFluidLoopOptions,
) => {
  const { state, size, speed, isDark, paused, interactive } = opts;
  const dynamicRef = useRef({ state, speed });
  const configRef = useRef<OrbFluidConfig>(cloneOrbFluidConfig(state));
  const rendererRef = useRef<OrbRenderer | null>(null);
  const timeRef = useRef(0.6);
  const lastRef = useRef(0);
  const pointerTargetRef = useRef<OrbPointer>({ x: 0, y: 0 });
  const pointerSmoothRef = useRef<OrbPointer>({ x: 0, y: 0 });
  const reducedRef = usePrefersReducedMotion();

  useEffect(() => {
    dynamicRef.current = { state, speed };
    if (!paused && !reducedRef.current) return;
    configRef.current = cloneOrbFluidConfig(state);
    rendererRef.current?.draw(configRef.current, timeRef.current, isDark, pointerSmoothRef.current);
  }, [state, speed, isDark, paused, reducedRef]);

  useEffect(() => {
    const canvas = canvasRef.current;
    const renderer = canvas ? createOrbRenderer(canvas, size) : null;
    if (!canvas || !renderer) return;
    rendererRef.current = renderer;
    const detachPointer = attachPointerParallax(canvas, interactive, pointerTargetRef);
    const refs: LoopRefs = {
      dynamic: dynamicRef,
      config: configRef,
      time: timeRef,
      last: lastRef,
      reduced: reducedRef,
      pointerTarget: pointerTargetRef,
      pointerSmooth: pointerSmoothRef,
    };
    const cleanup = mountOrbLoop(canvas, renderer, { isDark, paused }, refs);
    return () => {
      detachPointer?.();
      cleanup();
      rendererRef.current = null;
    };
  }, [canvasRef, size, isDark, paused, interactive, reducedRef]);
};
