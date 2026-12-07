/**
 * UxElement 的轻量隔离沙箱辅助：内存 Storage 替身、捕获位敏感的事件代理、方法绑定缓存与 Observer 包装。
 */

export interface ListenerEntry {
  target: EventTarget;
  type: string;
  listener: EventListenerOrEventListenerObject;
  options: boolean | AddEventListenerOptions | undefined;
  capture: boolean;
}

export interface TrackedResources {
  listeners: ListenerEntry[];
  timeouts: Set<number>;
  intervals: Set<number>;
  rafs: Set<number>;
  observers: Set<{ disconnect: () => void }>;
}

const isCapture = (options?: boolean | EventListenerOptions): boolean =>
  typeof options === "boolean" ? options : Boolean(options?.capture);

export const createScopedStorage = (): Storage => {
  const store = new Map<string, string>();
  return {
    get length() {
      return store.size;
    },
    clear: () => store.clear(),
    getItem: (key: string) => store.get(String(key)) ?? null,
    key: (index: number) => [...store.keys()][index] ?? null,
    removeItem: (key: string) => {
      store.delete(String(key));
    },
    setItem: (key: string, value: string) => {
      store.set(String(key), String(value));
    },
  };
};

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

export const trackEventMethod = (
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
      resources.listeners.push({ target, type, listener, options, capture: isCapture(options) });
      target.addEventListener(type, listener, options);
    };
  }
  if (key === "removeEventListener") {
    return (
      type: string,
      listener: EventListenerOrEventListenerObject,
      options?: boolean | EventListenerOptions,
    ) => {
      const cap = isCapture(options);
      const index = resources.listeners.findIndex(
        (item) =>
          item.target === target &&
          item.type === type &&
          item.listener === listener &&
          item.capture === cap,
      );
      if (index !== -1) resources.listeners.splice(index, 1);
      target.removeEventListener(type, listener, options);
    };
  }
  return undefined;
};

const boundCache = new WeakMap<object, Map<PropertyKey, unknown>>();

export const bindIfMethod = (target: object, key: PropertyKey): unknown => {
  const value = Reflect.get(target, key, target);
  if (typeof value !== "function" || /^[A-Z]/.test(String(key))) return value;
  let map = boundCache.get(target);
  if (!map) {
    map = new Map();
    boundCache.set(target, map);
  }
  if (!map.has(key)) map.set(key, value.bind(target));
  return map.get(key);
};

export const safeMatchMedia = (
  query: string,
  resources: TrackedResources,
  reducedMotion?: boolean,
): MediaQueryList => {
  if (reducedMotion !== undefined && query.includes("prefers-reduced-motion")) {
    return createFallbackMediaQuery(query, reducedMotion);
  }
  if (typeof window !== "undefined" && typeof window.matchMedia === "function") {
    const mql = window.matchMedia(query);
    return new Proxy(mql, {
      get: (target, key) => trackEventMethod(target, key, resources) ?? bindIfMethod(target, key),
    });
  }
  return createFallbackMediaQuery(query, false);
};

export interface TrackedObserverInstance {
  observe: (...args: unknown[]) => void;
  unobserve: (...args: unknown[]) => void;
  disconnect: () => void;
  takeRecords: () => unknown[];
}

export const wrapObserverCtor = <T extends { disconnect: () => void }>(
  NativeCtor: (new (...args: never[]) => T) | undefined,
  resources: TrackedResources,
): new (...args: unknown[]) => TrackedObserverInstance =>
  class TrackedObserver implements TrackedObserverInstance {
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
