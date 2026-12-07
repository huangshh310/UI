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

const MAX_ACTIVE_WEBGL_ORBS = 6;
let activeWebGlOrbCount = 0;

const readScopePolarity = (el: Element): boolean | null => {
  const theme = el.getAttribute("data-theme");
  if (theme === "dark" || el.classList.contains("dark")) return true;
  if (theme === "light" || el.classList.contains("light")) return false;
  return null;
};

const readDarkTheme = (target?: Element | null): boolean => {
  if (typeof document === "undefined") return false;
  const scoped = target?.closest?.("[data-theme], .dark, .light") ?? document.documentElement;
  const polarity = readScopePolarity(scoped);
  if (polarity !== null) return polarity;
  return window.matchMedia?.("(prefers-color-scheme: dark)").matches ?? false;
};

export const useAutoDarkTheme = (
  darkProp: boolean | undefined,
  canvasRef?: React.RefObject<HTMLCanvasElement | null>,
) => {
  const [detected, setDetected] = useState(() => readDarkTheme(null));

  useEffect(() => {
    if (darkProp !== undefined || typeof document === "undefined") return;
    const sync = () => setDetected(readDarkTheme(canvasRef?.current));
    sync();
    const observer = new MutationObserver(sync);
    const opts = { attributes: true, attributeFilter: ["class", "data-theme"] };
    observer.observe(document.documentElement, opts);
    const scoped = canvasRef?.current?.closest?.("[data-theme], .dark, .light");
    if (scoped && scoped !== document.documentElement) observer.observe(scoped, opts);
    return () => observer.disconnect();
  }, [darkProp, canvasRef]);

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

const create2dRenderer = (
  canvas: HTMLCanvasElement,
  size: number,
  dpr: number,
): OrbRenderer | null => {
  const ctx = canvas.getContext("2d");
  if (!ctx) return null;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  return {
    draw: (cfg, time, isDark) => renderOrbFallback2dFrame(ctx, { cfg, size, time, isDark }),
    dispose: () => {},
  };
};

const createOrbRenderer = (
  canvas: HTMLCanvasElement,
  size: number,
  preferWebGl: boolean,
): OrbRenderer | null => {
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  canvas.width = Math.round(size * dpr);
  canvas.height = Math.round(size * dpr);

  const webgl: OrbWebGlEngine | null =
    preferWebGl && activeWebGlOrbCount < MAX_ACTIVE_WEBGL_ORBS
      ? createOrbWebGlEngine(canvas)
      : null;
  if (webgl) {
    activeWebGlOrbCount += 1;
    let lost = false;
    const onLost = (e: Event) => {
      e.preventDefault();
      lost = true;
    };
    const onRestored = () => {
      lost = false;
    };
    canvas.addEventListener("webglcontextlost", onLost);
    canvas.addEventListener("webglcontextrestored", onRestored);
    return {
      draw: (cfg, time, isDark, pointer) => {
        if (!lost) renderOrbWebGlFrame(webgl, { cfg, time, isDark, pointer });
      },
      dispose: () => {
        canvas.removeEventListener("webglcontextlost", onLost);
        canvas.removeEventListener("webglcontextrestored", onRestored);
        disposeOrbWebGlEngine(webgl);
        activeWebGlOrbCount = Math.max(0, activeWebGlOrbCount - 1);
      },
    };
  }

  return create2dRenderer(canvas, size, dpr);
};

interface DynamicOrbState {
  state: ThinkingOrbState;
  speed: number;
  isDark: boolean;
  paused: boolean;
}

interface LoopRefs {
  dynamic: React.RefObject<DynamicOrbState>;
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

const mountOrbLoop = (canvas: HTMLCanvasElement, renderer: OrbRenderer, refs: LoopRefs) => {
  let rafId: number | null = null;
  let visible = true;
  const canTick = () => visible && !refs.dynamic.current.paused && !refs.reduced.current;

  const drawFrame = (ts: number) => {
    rafId = null;
    const dyn = refs.dynamic.current;
    const dt = refs.last.current === 0 ? 0.016 : Math.min(ts - refs.last.current, 40) / 1000;
    refs.last.current = ts;
    stepFluidState(refs, dt, dyn.paused || refs.reduced.current);
    renderer.draw(refs.config.current, refs.time.current, dyn.isDark, refs.pointerSmooth.current);
    if (canTick()) rafId = window.requestAnimationFrame(drawFrame);
  };

  const sync = () => {
    if (canTick()) {
      if (rafId === null) {
        refs.last.current = 0;
        rafId = window.requestAnimationFrame(drawFrame);
      }
      return;
    }
    if (rafId !== null) {
      window.cancelAnimationFrame(rafId);
      rafId = null;
    }
    const dyn = refs.dynamic.current;
    refs.config.current = cloneOrbFluidConfig(dyn.state);
    renderer.draw(refs.config.current, refs.time.current, dyn.isDark, refs.pointerSmooth.current);
  };

  const observer = watchCanvasVisibility(canvas, (nextVisible) => {
    visible = nextVisible;
    if (visible) sync();
    else if (rafId !== null) {
      window.cancelAnimationFrame(rafId);
      rafId = null;
    }
  });

  drawFrame(performance.now());
  return {
    sync,
    cleanup: () => {
      observer?.disconnect();
      if (rafId !== null) window.cancelAnimationFrame(rafId);
      refs.last.current = 0;
      renderer.dispose();
    },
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
  const dynamicRef = useRef<DynamicOrbState>({ state, speed, isDark, paused });
  const configRef = useRef<OrbFluidConfig>(cloneOrbFluidConfig(state));
  const syncRef = useRef<(() => void) | null>(null);
  const timeRef = useRef(0.6);
  const lastRef = useRef(0);
  const pointerTargetRef = useRef<OrbPointer>({ x: 0, y: 0 });
  const pointerSmoothRef = useRef<OrbPointer>({ x: 0, y: 0 });
  const reducedRef = usePrefersReducedMotion();

  useEffect(() => {
    dynamicRef.current = { state, speed, isDark, paused };
    syncRef.current?.();
  }, [state, speed, isDark, paused]);

  useEffect(() => {
    const canvas = canvasRef.current;
    const renderer = canvas ? createOrbRenderer(canvas, size, !dynamicRef.current.paused) : null;
    if (!canvas || !renderer) return;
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
    const loop = mountOrbLoop(canvas, renderer, refs);
    syncRef.current = loop.sync;
    return () => {
      syncRef.current = null;
      detachPointer?.();
      loop.cleanup();
    };
  }, [canvasRef, size, interactive, reducedRef]);
};
