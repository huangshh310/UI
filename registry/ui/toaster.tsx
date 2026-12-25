// 本文件由 scripts/generate-registry.mjs 从组件源码生成，请勿手工修改。
"use client";

/** Toaster：可层叠展开的命令式通知栈，支持悬停扇形展开、Promise 状态变形、拖拽关闭与快捷键导航。 */

import { cn } from "@/lib/utils";
import { X } from "lucide-react";
import { AnimatePresence, motion, type PanInfo, useReducedMotion } from "motion/react";
import {
  isValidElement,
  type ComponentProps,
  type MouseEvent,
  type ReactNode,
  type Ref,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";

export const TOASTER_FIXED_BASE =
  "fixed z-(--ui-z-toast) box-border w-[356px] max-w-[calc(100vw-2rem)] pointer-events-none font-sans antialiased";

export const TOASTER_INLINE_BASE =
  "z-(--ui-z-toast) box-border w-full max-w-[356px] pointer-events-none font-sans antialiased";

export const TOASTER_FIXED_POSITIONS: Record<ToasterPosition, string> = {
  "top-left": "top-4 left-4",
  "top-center": "top-4 left-1/2 -translate-x-1/2",
  "top-right": "top-4 right-4",
  "bottom-left": "bottom-4 left-4",
  "bottom-center": "bottom-4 left-1/2 -translate-x-1/2",
  "bottom-right": "bottom-4 right-4",
};

export const TOASTER_INLINE_POSITIONS: Record<ToasterPosition, string> = {
  "top-left": "relative mr-auto",
  "top-center": "relative mx-auto",
  "top-right": "relative ml-auto",
  "bottom-left": "absolute bottom-0 left-0",
  "bottom-center": "absolute bottom-0 left-1/2 -translate-x-1/2",
  "bottom-right": "absolute bottom-0 right-0",
};

export const TOASTER_LIST_CLASS = "relative m-0 w-full list-none p-0";

export const TOASTER_ITEM_CLASS = [
  "group/toast pointer-events-auto absolute inset-x-0 m-0 box-border list-none select-none outline-none",
  "focus-visible:rounded-xl focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring",
].join(" ");

export const TOASTER_SURFACE_CLASS: Record<ToasterSurface, string> = {
  clean: [
    "relative box-border w-full rounded-xl bg-card text-card-foreground",
    "shadow-[0_0_0_1px_var(--ui-border),0_4px_14px_-2px_rgba(0,0,0,0.08),0_1px_2px_rgba(0,0,0,0.04)]",
    "dark:shadow-[0_0_0_1px_var(--ui-border-strong),0_8px_24px_-4px_rgba(0,0,0,0.55)]",
  ].join(" "),
  classic: [
    "relative box-border w-full rounded-2xl bg-popover text-popover-foreground",
    "shadow-[0_0_0_1px_var(--ui-border-strong),0_0_0_3px_var(--ui-muted),0_0_0_4px_var(--ui-border),0_10px_28px_-6px_rgba(0,0,0,0.14)]",
    "dark:shadow-[0_0_0_1px_var(--ui-border-strong),0_0_0_3px_var(--ui-muted),0_0_0_4px_var(--ui-border),0_12px_30px_-6px_rgba(0,0,0,0.65)]",
  ].join(" "),
};

export const TOASTER_CLOSE_BTN_CLASS = [
  "absolute -top-1.5 -left-1.5 z-10 flex size-5 cursor-pointer items-center justify-center rounded-full border border-border bg-card p-0 text-muted-foreground shadow-xs",
  "opacity-0 transition-opacity duration-(--ui-duration-fast) hover:bg-accent hover:text-foreground",
  "group-hover/toast:opacity-100 group-focus-within/toast:opacity-100 focus-visible:opacity-100",
  "focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-1 focus-visible:outline-ring",
].join(" ");

export const TOASTER_ACTION_BTN_CLASS: Record<ToasterSurface, string> = {
  clean: [
    "inline-flex h-7 shrink-0 cursor-pointer items-center justify-center self-center rounded-md border border-border bg-secondary px-2.5 text-xs font-medium text-secondary-foreground",
    "transition-colors duration-(--ui-duration-fast) hover:bg-accent",
    "focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-1 focus-visible:outline-ring",
  ].join(" "),
  classic: [
    "inline-flex h-7 shrink-0 cursor-pointer items-center justify-center self-center rounded-full border border-border-strong bg-primary px-3 text-xs font-medium text-primary-foreground shadow-xs",
    "transition-opacity duration-(--ui-duration-fast) hover:opacity-90",
    "focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-1 focus-visible:outline-ring",
  ].join(" "),
};

export const TOASTER_PROGRESS_TRACK_CLASS =
  "pointer-events-none absolute inset-0 overflow-hidden rounded-[inherit]";

export const TOASTER_PROGRESS_BAR_CLASS =
  "absolute inset-x-0 bottom-0 h-px origin-left bg-foreground/20";
export type ToasterId = string | number;

export type ToasterType = "default" | "success" | "error" | "info" | "loading";

export type ToasterPosition =
  "top-left" | "top-center" | "top-right" | "bottom-left" | "bottom-center" | "bottom-right";

export type ToasterSurface = "clean" | "classic";

export interface ToasterAction {
  label: string;
  onClick: (event: MouseEvent<HTMLButtonElement>) => void;
}

export interface ToasterOptions {
  id?: ToasterId;
  type?: ToasterType;
  description?: ReactNode;
  icon?: ReactNode;
  duration?: number;
  action?: ToasterAction;
  dismissible?: boolean;
  toaster?: string;
  onDismiss?: (item: ToasterItem) => void;
  onAutoClose?: (item: ToasterItem) => void;
}

export interface ToasterSeedItem extends ToasterOptions {
  title: ReactNode;
}

export interface ToasterItem {
  id: ToasterId;
  type: ToasterType;
  title: ReactNode;
  description?: ReactNode;
  icon?: ReactNode;
  duration?: number;
  action?: ToasterAction;
  dismissible: boolean;
  toaster: string;
  createdAt: number;
  updatedAt: number;
  revision: number;
  onDismiss?: (item: ToasterItem) => void;
  onAutoClose?: (item: ToasterItem) => void;
}

export type ToasterPromiseEntry<T = unknown> =
  ReactNode | ToasterSeedItem | ((value: T) => ReactNode | ToasterSeedItem);

export interface ToasterPromiseMessages<T> {
  loading: ReactNode | ToasterSeedItem;
  success: ToasterPromiseEntry<T>;
  error: ToasterPromiseEntry<unknown>;
}

export interface ToasterStore {
  getSnapshot: () => readonly ToasterItem[];
  subscribe: (listener: () => void) => () => void;
  push: (title: ReactNode, options?: ToasterOptions) => ToasterId;
  dismiss: (id?: ToasterId, reason?: "manual" | "auto") => void;
  clear: (toasterId?: string) => void;
  seed: (items: readonly ToasterSeedItem[], toasterId?: string) => void;
}

export interface ToasterLabels {
  regionAria: string;
  closeAria: string;
}

export interface ToasterProps extends Omit<ComponentProps<"section">, "id"> {
  id?: string;
  position?: ToasterPosition;
  surface?: ToasterSurface;
  visibleToasts?: number;
  expand?: boolean;
  gap?: number;
  duration?: number;
  inline?: boolean;
  hotkey?: string | null;
  store?: ToasterStore;
  defaultToasts?: readonly ToasterSeedItem[];
  labels?: Partial<ToasterLabels>;
}
const DEFAULT_TOASTER_ID = "default";
const DEFAULT_TOASTER_DURATION = 4000;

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

const defaultToasterStore = createToasterStore();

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

  api.promise = <T,>(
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
function LoadingIcon({ reducedMotion }: { reducedMotion: boolean }) {
  return (
    <svg viewBox="0 0 18 18" className="size-4 text-muted-foreground" aria-hidden="true">
      <circle
        cx="9"
        cy="9"
        r="7"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.4"
        opacity="0.25"
      />
      <motion.circle
        cx="9"
        cy="9"
        r="7"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeDasharray="16 28"
        style={{ transformOrigin: "9px 9px" }}
        animate={reducedMotion ? undefined : { rotate: 360 }}
        transition={{ duration: 0.9, repeat: Number.POSITIVE_INFINITY, ease: "linear" }}
      />
    </svg>
  );
}

function StatusGlyphIcon({
  type,
  reducedMotion,
}: {
  type: "success" | "error" | "info";
  reducedMotion: boolean;
}) {
  const tone =
    type === "success"
      ? "text-context-summary"
      : type === "error"
        ? "text-palette-red"
        : "text-palette-blue";
  const path =
    type === "success" ? "M5.75 9.25L8 11.5L12.5 6.75" : "M6.5 6.5L11.5 11.5M11.5 6.5L6.5 11.5";
  return (
    <svg viewBox="0 0 18 18" className={cn("size-4", tone)} aria-hidden="true">
      <circle
        cx="9"
        cy="9"
        r="7"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.4"
        opacity="0.32"
      />
      {type === "info" ? (
        <>
          <path d="M9 8.25V12.25" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
          <circle cx="9" cy="5.75" r="0.95" fill="currentColor" />
        </>
      ) : (
        <motion.path
          d={path}
          fill="none"
          stroke="currentColor"
          strokeWidth="1.6"
          strokeLinecap="round"
          strokeLinejoin="round"
          initial={reducedMotion ? false : { pathLength: 0, opacity: 0 }}
          animate={{ pathLength: 1, opacity: 1 }}
          transition={{ duration: 0.26, ease: "easeOut" }}
        />
      )}
    </svg>
  );
}

function ToasterStatusIcon({
  type,
  icon,
  reducedMotion,
}: {
  type: ToasterType;
  icon?: ReactNode;
  reducedMotion: boolean;
}) {
  if (type === "default" && !icon) return null;
  const content =
    type === "default" ? (
      icon
    ) : type === "loading" ? (
      <LoadingIcon reducedMotion={reducedMotion} />
    ) : (
      <StatusGlyphIcon type={type} reducedMotion={reducedMotion} />
    );
  return (
    <span
      data-slot="toaster-icon"
      aria-hidden="true"
      className="mt-0.5 flex size-4 shrink-0 items-center justify-center text-muted-foreground"
    >
      {content}
    </span>
  );
}

function useToastTimer(
  duration: number,
  paused: boolean,
  revision: number,
  barRef: { current: HTMLDivElement | null },
  onExpire: () => void,
): boolean {
  const finite = Number.isFinite(duration) && duration > 0;
  const remainingRef = useRef(duration);
  const resetKeyRef = useRef(`${duration}:${revision}`);
  const onExpireRef = useRef(onExpire);

  useEffect(() => {
    onExpireRef.current = onExpire;
  }, [onExpire]);

  useEffect(() => {
    const nextKey = `${duration}:${revision}`;
    if (resetKeyRef.current !== nextKey) {
      resetKeyRef.current = nextKey;
      remainingRef.current = duration;
      if (barRef.current) barRef.current.style.transform = "scaleX(1)";
    }
    if (!finite || paused) return undefined;
    const startedAt = Date.now();
    const startRemaining = remainingRef.current;
    const timer = window.setTimeout(() => {
      remainingRef.current = 0;
      if (barRef.current) barRef.current.style.transform = "scaleX(0)";
      onExpireRef.current();
    }, startRemaining);
    let rafId = 0;
    const tick = () => {
      const left = Math.max(0, startRemaining - (Date.now() - startedAt));
      if (barRef.current) barRef.current.style.transform = `scaleX(${left / duration})`;
      if (left > 0) rafId = window.requestAnimationFrame(tick);
    };
    rafId = window.requestAnimationFrame(tick);
    return () => {
      window.clearTimeout(timer);
      window.cancelAnimationFrame(rafId);
      remainingRef.current = Math.max(0, startRemaining - (Date.now() - startedAt));
    };
  }, [duration, paused, revision, finite, barRef]);

  return finite;
}

function useCardMeasure(
  nodeRef: { current: HTMLLIElement | null },
  id: ToasterId,
  onMeasure: (id: ToasterId, height: number) => void,
) {
  useEffect(() => {
    const node = nodeRef.current;
    if (!node) return undefined;
    const report = () => {
      if (node.offsetHeight > 0) onMeasure(id, node.offsetHeight);
    };
    report();
    if (typeof ResizeObserver === "undefined") return undefined;
    const observer = new ResizeObserver(report);
    observer.observe(node);
    return () => observer.disconnect();
  }, [nodeRef, id, onMeasure]);
}

interface ToasterCardBodyProps {
  item: ToasterItem;
  surface: ToasterSurface;
  reducedMotion: boolean;
  hidden: boolean;
  showProgress: boolean;
  barRef: { current: HTMLDivElement | null };
  onDismiss: (id: ToasterId) => void;
}

function ToasterCardBody(props: ToasterCardBodyProps) {
  const { item, surface, reducedMotion, hidden, showProgress, barRef, onDismiss } = props;
  const handleAction = (event: MouseEvent<HTMLButtonElement>) => {
    item.action?.onClick(event);
    if (!event.defaultPrevented) onDismiss(item.id);
  };
  const bodyClass = cn(
    "flex items-start gap-2.5 px-3.5 py-3 transition-opacity duration-(--ui-duration-fast)",
    hidden ? "pointer-events-none opacity-0" : "opacity-100",
  );
  return (
    <>
      <div className={bodyClass}>
        <ToasterStatusIcon type={item.type} icon={item.icon} reducedMotion={reducedMotion} />
        <div className="min-w-0 flex-1" key={item.revision}>
          <p className="m-0 text-[13px] leading-[18px] font-medium text-foreground">{item.title}</p>
          {item.description != null && (
            <p className="m-0 mt-0.5 text-[13px] leading-[18px] text-muted-foreground">
              {item.description}
            </p>
          )}
        </div>
        {item.action && (
          <button
            type="button"
            className={TOASTER_ACTION_BTN_CLASS[surface]}
            onClick={handleAction}
          >
            {item.action.label}
          </button>
        )}
      </div>
      {showProgress && !hidden && (
        <div className={TOASTER_PROGRESS_TRACK_CLASS} aria-hidden="true">
          <div ref={barRef} data-slot="toaster-progress" className={TOASTER_PROGRESS_BAR_CLASS} />
        </div>
      )}
    </>
  );
}
const SWIPE_DISMISS_OFFSET = 72;
const COLLAPSE_STEP_Y = 10;
const COLLAPSE_STEP_SCALE = 0.05;

interface ToasterCardProps {
  item: ToasterItem;
  index: number;
  expanded: boolean;
  isBottom: boolean;
  surface: ToasterSurface;
  reducedMotion: boolean;
  paused: boolean;
  defaultDuration: number;
  yOffset: number;
  collapsedHeight: number;
  labels: ToasterLabels;
  onDismiss: (id: ToasterId) => void;
  onAutoClose: (id: ToasterId) => void;
  onMeasure: (id: ToasterId, height: number) => void;
  registerNode: (id: ToasterId, node: HTMLLIElement | null) => void;
}

function buildCardAnimation(props: ToasterCardProps) {
  const dir = props.isBottom ? -1 : 1;
  const y = props.expanded ? props.yOffset * dir : props.index * COLLAPSE_STEP_Y * dir;
  const scale = props.expanded ? 1 : Math.max(0.85, 1 - props.index * COLLAPSE_STEP_SCALE);
  if (props.reducedMotion) {
    return {
      initial: { opacity: 0, y },
      animate: { opacity: 1, y, scale },
      exit: { opacity: 0 },
      transition: { duration: 0.1 },
    };
  }
  return {
    initial: { opacity: 0, y: dir * -12, scale: 0.96 },
    animate: { opacity: 1, y, scale },
    exit: { opacity: 0, scale: 0.94, y: y + dir * -6 },
    transition: { type: "spring", stiffness: 420, damping: 32 } as const,
  };
}

function buildMotionProps(props: ToasterCardProps, hidden: boolean) {
  const surfaceStyle =
    hidden && props.collapsedHeight > 0
      ? { height: props.collapsedHeight, overflow: "hidden" as const }
      : undefined;
  const canDismiss = props.item.dismissible && !hidden;
  const onDragEnd = (_: unknown, info: PanInfo) => {
    if (Math.abs(info.offset.x) >= SWIPE_DISMISS_OFFSET) props.onDismiss(props.item.id);
  };
  return {
    canDismiss,
    surfaceStyle,
    liProps: {
      tabIndex: -1 as const,
      "data-slot": "toaster-item",
      "data-type": props.item.type,
      "data-surface": props.surface,
      "data-updated": props.item.revision > 0 ? "true" : undefined,
      "aria-live": (props.item.type === "error" ? "assertive" : "polite") as "assertive" | "polite",
      "aria-atomic": true as const,
      drag: (canDismiss ? "x" : false) as "x" | false,
      dragSnapToOrigin: true,
      dragElastic: 0.8,
      onDragEnd,
      ...buildCardAnimation(props),
      style: { zIndex: 50 - props.index },
      className: cn(TOASTER_ITEM_CLASS, props.isBottom ? "bottom-0" : "top-0"),
    },
  };
}

function resolveCardDuration(item: ToasterItem, defaultDuration: number) {
  return item.type === "loading" ? Number.POSITIVE_INFINITY : (item.duration ?? defaultDuration);
}

function CloseButton({ label, onClick }: { label: string; onClick: () => void }) {
  return (
    <button type="button" aria-label={label} className={TOASTER_CLOSE_BTN_CLASS} onClick={onClick}>
      <X className="size-3" aria-hidden="true" />
    </button>
  );
}

function ToasterCard(props: ToasterCardProps) {
  const { item, index, expanded, surface, reducedMotion } = props;
  const nodeRef = useRef<HTMLLIElement | null>(null);
  const barRef = useRef<HTMLDivElement | null>(null);
  const hidden = !expanded && index > 0;
  const showProgress = useToastTimer(
    resolveCardDuration(item, props.defaultDuration),
    props.paused,
    item.revision,
    barRef,
    () => props.onAutoClose(item.id),
  );
  useCardMeasure(nodeRef, item.id, props.onMeasure);
  const { canDismiss, surfaceStyle, liProps } = buildMotionProps(props, hidden);

  return (
    <motion.li
      ref={(node) => {
        nodeRef.current = node;
        props.registerNode(item.id, node);
      }}
      {...liProps}
    >
      {canDismiss && (
        <CloseButton label={props.labels.closeAria} onClick={() => props.onDismiss(item.id)} />
      )}
      <div className={TOASTER_SURFACE_CLASS[surface]} style={surfaceStyle}>
        <ToasterCardBody
          item={item}
          surface={surface}
          reducedMotion={reducedMotion}
          hidden={hidden}
          showProgress={showProgress}
          barRef={barRef}
          onDismiss={props.onDismiss}
        />
      </div>
    </motion.li>
  );
}
const FALLBACK_CARD_HEIGHT = 64;
const COLLAPSE_STEP = 10;

function computeStackLayout(
  items: readonly ToasterItem[],
  heights: Record<string, number>,
  gap: number,
  expanded: boolean,
) {
  const offsets: number[] = [];
  let cursor = 0;
  for (const item of items) {
    offsets.push(cursor);
    cursor += (heights[String(item.id)] ?? FALLBACK_CARD_HEIGHT) + gap;
  }
  const frontHeight = items[0] ? (heights[String(items[0].id)] ?? FALLBACK_CARD_HEIGHT) : 0;
  const collapsedHeight = frontHeight + Math.max(0, items.length - 1) * COLLAPSE_STEP;
  const expandedHeight = Math.max(0, cursor - gap);
  const stackHeight = items.length === 0 ? 0 : expanded ? expandedHeight : collapsedHeight;
  return { offsets, frontHeight, stackHeight };
}

function resolveRegionLabel(ariaLabel: string | undefined, id: string, labels: ToasterLabels) {
  if (ariaLabel) return ariaLabel;
  return id === DEFAULT_TOASTER_ID ? labels.regionAria : `${labels.regionAria}（${id}）`;
}

function resolveToasterConfig(props: ToasterProps) {
  const position = props.position ?? "bottom-right";
  const inline = props.inline ?? false;
  return {
    position,
    inline,
    isBottom: position.startsWith("bottom-"),
    surface: props.surface ?? "clean",
    gap: props.gap ?? 10,
    defaultDuration: props.duration ?? DEFAULT_TOASTER_DURATION,
    hotkey: props.hotkey === undefined ? "F8" : props.hotkey,
    positionClass: inline
      ? cn(TOASTER_INLINE_BASE, TOASTER_INLINE_POSITIONS[position])
      : cn(TOASTER_FIXED_BASE, TOASTER_FIXED_POSITIONS[position]),
  };
}

interface ToasterKeyboardArgs {
  hotkey: string | null;
  visibleItems: readonly ToasterItem[];
  scopedCount: number;
  sectionRef: { current: HTMLElement | null };
  cardRefs: { current: Map<ToasterId, HTMLLIElement> };
  onDismiss: (id: ToasterId) => void;
  onFocusState: (focused: boolean) => void;
}

function handleHotkeyJump(
  args: ToasterKeyboardArgs,
  previousFocusRef: { current: HTMLElement | null },
) {
  const first = args.visibleItems[0];
  if (!first) return;
  const active = document.activeElement;
  if (active instanceof HTMLElement && !args.sectionRef.current?.contains(active)) {
    previousFocusRef.current = active;
  }
  args.onFocusState(true);
  args.cardRefs.current.get(first.id)?.focus();
}

function handleEscapeKey(
  args: ToasterKeyboardArgs,
  previousFocusRef: { current: HTMLElement | null },
  pendingFocusRef: { current: boolean },
) {
  const active = document.activeElement;
  const found = active
    ? args.visibleItems.findIndex((item) => args.cardRefs.current.get(item.id)?.contains(active))
    : -1;
  const idx = found >= 0 ? found : 0;
  const target = args.visibleItems[idx];
  if (!target) return;
  const next = args.visibleItems[idx + 1] ?? args.visibleItems[idx - 1];
  args.onDismiss(target.id);
  if (next) {
    args.cardRefs.current.get(next.id)?.focus();
    return;
  }
  if (args.scopedCount > 1) {
    pendingFocusRef.current = true;
    return;
  }
  args.onFocusState(false);
  previousFocusRef.current?.focus();
  previousFocusRef.current = null;
}

function useToasterKeyboard(args: ToasterKeyboardArgs) {
  const previousFocusRef = useRef<HTMLElement | null>(null);
  const pendingFocusRef = useRef(false);

  useEffect(() => {
    const first = args.visibleItems[0];
    if (!pendingFocusRef.current || !first) return;
    pendingFocusRef.current = false;
    args.cardRefs.current.get(first.id)?.focus();
  }, [args.visibleItems, args.cardRefs]);

  useEffect(() => {
    const onKeyDown = (event: globalThis.KeyboardEvent) => {
      if (event.defaultPrevented) return;
      if (args.hotkey && event.key === args.hotkey && args.visibleItems.length > 0) {
        event.preventDefault();
        handleHotkeyJump(args, previousFocusRef);
        return;
      }
      if (event.key === "Escape" && args.sectionRef.current?.contains(document.activeElement)) {
        event.preventDefault();
        handleEscapeKey(args, previousFocusRef, pendingFocusRef);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [args]);
}

function useSectionInteractions(
  sectionRef: { current: HTMLElement | null },
  setHovered: (value: boolean) => void,
  setFocused: (value: boolean) => void,
) {
  useEffect(() => {
    const node = sectionRef.current;
    if (!node) return undefined;
    const onEnter = () => setHovered(true);
    const onLeave = (event: globalThis.MouseEvent) => {
      if (!node.contains(event.relatedTarget as Node | null)) setHovered(false);
    };
    const onFocusIn = () => setFocused(true);
    const onFocusOut = (event: globalThis.FocusEvent) => {
      if (!node.contains(event.relatedTarget as Node | null)) setFocused(false);
    };
    node.addEventListener("mouseenter", onEnter);
    node.addEventListener("mouseover", onEnter);
    node.addEventListener("mouseleave", onLeave);
    node.addEventListener("mouseout", onLeave);
    node.addEventListener("focusin", onFocusIn);
    node.addEventListener("focusout", onFocusOut);
    return () => {
      node.removeEventListener("mouseenter", onEnter);
      node.removeEventListener("mouseover", onEnter);
      node.removeEventListener("mouseleave", onLeave);
      node.removeEventListener("mouseout", onLeave);
      node.removeEventListener("focusin", onFocusIn);
      node.removeEventListener("focusout", onFocusOut);
    };
  }, [sectionRef, setHovered, setFocused]);
}

function useToasterSeed(
  store: ToasterStore,
  defaultToasts: ToasterProps["defaultToasts"],
  toasterId: string,
) {
  const seededRef = useRef(false);
  useEffect(() => {
    if (seededRef.current || !defaultToasts?.length) return;
    seededRef.current = true;
    store.seed(defaultToasts, toasterId);
  }, [store, defaultToasts, toasterId]);
}

function useToasterModel(props: ToasterProps) {
  const toasterId = props.id ?? DEFAULT_TOASTER_ID;
  const store = props.store ?? defaultToasterStore;
  const visibleCount = props.visibleToasts ?? 3;
  useToasterSeed(store, props.defaultToasts, toasterId);

  const allItems = useSyncExternalStore(store.subscribe, store.getSnapshot, store.getSnapshot);
  const scopedItems = useMemo(
    () => allItems.filter((item) => item.toaster === toasterId),
    [allItems, toasterId],
  );
  const visibleItems = useMemo(
    () => scopedItems.slice(0, visibleCount),
    [scopedItems, visibleCount],
  );
  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false);
  const [heights, setHeights] = useState<Record<string, number>>({});
  const handleDismiss = useCallback((id: ToasterId) => store.dismiss(id, "manual"), [store]);
  const handleAutoClose = useCallback((id: ToasterId) => store.dismiss(id, "auto"), [store]);
  const handleMeasure = useCallback((id: ToasterId, height: number) => {
    const key = String(id);
    setHeights((prev) => (prev[key] === height ? prev : { ...prev, [key]: height }));
  }, []);

  return {
    toasterId,
    scopedCount: scopedItems.length,
    visibleItems,
    expanded: Boolean(props.expand) || hovered || focused,
    heights,
    setHovered,
    setFocused,
    handleDismiss,
    handleAutoClose,
    handleMeasure,
  };
}
function stripToasterProps(props: ToasterProps) {
  const {
    id: _id,
    position: _p,
    surface: _s,
    visibleToasts: _v,
    expand: _e,
    gap: _g,
    duration: _d,
    inline: _in,
    hotkey: _hk,
    store: _st,
    defaultToasts: _dt,
    labels: _lb,
    className: _cn,
    ref: _ref,
    ...rest
  } = props;
  return rest;
}

function assignSectionRef(
  target: Ref<HTMLElement> | undefined,
  localRef: { current: HTMLElement | null },
  node: HTMLElement | null,
) {
  localRef.current = node;
  if (typeof target === "function") target(node);
  else if (target) target.current = node;
}

interface ToasterListProps {
  cfg: ReturnType<typeof resolveToasterConfig>;
  model: ReturnType<typeof useToasterModel>;
  layout: ReturnType<typeof computeStackLayout>;
  labels: ToasterLabels;
  reducedMotion: boolean;
  registerNode: (id: ToasterId, node: HTMLLIElement | null) => void;
}

function ToasterList({
  cfg,
  model,
  layout,
  labels,
  reducedMotion,
  registerNode,
}: ToasterListProps) {
  return (
    <ol className={TOASTER_LIST_CLASS} style={{ minHeight: layout.stackHeight }}>
      <AnimatePresence initial={false}>
        {model.visibleItems.map((item, index) => (
          <ToasterCard
            key={String(item.id)}
            item={item}
            index={index}
            expanded={model.expanded}
            isBottom={cfg.isBottom}
            surface={cfg.surface}
            reducedMotion={reducedMotion}
            paused={model.expanded}
            defaultDuration={cfg.defaultDuration}
            yOffset={layout.offsets[index] ?? 0}
            collapsedHeight={layout.frontHeight}
            labels={labels}
            onDismiss={model.handleDismiss}
            onAutoClose={model.handleAutoClose}
            onMeasure={model.handleMeasure}
            registerNode={registerNode}
          />
        ))}
      </AnimatePresence>
    </ol>
  );
}

export function Toaster(props: ToasterProps) {
  const cfg = resolveToasterConfig(props);
  const labels = useMemo(() => ({ ...DEFAULT_TOASTER_LABELS, ...props.labels }), [props.labels]);
  const reducedMotion = Boolean(useReducedMotion());
  const sectionRef = useRef<HTMLElement | null>(null);
  const cardRefs = useRef<Map<ToasterId, HTMLLIElement>>(new Map());
  const model = useToasterModel(props);
  const registerNode = useCallback((id: ToasterId, node: HTMLLIElement | null) => {
    if (node) cardRefs.current.set(id, node);
    else cardRefs.current.delete(id);
  }, []);

  useSectionInteractions(sectionRef, model.setHovered, model.setFocused);
  useToasterKeyboard({
    hotkey: cfg.hotkey,
    visibleItems: model.visibleItems,
    scopedCount: model.scopedCount,
    sectionRef,
    cardRefs,
    onDismiss: model.handleDismiss,
    onFocusState: model.setFocused,
  });

  const layout = computeStackLayout(model.visibleItems, model.heights, cfg.gap, model.expanded);
  const sectionClass = cn(
    cfg.positionClass,
    model.visibleItems.length > 0 && "pointer-events-auto",
    props.className,
  );

  return (
    <section
      ref={(node) => assignSectionRef(props.ref, sectionRef, node)}
      aria-label={resolveRegionLabel(props["aria-label"], model.toasterId, labels)}
      data-slot="toaster"
      data-position={cfg.position}
      data-surface={cfg.surface}
      data-expanded={model.expanded ? "true" : "false"}
      data-inline={cfg.inline ? "true" : undefined}
      className={sectionClass}
      {...stripToasterProps(props)}
    >
      <ToasterList
        cfg={cfg}
        model={model}
        layout={layout}
        labels={labels}
        reducedMotion={reducedMotion}
        registerNode={registerNode}
      />
    </section>
  );
}
