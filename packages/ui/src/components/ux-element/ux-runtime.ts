/**
 * UxElement 的隔离运行时：
 * - 通过虚拟 currentScript.previousElementSibling 定位组件根节点；
 * - 代理 document/window 事件监听、定时器、rAF 与 Observer，在卸载时完整回收；
 * - 兼容 jsdom 与缩减动效偏好。
 */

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
  const runner = new Function(...SANDBOX_PARAMS, script);
  runner.call(sandbox.args[1], ...sandbox.args);

  return () => {
    releaseResources(resources, sandbox.cancelRaf);
    container.innerHTML = "";
  };
};
