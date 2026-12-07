/**
 * Web Components 共享内核的 UX 元素隔离运行时。
 * 零外部依赖，负责按需注入作用域 CSS，并在 disconnectedCallback 时回收全部监听、定时器与 Observer。
 */
import {
  createTrackedRaf,
  createTrackedTimers,
  releaseResources,
  safeMatchMedia,
  trackEventMethod,
  wrapObserverCtor,
  type TrackedResources,
} from "./ux-runtime-sandbox.js";

export interface UxKernelSpec {
  readonly id: string;
  readonly slug: string;
  readonly fluid?: boolean;
  readonly css: string;
  readonly html: string;
  readonly script: string;
}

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

export const ensureUxKernelStyle = (id: string, css: string): void => {
  if (typeof document === "undefined" || !css) return;
  const key = `u${id}`;
  if (document.querySelector(`style[data-matt-ux="${key}"]`)) return;
  const style = document.createElement("style");
  style.setAttribute("data-matt-ux", key);
  style.textContent = css;
  document.head.appendChild(style);
};

export const mountUxKernel = (
  stage: HTMLElement,
  spec: UxKernelSpec,
  reducedMotion?: boolean,
): (() => void) => {
  ensureUxKernelStyle(spec.id, spec.css);
  const existing = stage.querySelector(`.ux.u${spec.id}`);
  if (!existing) {
    stage.innerHTML = spec.html;
  }
  const rootEl = stage.firstElementChild;
  if (!rootEl || !spec.script) {
    return () => {
      stage.innerHTML = "";
    };
  }

  const resources: TrackedResources = {
    disposed: false,
    listeners: [],
    timeouts: new Set(),
    intervals: new Set(),
    rafs: new Set(),
    observers: new Set(),
  };

  const sandbox = createUxSandbox(rootEl, resources, reducedMotion);
  try {
    const runner = new Function(...SANDBOX_PARAMS, spec.script);
    runner.call(sandbox.args[1], ...sandbox.args);
  } catch (error) {
    releaseResources(resources, sandbox.cancelRaf);
    if (typeof console !== "undefined" && typeof console.warn === "function") {
      console.warn(`[matt-ux] failed to mount ${spec.slug}:`, error);
    }
  }

  return () => {
    releaseResources(resources, sandbox.cancelRaf);
    stage.innerHTML = "";
  };
};
