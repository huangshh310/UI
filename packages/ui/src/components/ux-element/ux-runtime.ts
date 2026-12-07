/**
 * UxElement 的隔离运行时：
 * - 通过虚拟 currentScript.previousElementSibling 定位组件根节点；
 * - 代理 document/window/globalThis/localStorage/matchMedia 事件监听、定时器、rAF 与 Observer；
 * - 对执行期异常（含严格 CSP 禁止动态编译场景）做安全回滚并降级为静态 HTML，不击穿宿主 React 树；
 * - 兼容 jsdom 与缩减动效偏好，卸载时完整回收所有资源。
 */
import {
  bindIfMethod,
  createScopedStorage,
  safeMatchMedia,
  trackEventMethod,
  wrapObserverCtor,
  type TrackedResources,
} from "./ux-sandbox.js";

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

const createDocumentFacade = (rootEl: Element, resources: TrackedResources): Document => {
  const localProps = new Map<PropertyKey, unknown>();
  return new Proxy(document, {
    get(target, key) {
      if (key === "currentScript") return { previousElementSibling: rootEl };
      if (localProps.has(key)) return localProps.get(key);
      return trackEventMethod(target, key, resources) ?? bindIfMethod(target, key);
    },
    set(_target, key, value) {
      localProps.set(key, value);
      return true;
    },
  });
};

const SELF_KEYS = new Set<PropertyKey>(["window", "self", "globalThis", "top", "parent"]);

const createWindowFacade = (
  docFacade: Document,
  resources: TrackedResources,
  overrides: Record<PropertyKey, unknown>,
): Window => {
  const localProps = new Map<PropertyKey, unknown>();
  const winProxy: Window = new Proxy(window, {
    get(target, key) {
      if (key === "document") return docFacade;
      if (SELF_KEYS.has(key)) return winProxy;
      if (localProps.has(key)) return localProps.get(key);
      if (Object.hasOwn(overrides, key)) return overrides[key];
      return trackEventMethod(target, key, resources) ?? bindIfMethod(target, key);
    },
    set(_target, key, value) {
      localProps.set(key, value);
      return true;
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
  const storage = createScopedStorage();
  const TrackedResizeObserver = wrapObserverCtor(globalThis.ResizeObserver, resources);
  const TrackedIntersectionObserver = wrapObserverCtor(globalThis.IntersectionObserver, resources);
  const TrackedMutationObserver = wrapObserverCtor(globalThis.MutationObserver, resources);
  const matchMedia = (query: string) => safeMatchMedia(query, resources, reducedMotion);

  const docFacade = createDocumentFacade(rootEl, resources);
  const winFacade = createWindowFacade(docFacade, resources, {
    matchMedia,
    localStorage: storage,
    sessionStorage: storage,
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
      winFacade,
      storage,
      storage,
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
  "globalThis",
  "localStorage",
  "sessionStorage",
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

/** 挂载 HTML 并运行元素交互脚本，返回卸载清理函数；遇到 CSP 或脚本异常时回滚资源并保留静态 DOM */
export const mountUxElement = (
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
  try {
    const runner = new Function(...SANDBOX_PARAMS, script);
    runner.call(sandbox.args[1], ...sandbox.args);
  } catch {
    releaseResources(resources, sandbox.cancelRaf);
    return () => {
      container.innerHTML = "";
    };
  }

  return () => {
    releaseResources(resources, sandbox.cancelRaf);
    container.innerHTML = "";
  };
};
