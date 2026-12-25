import { isValidElement, type ReactNode } from "react";
import type {
  ToasterId,
  ToasterItem,
  ToasterLabels,
  ToasterOptions,
  ToasterPromiseEntry,
  ToasterPromiseMessages,
  ToasterSeedItem,
  ToasterStore,
} from "./toaster.types.js";

export const DEFAULT_TOASTER_ID = "default";
export const DEFAULT_TOASTER_DURATION = 4000;

export const DEFAULT_TOASTER_LABELS: ToasterLabels = {
  regionAria: "通知消息",
  closeAria: "关闭通知",
};

interface ToastCallable {
  (title: ReactNode, options?: ToasterOptions): ToasterId;
  success: (title: ReactNode, options?: ToasterOptions) => ToasterId;
  error: (title: ReactNode, options?: ToasterOptions) => ToasterId;
  info: (title: ReactNode, options?: ToasterOptions) => ToasterId;
  loading: (title: ReactNode, options?: ToasterOptions) => ToasterId;
  promise: <T>(
    promiseOrFn: Promise<T> | (() => Promise<T>),
    messages: ToasterPromiseMessages<T>,
    options?: ToasterOptions,
  ) => ToasterId;
  dismiss: (id?: ToasterId) => void;
  clear: (toasterId?: string) => void;
}

function isSeedObject(value: unknown): value is ToasterSeedItem {
  return typeof value === "object" && value !== null && !isValidElement(value) && "title" in value;
}

function normalizeSeed(entry: ReactNode | ToasterSeedItem): ToasterSeedItem {
  return isSeedObject(entry) ? entry : { title: entry };
}

function resolvePromiseEntry<T>(entry: ToasterPromiseEntry<T>, value: T): ToasterSeedItem {
  const resolved = typeof entry === "function" ? entry(value) : entry;
  return normalizeSeed(resolved);
}

function invokePromiseSource<T>(source: Promise<T> | (() => Promise<T>)): Promise<T> {
  if (typeof source !== "function") return source;
  try {
    return Promise.resolve(source());
  } catch (error) {
    return Promise.reject(error);
  }
}

function pickField<K extends keyof ToasterOptions>(
  options: ToasterOptions | undefined,
  prev: ToasterItem | undefined,
  key: K,
): ToasterOptions[K] | undefined {
  if (options && key in options) return options[key];
  return prev?.[key as keyof ToasterItem] as ToasterOptions[K] | undefined;
}

function pickDefault<T>(next: T | undefined, prev: T | undefined, fallback: T): T {
  if (next !== undefined) return next;
  return prev !== undefined ? prev : fallback;
}

function resolveItemDuration(
  nextType: ToasterItem["type"],
  options: ToasterOptions | undefined,
  prev: ToasterItem | undefined,
): number | undefined {
  if (nextType === "loading") return Number.POSITIVE_INFINITY;
  if (options && "duration" in options) return options.duration;
  return prev?.type === "loading" ? undefined : prev?.duration;
}

function buildItem(
  id: ToasterId,
  title: ReactNode,
  options: ToasterOptions | undefined,
  prev?: ToasterItem,
): ToasterItem {
  const now = Date.now();
  const type = pickDefault(options?.type, prev?.type, "default");
  return {
    id,
    type,
    title,
    description: pickField(options, prev, "description"),
    icon: pickField(options, prev, "icon"),
    duration: resolveItemDuration(type, options, prev),
    action: pickField(options, prev, "action"),
    dismissible: pickDefault(options?.dismissible, prev?.dismissible, true),
    toaster: pickDefault(options?.toaster, prev?.toaster, DEFAULT_TOASTER_ID),
    createdAt: prev ? prev.createdAt : now,
    updatedAt: now,
    revision: prev ? prev.revision + 1 : 0,
    onDismiss: pickField(options, prev, "onDismiss"),
    onAutoClose: pickField(options, prev, "onAutoClose"),
  };
}

function notifyDismissed(removed: readonly ToasterItem[], reason: "manual" | "auto") {
  for (const item of removed) {
    if (reason === "auto") item.onAutoClose?.(item);
    else item.onDismiss?.(item);
  }
}

function upsertItem(
  items: readonly ToasterItem[],
  id: ToasterId,
  title: ReactNode,
  options?: ToasterOptions,
): readonly ToasterItem[] {
  const index = items.findIndex((item) => item.id === id);
  if (index < 0) return [buildItem(id, title, options), ...items];
  const updated = buildItem(id, title, options, items[index]);
  return items.map((entry, idx) => (idx === index ? updated : entry));
}

export function createToasterStore(): ToasterStore {
  let items: readonly ToasterItem[] = [];
  let seq = 0;
  const listeners = new Set<() => void>();
  const emit = () => {
    for (const listener of listeners) listener();
  };

  return {
    getSnapshot: () => items,
    subscribe: (listener) => {
      listeners.add(listener);
      return () => {
        listeners.delete(listener);
      };
    },
    push: (title, options) => {
      const id = options?.id ?? `toaster-${++seq}`;
      items = upsertItem(items, id, title, options);
      emit();
      return id;
    },
    dismiss: (id, reason = "manual") => {
      const removed = id === undefined ? items : items.filter((item) => item.id === id);
      if (removed.length === 0) return;
      items = id === undefined ? [] : items.filter((item) => item.id !== id);
      emit();
      notifyDismissed(removed, reason);
    },
    clear: (toasterId) => {
      const next = toasterId ? items.filter((item) => item.toaster !== toasterId) : [];
      if (next.length === items.length) return;
      items = next;
      emit();
    },
    seed: (entries, toasterId = DEFAULT_TOASTER_ID) => {
      if (entries.length === 0 || items.some((item) => item.toaster === toasterId)) return;
      const seeded = entries.map((entry) =>
        buildItem(entry.id ?? `toaster-${++seq}`, entry.title, { ...entry, toaster: toasterId }),
      );
      items = [...seeded, ...items];
      emit();
    },
  };
}

export const defaultToasterStore = createToasterStore();

function pushPromiseResult(
  store: ToasterStore,
  id: ToasterId,
  type: "success" | "error",
  entry: ToasterSeedItem,
  options?: ToasterOptions,
) {
  const duration = entry.duration ?? options?.duration ?? DEFAULT_TOASTER_DURATION;
  store.push(entry.title, { ...options, ...entry, id, type, duration });
}

function createToastApi(store: ToasterStore): ToastCallable {
  const api = ((title: ReactNode, options?: ToasterOptions) =>
    store.push(title, options)) as ToastCallable;

  api.success = (title, options) => store.push(title, { ...options, type: "success" });
  api.error = (title, options) => store.push(title, { ...options, type: "error" });
  api.info = (title, options) => store.push(title, { ...options, type: "info" });
  api.loading = (title, options) =>
    store.push(title, { duration: Number.POSITIVE_INFINITY, ...options, type: "loading" });

  api.promise = <T>(
    promiseOrFn: Promise<T> | (() => Promise<T>),
    messages: ToasterPromiseMessages<T>,
    options?: ToasterOptions,
  ) => {
    const loading = normalizeSeed(messages.loading);
    const id = store.push(loading.title, {
      ...options,
      ...loading,
      type: "loading",
      duration: Number.POSITIVE_INFINITY,
    });
    void invokePromiseSource(promiseOrFn).then(
      (data) =>
        pushPromiseResult(
          store,
          id,
          "success",
          resolvePromiseEntry(messages.success, data),
          options,
        ),
      (err: unknown) =>
        pushPromiseResult(store, id, "error", resolvePromiseEntry(messages.error, err), options),
    );
    return id;
  };

  api.dismiss = (id) => store.dismiss(id, "manual");
  api.clear = (toasterId) => store.clear(toasterId);
  return api;
}

export const toast = createToastApi(defaultToasterStore);
