// 本文件由 scripts/generate-registry.mjs 从 packages/ui 的源码生成，请勿手工修改。
"use client";

/**
 * UxElement：承载自包含交互式 UI 元素的 React 宿主组件。
 *
 * 自动桥接 matt-ui 的浅色/深色 Design Token、去重注入作用域 CSS、
 * 支持流式宽度与等比缩放适配，并在 React 严格模式与卸载时完整回收所有资源。
 */

import { cn } from "@/lib/utils";
import { type ComponentProps, type RefObject, useEffect, useRef, useState } from "react";

/** 单个可交互 UX/UI 元素的声明规格 */
export interface UxElementSpec {
  /** 样式作用域标识，例如 "001" */
  readonly id: string;
  /** 组件 slug，例如 "liquid-glass-button" */
  readonly slug: string;
  /** 是否随容器宽度流动 */
  readonly fluid?: boolean;
  /** 作用域隔离后的 CSS（.uNNN） */
  readonly css: string;
  /** 语义 HTML 结构（根元素带 class="ux uNNN"） */
  readonly html: string;
  /** 元素交互脚本 */
  readonly script: string;
}

export interface UxElementProps extends ComponentProps<"div"> {
  /** 元素规格定义 */
  spec: UxElementSpec;
  /** 局部主题覆盖；默认继承宿主文档的浅色/深色主题 */
  theme?: "light" | "dark";
  /** 强制启用减少动态效果模式；默认跟随系统 prefers-reduced-motion */
  reducedMotion?: boolean;
  /** 是否按容器宽度等比自适应缩放（常用于画廊卡片预览） */
  fit?: boolean;
}
interface ListenerEntry {
  target: EventTarget;
  type: string;
  listener: EventListenerOrEventListenerObject;
  options: boolean | AddEventListenerOptions | undefined;
}

interface TrackedResources {
  listeners: ListenerEntry[];
  timeouts: Set<number>;
  intervals: Set<number>;
  rafs: Set<number>;
  observers: Set<{ disconnect: () => void }>;
}

const createFallbackMediaQuery = (query: string, matches: boolean): MediaQueryList =>
  ({
    matches,
    media: query,
    onchange: null,
    addListener: () => {},
    removeListener: () => {},
    addEventListener: () => {},
    removeEventListener: () => {},
    dispatchEvent: () => false,
  }) as unknown as MediaQueryList;

const safeMatchMedia = (query: string, reducedMotion?: boolean): MediaQueryList => {
  if (reducedMotion !== undefined && query.includes("prefers-reduced-motion")) {
    return createFallbackMediaQuery(query, reducedMotion);
  }
  if (typeof window !== "undefined" && typeof window.matchMedia === "function") {
    return window.matchMedia(query);
  }
  return createFallbackMediaQuery(query, false);
};

const createTrackedTimers = (resources: TrackedResources) => {
  const scopedSetTimeout = ((handler: TimerHandler, timeout?: number, ...args: unknown[]) => {
    const id = window.setTimeout(
      (...innerArgs: unknown[]) => {
        resources.timeouts.delete(id);
        if (typeof handler === "function") handler(...innerArgs);
      },
      timeout,
      ...args,
    );
    resources.timeouts.add(id);
    return id;
  }) as typeof window.setTimeout;

  const scopedClearTimeout = (id?: number) => {
    if (id === undefined) return;
    resources.timeouts.delete(id);
    window.clearTimeout(id);
  };

  const scopedSetInterval = ((handler: TimerHandler, timeout?: number, ...args: unknown[]) => {
    const id = window.setInterval(handler, timeout, ...args);
    resources.intervals.add(id);
    return id;
  }) as typeof window.setInterval;

  const scopedClearInterval = (id?: number) => {
    if (id === undefined) return;
    resources.intervals.delete(id);
    window.clearInterval(id);
  };

  return { scopedSetTimeout, scopedClearTimeout, scopedSetInterval, scopedClearInterval };
};

const createTrackedRaf = (resources: TrackedResources) => {
  const nativeRaf =
    typeof window.requestAnimationFrame === "function"
      ? window.requestAnimationFrame.bind(window)
      : (cb: FrameRequestCallback) => window.setTimeout(() => cb(Date.now()), 16);
  const nativeCancel =
    typeof window.cancelAnimationFrame === "function"
      ? window.cancelAnimationFrame.bind(window)
      : window.clearTimeout.bind(window);

  const scopedRaf = (callback: FrameRequestCallback): number => {
    const id = nativeRaf((time) => {
      resources.rafs.delete(id);
      callback(time);
    });
    resources.rafs.add(id);
    return id;
  };

  const scopedCancelRaf = (id: number) => {
    resources.rafs.delete(id);
    nativeCancel(id);
  };

  return { scopedRaf, scopedCancelRaf, nativeCancel };
};

const wrapObserverCtor = <T extends { disconnect: () => void }>(
  NativeCtor: (new (...args: never[]) => T) | undefined,
  resources: TrackedResources,
) =>
  class TrackedObserver {
    private inner: T | null;
    constructor(...args: unknown[]) {
      this.inner = NativeCtor ? new NativeCtor(...(args as never[])) : null;
      if (this.inner) resources.observers.add(this.inner);
    }
    observe(...args: unknown[]) {
      const target = this.inner as unknown as { observe?: (...a: unknown[]) => void } | null;
      target?.observe?.(...args);
    }
    unobserve(...args: unknown[]) {
      const target = this.inner as unknown as { unobserve?: (...a: unknown[]) => void } | null;
      target?.unobserve?.(...args);
    }
    disconnect() {
      if (!this.inner) return;
      resources.observers.delete(this.inner);
      this.inner.disconnect();
    }
    takeRecords() {
      const target = this.inner as unknown as { takeRecords?: () => unknown[] } | null;
      return target?.takeRecords?.() ?? [];
    }
  };

const trackEventMethod = (
  target: EventTarget,
  key: PropertyKey,
  resources: TrackedResources,
): unknown => {
  if (key === "addEventListener") {
    return (
      type: string,
      listener: EventListenerOrEventListenerObject,
      options?: boolean | AddEventListenerOptions,
    ) => {
      resources.listeners.push({ target, type, listener, options });
      target.addEventListener(type, listener, options);
    };
  }
  if (key === "removeEventListener") {
    return (
      type: string,
      listener: EventListenerOrEventListenerObject,
      options?: boolean | EventListenerOptions,
    ) => {
      const index = resources.listeners.findIndex(
        (item) => item.target === target && item.type === type && item.listener === listener,
      );
      if (index !== -1) resources.listeners.splice(index, 1);
      target.removeEventListener(type, listener, options);
    };
  }
  return undefined;
};

const bindIfMethod = (target: object, key: PropertyKey): unknown => {
  const value = Reflect.get(target, key, target);
  if (typeof value === "function" && !/^[A-Z]/.test(String(key))) {
    return value.bind(target);
  }
  return value;
};

const createDocumentFacade = (rootEl: Element, resources: TrackedResources): Document =>
  new Proxy(document, {
    get(target, key) {
      if (key === "currentScript") return { previousElementSibling: rootEl };
      const tracked = trackEventMethod(target, key, resources);
      if (tracked) return tracked;
      return bindIfMethod(target, key);
    },
  });

const createWindowFacade = (
  docFacade: Document,
  resources: TrackedResources,
  overrides: Record<PropertyKey, unknown>,
): Window => {
  const winProxy: Window = new Proxy(window, {
    get(target, key) {
      if (key === "document") return docFacade;
      if (key === "window" || key === "self" || key === "globalThis") return winProxy;
      if (Object.hasOwn(overrides, key)) return overrides[key];
      const tracked = trackEventMethod(target, key, resources);
      if (tracked) return tracked;
      return bindIfMethod(target, key);
    },
  });
  return winProxy;
};

const releaseResources = (resources: TrackedResources, cancelRaf: (id: number) => void) => {
  for (const entry of resources.listeners) {
    entry.target.removeEventListener(entry.type, entry.listener, entry.options);
  }
  resources.listeners.length = 0;
  for (const id of resources.timeouts) window.clearTimeout(id);
  resources.timeouts.clear();
  for (const id of resources.intervals) window.clearInterval(id);
  resources.intervals.clear();
  for (const id of resources.rafs) cancelRaf(id);
  resources.rafs.clear();
  for (const observer of resources.observers) observer.disconnect();
  resources.observers.clear();
};

const createUxSandbox = (rootEl: Element, resources: TrackedResources, reducedMotion?: boolean) => {
  const timers = createTrackedTimers(resources);
  const raf = createTrackedRaf(resources);
  const TrackedResizeObserver = wrapObserverCtor(globalThis.ResizeObserver, resources);
  const TrackedIntersectionObserver = wrapObserverCtor(globalThis.IntersectionObserver, resources);
  const TrackedMutationObserver = wrapObserverCtor(globalThis.MutationObserver, resources);
  const matchMedia = (query: string) => safeMatchMedia(query, reducedMotion);

  const docFacade = createDocumentFacade(rootEl, resources);
  const winFacade = createWindowFacade(docFacade, resources, {
    matchMedia,
    setTimeout: timers.scopedSetTimeout,
    clearTimeout: timers.scopedClearTimeout,
    setInterval: timers.scopedSetInterval,
    clearInterval: timers.scopedClearInterval,
    requestAnimationFrame: raf.scopedRaf,
    cancelAnimationFrame: raf.scopedCancelRaf,
    ResizeObserver: TrackedResizeObserver,
    IntersectionObserver: TrackedIntersectionObserver,
    MutationObserver: TrackedMutationObserver,
  });

  return {
    cancelRaf: raf.nativeCancel,
    args: [
      docFacade,
      winFacade,
      winFacade,
      matchMedia,
      timers.scopedSetTimeout,
      timers.scopedClearTimeout,
      timers.scopedSetInterval,
      timers.scopedClearInterval,
      raf.scopedRaf,
      raf.scopedCancelRaf,
      TrackedResizeObserver,
      TrackedIntersectionObserver,
      TrackedMutationObserver,
    ] as const,
  };
};

const SANDBOX_PARAMS = [
  "document",
  "window",
  "self",
  "matchMedia",
  "setTimeout",
  "clearTimeout",
  "setInterval",
  "clearInterval",
  "requestAnimationFrame",
  "cancelAnimationFrame",
  "ResizeObserver",
  "IntersectionObserver",
  "MutationObserver",
] as const;

/** 挂载 HTML 并运行元素交互脚本，返回卸载清理函数 */
const mountUxElement = (
  container: HTMLElement,
  html: string,
  script: string,
  reducedMotion?: boolean,
): (() => void) => {
  container.innerHTML = html;
  const rootEl = container.firstElementChild;
  if (!rootEl || !script) {
    return () => {
      container.innerHTML = "";
    };
  }

  const resources: TrackedResources = {
    listeners: [],
    timeouts: new Set(),
    intervals: new Set(),
    rafs: new Set(),
    observers: new Set(),
  };

  const sandbox = createUxSandbox(rootEl, resources, reducedMotion);
  const runner = new Function(...SANDBOX_PARAMS, script);
  runner.call(sandbox.args[1], ...sandbox.args);

  return () => {
    releaseResources(resources, sandbox.cancelRaf);
    container.innerHTML = "";
  };
};
const UX_TOKENS_CSS = `
:root, .light, [data-theme="light"] {
  --ux-page: var(--ui-background, #f2f3f7);
  --ux-surface: var(--ui-card, #ffffff);
  --ux-surface-2: var(--ui-secondary, #eeeff4);
  --ux-surface-3: var(--ui-accent, #e6e8f0);
  --ux-ink: var(--ui-foreground, #131418);
  --ux-ink-2: var(--ui-muted-foreground, #525560);
  --ux-ink-3: #595c68;
  --ux-line: rgba(19, 20, 24, 0.09);
  --ux-line-2: rgba(19, 20, 24, 0.17);
  --ux-accent: #6a57f2;
  --ux-accent-2: #2f8fe0;
  --ux-accent-soft: rgba(106, 87, 242, 0.12);
  --ux-accent-ink: #ffffff;
  --ux-mint: #119c72;
  --ux-warn: #d6731e;
  --ux-danger: #d93a55;
  --ux-glass: rgba(255, 255, 255, 0.62);
  --ux-glass-line: rgba(255, 255, 255, 0.85);
  --ux-shadow: rgba(40, 30, 80, 0.14);
  --ux-shadow-strong: rgba(40, 30, 80, 0.3);
  --ux-grad: linear-gradient(120deg, #7b61ff, #3d8bff 55%, #1fb89a);
  --ux-ease: var(--ui-ease-out, cubic-bezier(0.2, 0.8, 0.2, 1));
  --ux-spring: cubic-bezier(0.34, 1.45, 0.64, 1);
}
.dark, [data-theme="dark"] {
  color-scheme: dark;
  --ux-page: var(--ui-background, #111216);
  --ux-surface: var(--ui-card, #191a20);
  --ux-surface-2: var(--ui-secondary, #1e1f26);
  --ux-surface-3: var(--ui-accent, #262831);
  --ux-ink: var(--ui-foreground, #f4f4f7);
  --ux-ink-2: rgba(244, 244, 247, 0.8);
  --ux-ink-3: #a6aab8;
  --ux-line: rgba(255, 255, 255, 0.09);
  --ux-line-2: rgba(255, 255, 255, 0.18);
  --ux-accent: #b7a4ff;
  --ux-accent-2: #7db4ff;
  --ux-accent-soft: rgba(183, 164, 255, 0.16);
  --ux-accent-ink: #0b0c12;
  --ux-mint: #7ee8c0;
  --ux-warn: #ffb26b;
  --ux-danger: #ff7d8c;
  --ux-glass: rgba(255, 255, 255, 0.07);
  --ux-glass-line: rgba(255, 255, 255, 0.18);
  --ux-shadow: rgba(0, 0, 0, 0.45);
  --ux-shadow-strong: rgba(0, 0, 0, 0.72);
  --ux-grad: linear-gradient(120deg, #b7a4ff, #7db4ff 55%, #a5f2d3);
}
[data-ux-stage] {
  --h: initial;
  --h2: initial;
  --d: initial;
}
[data-ux-stage="fluid"] {
  width: min(100%, 420px);
}
[data-ux-fit="true"] > [data-ux-stage="fluid"] {
  width: 420px;
}
[data-ux-stage="fluid"] > .ux {
  flex-shrink: 0;
}
.ux, .ux *, .ux *::before, .ux *::after { box-sizing: border-box; }
.ux {
  font-family: var(--ui-font-sans, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif);
  color: var(--ux-ink);
  -webkit-font-smoothing: antialiased;
  letter-spacing: -0.01em;
  -webkit-tap-highlight-color: transparent;
  overflow-wrap: break-word;
}
:where(.ux) svg { display: block; }
:where(.ux) :is(button, input, textarea, select) { font: inherit; color: inherit; }
:where(.ux) button { cursor: pointer; }
:where(.ux :focus-visible:not(input, textarea, select, [contenteditable])) { outline: 2px solid var(--ux-accent); outline-offset: 2px; }
:where(.ux :is(input[type="checkbox"], input[type="radio"], input[type="range"]):focus-visible) { outline: 2px solid var(--ux-accent); outline-offset: 2px; }
:where(.ux :is(input:not([type="checkbox"], [type="radio"], [type="range"], [type="button"], [type="submit"], [type="reset"]), textarea, select):focus-visible) { outline: none; }
.ux [hidden] { display: none !important; }
[data-reduced-motion="true"] .ux,
[data-reduced-motion="true"] .ux *,
[data-reduced-motion="true"] .ux *::before,
[data-reduced-motion="true"] .ux *::after {
  animation-duration: 0.001ms !important;
  animation-iteration-count: 1 !important;
  transition-duration: 0.001ms !important;
  scroll-behavior: auto !important;
}
@media (prefers-reduced-motion: reduce) {
  .ux, .ux *, .ux *::before, .ux *::after {
    animation-duration: 0.001ms !important;
    animation-iteration-count: 1 !important;
    transition-duration: 0.001ms !important;
    scroll-behavior: auto !important;
  }
}
`;

const injectStyleTag = (key: string, css: string) => {
  if (typeof document === "undefined") return;
  if (document.querySelector(`style[data-matt-ux="${key}"]`)) return;
  const style = document.createElement("style");
  style.setAttribute("data-matt-ux", key);
  style.textContent = css;
  document.head.appendChild(style);
};

/** 幂等注入通用 --ux-* Token 桥接表和单个元素的作用域样式 */
const ensureUxStyles = (id: string, css: string) => {
  injectStyleTag("tokens", UX_TOKENS_CSS);
  if (css) {
    injectStyleTag(`u${id}`, css);
  }
};
const readMaxHeight = (host: HTMLElement): number | null => {
  const raw = window.getComputedStyle(host).getPropertyValue("--ux-fit-max-h").trim();
  const parsed = Number.parseFloat(raw);
  return Number.isFinite(parsed) && parsed > 0 ? parsed : null;
};

const computeFitMetrics = (
  host: HTMLElement,
  stage: HTMLElement,
): { scale: number; height?: number } | null => {
  const root = stage.firstElementChild as HTMLElement | null;
  if (!root) return null;
  const availableW = host.clientWidth;
  const naturalW = Math.max(stage.offsetWidth, root.offsetWidth);
  const naturalH = Math.max(stage.offsetHeight, root.offsetHeight);
  if (!availableW || !naturalW || !naturalH) return null;

  const maxH = readMaxHeight(host);
  const widthScale = availableW / naturalW;
  const heightScale = maxH ? maxH / naturalH : 1;
  const nextScale = Math.min(1, widthScale, heightScale);
  if (nextScale >= 0.999) return { scale: 1, height: undefined };
  return {
    scale: Number(nextScale.toFixed(4)),
    height: Math.ceil(naturalH * nextScale),
  };
};

const useFitScale = (
  hostRef: RefObject<HTMLDivElement | null>,
  stageRef: RefObject<HTMLDivElement | null>,
  enabled: boolean,
) => {
  const [metrics, setMetrics] = useState<{ scale: number; height?: number }>({ scale: 1 });

  useEffect(() => {
    if (!enabled) return;

    const measure = () => {
      const host = hostRef.current;
      const stage = stageRef.current;
      if (!host || !stage) return;
      const next = computeFitMetrics(host, stage);
      if (next) setMetrics(next);
    };

    const rafId = window.requestAnimationFrame(measure);
    if (typeof ResizeObserver === "undefined") {
      return () => window.cancelAnimationFrame(rafId);
    }
    const observer = new ResizeObserver(measure);
    if (hostRef.current) observer.observe(hostRef.current);
    if (stageRef.current) observer.observe(stageRef.current);
    return () => {
      window.cancelAnimationFrame(rafId);
      observer.disconnect();
    };
  }, [enabled, hostRef, stageRef]);

  return enabled ? metrics : { scale: 1, height: undefined };
};

const mergeHostStyle = (
  scaled: boolean,
  height: number | undefined,
  style: UxElementProps["style"],
) => (scaled && height ? { height, ...style } : style);

const computeStageStyle = (scaled: boolean, scale: number) =>
  scaled ? { transform: `scale(${scale})`, transformOrigin: "center center" } : undefined;

export const UxElement = ({
  spec,
  theme,
  reducedMotion,
  fit = false,
  className,
  style,
  ...props
}: UxElementProps) => {
  const hostRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    ensureUxStyles(spec.id, spec.css);
    const stage = stageRef.current;
    if (!stage) return;
    return mountUxElement(stage, spec.html, spec.script, reducedMotion);
  }, [spec, reducedMotion]);

  const { scale, height } = useFitScale(hostRef, stageRef, fit);
  const scaled = fit && scale < 0.999;

  return (
    <div
      ref={hostRef}
      data-slot={spec.slug}
      data-ux-id={spec.id}
      data-ux-fit={fit ? "true" : undefined}
      data-theme={theme}
      data-reduced-motion={reducedMotion ? "true" : undefined}
      className={cn(
        "relative flex max-w-full items-center justify-center",
        fit && "w-full",
        scaled && "overflow-hidden",
        className,
      )}
      style={mergeHostStyle(scaled, height, style)}
      {...props}
    >
      <div
        ref={stageRef}
        data-ux-stage={spec.fluid ? "fluid" : "fixed"}
        className="flex shrink-0 items-center justify-center"
        style={computeStageStyle(scaled, scale)}
      />
    </div>
  );
};
