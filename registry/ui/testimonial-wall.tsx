// 本文件由 scripts/generate-registry.mjs 从组件源码生成，请勿手工修改。
import {
  DataState,
  resolveDataStatus,
  type DataSourceProps,
  type DataStateLabels,
  type DataStatusProps,
  useAdaptedData,
} from "@/components/ui/data-state";
import { cn } from "@/lib/utils";
import {
  type CSSProperties,
  type ComponentProps,
  type FocusEvent as ReactFocusEvent,
  type MouseEvent as ReactMouseEvent,
  type MutableRefObject,
  type PointerEvent as ReactPointerEvent,
  type ReactNode,
  type RefObject,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";

export const wallRootClass = () =>
  "@container relative box-border flex w-full max-w-[960px] min-w-0 flex-col items-center text-foreground antialiased";

export const wallEyebrowClass = (variant: TestimonialWallStyleVariant) =>
  cn(
    "m-0 text-center text-muted-foreground",
    variant === "classic"
      ? "text-sm leading-5 font-normal"
      : "text-[10px] leading-4 font-medium tracking-[0.06em] uppercase",
  );

export const wallTitleClass = (variant: TestimonialWallStyleVariant) =>
  cn(
    "m-0 mt-1.5 text-center text-foreground",
    variant === "classic"
      ? "text-[28px] leading-9 font-semibold tracking-tight"
      : "text-2xl leading-8 font-medium tracking-[-0.015em]",
  );

export const wallGridClass = (
  colCount: TestimonialWallColumns,
  variant: TestimonialWallStyleVariant,
  anyDragging: boolean,
) =>
  cn(
    "relative box-border grid w-full px-3",
    colCount === 1 ? "grid-cols-1" : colCount === 2 ? "grid-cols-2" : "grid-cols-3",
    variant === "classic" ? "gap-3.5 @[740px]:gap-4" : "gap-3 @[740px]:gap-4",
    !anyDragging &&
      (variant === "classic"
        ? "[&:has([data-tw-card]:hover)_[data-tw-card]:not(:hover)]:opacity-62"
        : "[&:has([data-tw-card]:hover)_[data-tw-card]:not(:hover)]:opacity-60"),
  );

export const wallCardClass = (variant: TestimonialWallStyleVariant) =>
  cn(
    "group/card relative box-border m-0 flex flex-col bg-card text-left transition-[transform,opacity,box-shadow] duration-[320ms] ease-(--ui-ease-standard) has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-solid has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-ring motion-reduce:transition-none",
    variant === "classic"
      ? "gap-3.5 rounded-2xl border border-border px-5 py-[18px] shadow-[0_1px_2px_rgba(0,0,0,0.04)] hover:-translate-y-[3px] hover:shadow-[0_6px_18px_-6px_rgba(0,0,0,0.1)]"
      : "gap-4 rounded-[12px] p-[18px] shadow-[0_0_0_0.5px_var(--ui-border),0_1px_1px_-1px_rgba(0,0,0,0.1),0_1px_2px_0_rgba(0,0,0,0.05)] hover:-translate-y-0.5 hover:shadow-[0_0_0_0.5px_var(--ui-border-strong),0_4px_14px_-4px_rgba(0,0,0,0.1)] @[480px]:p-5",
  );
export type TestimonialWallStyleVariant = "clean" | "classic";
export type TestimonialWallColumns = 1 | 2 | 3;

export interface TestimonialItem {
  id?: string;
  quote: string;
  name: string;
  role?: string;
  company?: string;
  avatar?: string;
  rating?: number;
  verified?: boolean;
}

export interface TestimonialWallData {
  eyebrow?: ReactNode;
  title?: ReactNode;
  items: readonly TestimonialItem[];
}

export interface TestimonialWallTextLabels extends DataStateLabels {
  regionLabel: string;
  verifiedLabel: string;
  ratingAriaLabel: (rating: number) => string;
}

export interface TestimonialWallBaseProps
  extends Omit<ComponentProps<"section">, "title">, DataStatusProps {
  variant?: TestimonialWallStyleVariant;
  eyebrow?: ReactNode;
  title?: ReactNode;
  items?: readonly TestimonialItem[];
  columns?: TestimonialWallColumns;
  speed?: number;
  height?: number;
  pauseOnHover?: boolean;
  label?: string;
  textLabels?: Partial<TestimonialWallTextLabels>;
  onSelectItem?: (item: TestimonialItem, index: number) => void;
}

export type TestimonialWallProps<TSource = TestimonialWallData> = TestimonialWallBaseProps &
  DataSourceProps<TestimonialWallData, TSource>;
interface IndexedTestimonial {
  item: TestimonialItem;
  originalIndex: number;
}

const DEFAULT_TESTIMONIAL_LABELS: TestimonialWallTextLabels = {
  loading: "正在加载客户评价",
  empty: "暂无客户评价",
  error: "客户评价加载失败",
  retry: "重试",
  regionLabel: "客户评价墙",
  verifiedLabel: "已认证客户",
  ratingAriaLabel: (rating) => `评分 ${rating} / 5`,
};

const COLUMN_SPEED_FACTORS = [1, 1.14, 0.88] as const;
const COLUMN_PHASE_OFFSETS = [0, 0.37, 0.68] as const;

const extractAuthorInitials = (name: string): string => {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length >= 2) {
    const first = Array.from(parts[0] ?? "")[0] ?? "";
    const second = Array.from(parts[parts.length - 1] ?? "")[0] ?? "";
    return (first + second).toUpperCase();
  }
  const chars = Array.from(name.trim());
  if (chars.length === 0) return "?";
  return chars.slice(0, 2).join("").toUpperCase();
};

const sanitizeAvatarUrl = (src?: string): string | undefined => {
  if (!src) return undefined;
  const trimmed = src.trim();
  if (trimmed.length === 0 || trimmed.length > 2048) return undefined;
  if (trimmed.startsWith("/") || trimmed.startsWith("./")) return trimmed;
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === "http:" || parsed.protocol === "https:"
      ? parsed.toString()
      : undefined;
  } catch {
    return undefined;
  }
};

const resolveActiveColumnCount = (
  containerWidth: number,
  maxColumns: TestimonialWallColumns,
  itemCount: number,
): TestimonialWallColumns => {
  const byWidth =
    containerWidth > 0 && containerWidth < 480
      ? 1
      : containerWidth > 0 && containerWidth < 740
        ? 2
        : 3;
  const capped = Math.min(maxColumns, byWidth, Math.max(1, itemCount));
  return capped <= 1 ? 1 : capped === 2 ? 2 : 3;
};

const splitIntoWallColumns = (
  items: readonly TestimonialItem[],
  colCount: TestimonialWallColumns,
): IndexedTestimonial[][] => {
  if (items.length === 0) return [];
  const buckets: IndexedTestimonial[][] = Array.from({ length: colCount }, () => []);
  items.forEach((item, originalIndex) => {
    buckets[originalIndex % colCount]?.push({ item, originalIndex });
  });
  return buckets.filter((col) => col.length > 0);
};

const wallMaskStyle = (
  variant: TestimonialWallStyleVariant,
  reducedMotion: boolean,
): CSSProperties | undefined => {
  if (reducedMotion) return undefined;
  const fade = variant === "classic" ? "var(--tw-fade, 96px)" : "var(--tw-fade, 120px)";
  const gradient =
    variant === "classic"
      ? `linear-gradient(180deg, transparent, #000 ${fade}, #000 calc(100% - ${fade}), transparent)`
      : `linear-gradient(180deg, transparent 0, rgba(0, 0, 0, 0.35) calc(${fade} * 0.4), #000 ${fade}, #000 calc(100% - ${fade}), rgba(0, 0, 0, 0.35) calc(100% - ${fade} * 0.4), transparent 100%)`;
  return {
    maskImage: gradient,
    WebkitMaskImage: gradient,
  };
};
function useWallMeasure(
  viewRef: MutableRefObject<HTMLDivElement | null>,
  trackRef: MutableRefObject<HTMLDivElement | null>,
  firstSetRef: MutableRefObject<HTMLUListElement | null>,
  stateRef: MutableRefObject<WallColumnPhysics>,
  applyTransform: () => void,
  reducedMotion: boolean,
): number {
  const [copies, setCopies] = useState(3);

  useEffect(() => {
    if (reducedMotion) {
      if (trackRef.current) trackRef.current.style.transform = "";
      return;
    }
    const view = viewRef.current;
    const firstSet = firstSetRef.current;
    if (!view || !firstSet) return;

    const measure = () => {
      const h = firstSet.getBoundingClientRect().height;
      stateRef.current.h = h;
      if (h <= 1) return;
      if (!stateRef.current.phaseInitialized) {
        stateRef.current.phaseInitialized = true;
        stateRef.current.y = wrapVerticalOffset(h * stateRef.current.phaseRatio, h);
      } else {
        stateRef.current.y = wrapVerticalOffset(stateRef.current.y, h);
      }
      setCopies(clampVal(Math.ceil(view.clientHeight / h) + 2, 3, WALL_MAX_COPIES));
      applyTransform();
    };

    measure();
    if (typeof ResizeObserver === "undefined") return;
    const ro = new ResizeObserver(measure);
    ro.observe(view);
    ro.observe(firstSet);
    return () => ro.disconnect();
  }, [applyTransform, firstSetRef, reducedMotion, stateRef, trackRef, viewRef]);

  return copies;
}

function useWallRafLoop(
  viewRef: MutableRefObject<HTMLDivElement | null>,
  stateRef: MutableRefObject<WallColumnPhysics>,
  applyTransform: () => void,
  reducedMotion: boolean,
) {
  useEffect(() => {
    if (reducedMotion) return;
    return mountWallRafLoop(viewRef.current, () => stateRef.current, applyTransform);
  }, [applyTransform, reducedMotion, stateRef, viewRef]);
}

function handleDragMove(
  s: WallColumnPhysics,
  event: ReactPointerEvent<HTMLDivElement>,
  notifyDrag: (active: boolean) => void,
  applyTransform: () => void,
) {
  if (!s.pointerDown || event.pointerId !== s.pointerId) return;
  if (!s.dragging && Math.abs(event.clientY - s.startY) > WALL_DRAG_THRESHOLD) {
    s.dragging = true;
    s.nudgeRemaining = 0;
    notifyDrag(true);
    tryWallCapture(event.currentTarget, event.pointerId);
  }
  if (!s.dragging) return;
  advanceWallDrag(s, event.clientY);
  applyTransform();
}

function handleDragEnd(
  s: WallColumnPhysics,
  event: ReactPointerEvent<HTMLDivElement>,
  notifyDrag: (active: boolean) => void,
) {
  if (event.pointerType === "touch") {
    s.touchPaused = false;
    return;
  }
  if (!s.pointerDown || event.pointerId !== s.pointerId) return;
  s.pointerDown = false;
  if (!s.dragging) return;
  s.dragging = false;
  notifyDrag(false);
  releaseWallDrag(s);
  tryWallRelease(event.currentTarget, event.pointerId);
}

function useWallPointerScrub(
  stateRef: MutableRefObject<WallColumnPhysics>,
  applyTransform: () => void,
  reducedMotion: boolean,
  onDraggingChange?: (dragging: boolean) => void,
) {
  const [dragging, setDragging] = useState(false);
  const notifyDrag = useCallback(
    (active: boolean) => {
      setDragging(active);
      onDraggingChange?.(active);
    },
    [onDraggingChange],
  );
  const onPointerDown = useCallback(
    (event: ReactPointerEvent<HTMLDivElement>) => {
      if (reducedMotion) return;
      if (event.pointerType === "touch") {
        stateRef.current.touchPaused = true;
        return;
      }
      if (event.button === 0) startWallDragTrack(stateRef.current, event.pointerId, event.clientY);
    },
    [reducedMotion, stateRef],
  );
  const onPointerMove = useCallback(
    (event: ReactPointerEvent<HTMLDivElement>) =>
      handleDragMove(stateRef.current, event, notifyDrag, applyTransform),
    [applyTransform, notifyDrag, stateRef],
  );
  const finishPointer = useCallback(
    (event: ReactPointerEvent<HTMLDivElement>) =>
      handleDragEnd(stateRef.current, event, notifyDrag),
    [notifyDrag, stateRef],
  );

  return { dragging, onPointerDown, onPointerMove, finishPointer };
}

function useWallFocusHover(
  viewRef: MutableRefObject<HTMLDivElement | null>,
  stateRef: MutableRefObject<WallColumnPhysics>,
  reducedMotion: boolean,
) {
  const onPointerEnter = useCallback(
    (event: ReactPointerEvent<HTMLDivElement>) => {
      if (event.pointerType !== "touch") stateRef.current.hoverPaused = true;
    },
    [stateRef],
  );
  const onPointerLeave = useCallback(
    (event: ReactPointerEvent<HTMLDivElement>) => {
      if (event.pointerType !== "touch") stateRef.current.hoverPaused = false;
    },
    [stateRef],
  );
  const onFocus = useCallback(
    (event: ReactFocusEvent<HTMLDivElement>) => {
      if (!isWallKeyboardFocus(event.target)) return;
      stateRef.current.focusPaused = true;
      const view = viewRef.current;
      if (reducedMotion || !view || !(event.target instanceof HTMLElement)) return;
      stateRef.current.nudgeRemaining += computeVerticalFocusNudge(
        view.getBoundingClientRect(),
        event.target.getBoundingClientRect(),
      );
    },
    [reducedMotion, stateRef, viewRef],
  );
  const onBlur = useCallback(
    (event: ReactFocusEvent<HTMLDivElement>) => {
      if (!event.currentTarget.contains(event.relatedTarget)) {
        stateRef.current.focusPaused = false;
      }
    },
    [stateRef],
  );
  const onClickCapture = useCallback(
    (event: ReactMouseEvent<HTMLDivElement>) => {
      if (performance.now() > stateRef.current.suppressClickUntil) return;
      event.preventDefault();
      event.stopPropagation();
    },
    [stateRef],
  );

  return { onPointerEnter, onPointerLeave, onFocus, onBlur, onClickCapture };
}

interface WallColumnEngineOptions {
  speed: number;
  dirSign: 1 | -1;
  phaseRatio: number;
  pauseOnHover: boolean;
  reducedMotion: boolean;
  onDraggingChange?: (dragging: boolean) => void;
}

function useWallColumnEngine(options: WallColumnEngineOptions) {
  const { speed, dirSign, phaseRatio, pauseOnHover, reducedMotion, onDraggingChange } = options;
  const baseVelocity = Math.max(0, speed) * dirSign;

  const viewRef = useRef<HTMLDivElement | null>(null);
  const trackRef = useRef<HTMLDivElement | null>(null);
  const firstSetRef = useRef<HTMLUListElement | null>(null);
  const stateRef = useRef<WallColumnPhysics>(
    createColumnPhysics(baseVelocity, phaseRatio, pauseOnHover),
  );

  useEffect(() => {
    stateRef.current.baseVelocity = baseVelocity;
    stateRef.current.pauseOnHover = pauseOnHover;
  }, [baseVelocity, pauseOnHover]);

  const applyTransform = useCallback(() => {
    const track = trackRef.current;
    if (track) track.style.transform = `translate3d(0, ${-stateRef.current.y}px, 0)`;
  }, []);

  const copies = useWallMeasure(
    viewRef,
    trackRef,
    firstSetRef,
    stateRef,
    applyTransform,
    reducedMotion,
  );
  useWallRafLoop(viewRef, stateRef, applyTransform, reducedMotion);
  const scrub = useWallPointerScrub(stateRef, applyTransform, reducedMotion, onDraggingChange);
  const focusHover = useWallFocusHover(viewRef, stateRef, reducedMotion);

  return {
    viewRef,
    trackRef,
    firstSetRef,
    copies,
    dragging: scrub.dragging,
    handlers: {
      ...focusHover,
      onPointerDown: scrub.onPointerDown,
      onPointerMove: scrub.onPointerMove,
      onPointerUp: scrub.finishPointer,
      onPointerCancel: scrub.finishPointer,
    },
  };
}
const WALL_DRAG_THRESHOLD = 4;
const WALL_MAX_COAST_V = 2200;
const WALL_STALE_MS = 80;
const WALL_MAX_COPIES = 8;

interface WallColumnPhysics {
  y: number;
  v: number;
  h: number;
  phaseInitialized: boolean;
  phaseRatio: number;
  nudgeRemaining: number;
  coasting: boolean;
  hoverPaused: boolean;
  focusPaused: boolean;
  touchPaused: boolean;
  inView: boolean;
  dragging: boolean;
  pointerDown: boolean;
  pointerId: number;
  startY: number;
  lastY: number;
  lastMoveTs: number;
  dragVelocity: number;
  suppressClickUntil: number;
  baseVelocity: number;
  pauseOnHover: boolean;
}

const wrapVerticalOffset = (offset: number, period: number): number =>
  period > 0 ? ((offset % period) + period) % period : 0;

const clampVal = (value: number, min: number, max: number): number =>
  Math.min(max, Math.max(min, value));

const createColumnPhysics = (
  baseVelocity: number,
  phaseRatio: number,
  pauseOnHover: boolean,
): WallColumnPhysics => ({
  y: 0,
  v: baseVelocity,
  h: 0,
  phaseInitialized: false,
  phaseRatio,
  nudgeRemaining: 0,
  coasting: false,
  hoverPaused: false,
  focusPaused: false,
  touchPaused: false,
  inView: true,
  dragging: false,
  pointerDown: false,
  pointerId: -1,
  startY: 0,
  lastY: 0,
  lastMoveTs: 0,
  dragVelocity: 0,
  suppressClickUntil: 0,
  baseVelocity,
  pauseOnHover,
});

const resolveWallTau = (paused: boolean, coasting: boolean): number => {
  if (paused) return 0.32;
  return coasting ? 0.55 : 0.7;
};

const consumeWallNudge = (s: WallColumnPhysics, dt: number): number => {
  if (Math.abs(s.nudgeRemaining) <= 0.25) {
    s.nudgeRemaining = 0;
    return 0;
  }
  const step = s.nudgeRemaining * (1 - Math.exp(-dt / 0.14));
  s.nudgeRemaining -= step;
  return step;
};

const stepWallFrame = (s: WallColumnPhysics, dt: number): void => {
  if (s.h <= 0 || s.dragging) return;
  const paused = (s.pauseOnHover && s.hoverPaused) || s.focusPaused || s.touchPaused;
  const target = paused ? 0 : s.baseVelocity;
  const tau = resolveWallTau(paused, s.coasting);
  s.v += (target - s.v) * (1 - Math.exp(-dt / tau));
  if (s.coasting && Math.abs(s.v - target) < 4) s.coasting = false;
  const delta = s.v * dt + consumeWallNudge(s, dt);
  s.y = wrapVerticalOffset(s.y + delta, s.h);
};

const startWallDragTrack = (s: WallColumnPhysics, pointerId: number, clientY: number) => {
  s.pointerDown = true;
  s.pointerId = pointerId;
  s.startY = clientY;
  s.lastY = clientY;
  s.lastMoveTs = performance.now();
  s.dragVelocity = 0;
};

const advanceWallDrag = (s: WallColumnPhysics, clientY: number) => {
  const now = performance.now();
  const dy = clientY - s.lastY;
  const dt = Math.max((now - s.lastMoveTs) / 1000, 0.004);
  s.lastY = clientY;
  s.lastMoveTs = now;
  s.y = wrapVerticalOffset(s.y - dy, s.h);
  const inst = clampVal(-dy / dt, -WALL_MAX_COAST_V, WALL_MAX_COAST_V);
  s.dragVelocity = s.dragVelocity * 0.65 + inst * 0.35;
};

const releaseWallDrag = (s: WallColumnPhysics) => {
  const now = performance.now();
  const stale = now - s.lastMoveTs > WALL_STALE_MS;
  s.v = stale ? 0 : clampVal(s.dragVelocity, -WALL_MAX_COAST_V, WALL_MAX_COAST_V);
  s.coasting = !stale && Math.abs(s.v) > 8;
  s.suppressClickUntil = now + 120;
};

const computeVerticalFocusNudge = (viewRect: DOMRect, targetRect: DOMRect): number => {
  const pad = Math.min(viewRect.height * 0.24, 120);
  if (targetRect.top < viewRect.top + pad) return targetRect.top - (viewRect.top + pad);
  if (targetRect.bottom > viewRect.bottom - pad) return targetRect.bottom - (viewRect.bottom - pad);
  return 0;
};

const isWallKeyboardFocus = (target: EventTarget): boolean => {
  if (!(target instanceof HTMLElement)) return false;
  try {
    return target.matches(":focus-visible");
  } catch {
    return false;
  }
};

const tryWallCapture = (el: HTMLDivElement, pointerId: number) => {
  try {
    el.setPointerCapture(pointerId);
  } catch {
    // 忽略合成事件的指针捕获异常
  }
};

const tryWallRelease = (el: HTMLDivElement, pointerId: number) => {
  try {
    if (el.hasPointerCapture(pointerId)) el.releasePointerCapture(pointerId);
  } catch {
    // 忽略已释放的指针捕获异常
  }
};

const mountWallRafLoop = (
  view: HTMLDivElement | null,
  getState: () => WallColumnPhysics,
  applyTransform: () => void,
): (() => void) => {
  let rafId = 0;
  let lastTs = 0;

  const tick = (now: number) => {
    rafId = 0;
    const s = getState();
    if (!s.inView || document.hidden) {
      lastTs = 0;
      return;
    }
    const dt = lastTs > 0 ? Math.min((now - lastTs) / 1000, 0.05) : 0;
    lastTs = now;
    if (dt > 0) {
      stepWallFrame(s, dt);
      applyTransform();
    }
    rafId = window.requestAnimationFrame(tick);
  };
  const start = () => {
    if (rafId !== 0 || !getState().inView || document.hidden) return;
    lastTs = 0;
    rafId = window.requestAnimationFrame(tick);
  };
  const stop = () => {
    if (rafId !== 0) window.cancelAnimationFrame(rafId);
    rafId = 0;
    lastTs = 0;
  };
  const onVis = () => (document.hidden ? stop() : start());
  document.addEventListener("visibilitychange", onVis);
  const io =
    view && typeof IntersectionObserver !== "undefined"
      ? new IntersectionObserver((entries) => {
          getState().inView = entries.some((entry) => entry.isIntersecting);
          if (getState().inView) start();
          else stop();
        })
      : undefined;
  if (view && io) io.observe(view);
  start();
  return () => {
    stop();
    io?.disconnect();
    document.removeEventListener("visibilitychange", onVis);
  };
};
const STAR_INDICES = [1, 2, 3, 4, 5] as const;

function MonochromeStars({
  rating,
  variant,
  srLabel,
}: {
  rating?: number;
  variant: TestimonialWallStyleVariant;
  srLabel: string;
}) {
  if (typeof rating !== "number" || !Number.isFinite(rating) || rating <= 0) return null;
  const clamped = Math.min(5, Math.max(1, Math.round(rating)));
  const sizeClass = variant === "classic" ? "size-[13px]" : "size-3";
  return (
    <div className={`flex items-center gap-0.5 ${variant === "classic" ? "-mb-1" : "-mb-1.5"}`}>
      <span className="sr-only">{srLabel}</span>
      {STAR_INDICES.map((idx) => (
        <svg
          key={idx}
          aria-hidden="true"
          viewBox="0 0 16 16"
          className={`${sizeClass} shrink-0 ${
            idx <= clamped ? "fill-muted-foreground" : "fill-border"
          }`}
        >
          <path d="M8 1.4 10 5.5l4.5.7-3.2 3.2.8 4.5L8 11.7 3.9 13.9l.8-4.5-3.2-3.2L6 5.5 8 1.4Z" />
        </svg>
      ))}
    </div>
  );
}

function AuthorAvatar({
  name,
  avatar,
  variant,
}: {
  name: string;
  avatar?: string;
  variant: TestimonialWallStyleVariant;
}) {
  const [failed, setFailed] = useState(false);
  const safeSrc = !failed ? sanitizeAvatarUrl(avatar) : undefined;
  const dim =
    variant === "classic" ? "size-9 text-[12.5px] font-semibold" : "size-8 text-xs font-medium";

  if (safeSrc) {
    return (
      <img
        src={safeSrc}
        alt=""
        loading="lazy"
        decoding="async"
        draggable={false}
        onError={() => setFailed(true)}
        className={`${dim} shrink-0 rounded-full object-cover shadow-[0_0_0_0.5px_var(--ui-border)]`}
      />
    );
  }
  return (
    <span
      aria-hidden="true"
      className={`${dim} inline-flex shrink-0 items-center justify-center rounded-full bg-secondary text-muted-foreground shadow-[0_0_0_0.5px_var(--ui-border)]`}
    >
      {extractAuthorInitials(name)}
    </span>
  );
}

function VerifiedBadge({ label }: { label: string }) {
  return (
    <svg aria-label={label} viewBox="0 0 16 16" className="size-3.5 shrink-0 text-muted-foreground">
      <title>{label}</title>
      <circle cx="8" cy="8" r="6.5" className="fill-muted-foreground/20" />
      <path
        d="M5.3 8.2 7.1 10l3.7-3.8"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

interface TestimonialCardProps {
  item: TestimonialItem;
  originalIndex: number;
  variant: TestimonialWallStyleVariant;
  decorativeCopy: boolean;
  labels: TestimonialWallTextLabels;
  onSelectItem?: (item: TestimonialItem, index: number) => void;
}

function TestimonialCard({
  item,
  originalIndex,
  variant,
  decorativeCopy,
  labels,
  onSelectItem,
}: TestimonialCardProps) {
  const metaText = [item.role, item.company].filter(Boolean).join(" · ");
  const ratingText =
    typeof item.rating === "number" ? labels.ratingAriaLabel(Math.round(item.rating)) : "";

  return (
    <figure data-tw-card="" className={wallCardClass(variant)}>
      {!decorativeCopy ? (
        <button
          type="button"
          aria-label={`${item.name}${metaText ? `，${metaText}` : ""}`}
          onClick={() => onSelectItem?.(item, originalIndex)}
          className="absolute inset-0 z-10 cursor-inherit appearance-none rounded-[inherit] border-0 bg-transparent p-0 outline-none"
        />
      ) : null}

      <MonochromeStars rating={item.rating} variant={variant} srLabel={ratingText} />

      <blockquote className="m-0">
        <p
          dir="auto"
          className="m-0 line-clamp-10 whitespace-pre-line text-sm leading-[22px] tracking-[-0.006em] text-foreground"
        >
          {item.quote}
        </p>
      </blockquote>

      <figcaption className="flex items-center gap-2.5">
        <AuthorAvatar name={item.name} avatar={item.avatar} variant={variant} />
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-1">
            <span className="line-clamp-2 text-[13px] leading-5 font-medium text-foreground">
              {item.name}
            </span>
            {item.verified ? <VerifiedBadge label={labels.verifiedLabel} /> : null}
          </div>
          {metaText ? (
            <p className="m-0 line-clamp-2 text-xs leading-4 text-muted-foreground">{metaText}</p>
          ) : null}
        </div>
      </figcaption>
    </figure>
  );
}
interface TestimonialColumnProps {
  colIndex: number;
  entries: readonly IndexedTestimonial[];
  speed: number;
  pauseOnHover: boolean;
  variant: TestimonialWallStyleVariant;
  reducedMotion: boolean;
  labels: TestimonialWallTextLabels;
  onDraggingChange?: (dragging: boolean) => void;
  onSelectItem?: (item: TestimonialItem, index: number) => void;
}

function WallColumnSet({
  copyIndex,
  entries,
  variant,
  labels,
  setRef,
  onSelectItem,
}: {
  copyIndex: number;
  entries: readonly IndexedTestimonial[];
  variant: TestimonialWallStyleVariant;
  labels: TestimonialWallTextLabels;
  setRef?: RefObject<HTMLUListElement | null>;
  onSelectItem?: (item: TestimonialItem, index: number) => void;
}) {
  const isDuplicate = copyIndex > 0;
  const itemGap = variant === "classic" ? "pb-4" : "pb-3.5";

  return (
    <ul
      ref={setRef}
      data-tw-set={copyIndex}
      aria-hidden={isDuplicate ? true : undefined}
      inert={isDuplicate ? true : undefined}
      className="m-0 flex shrink-0 list-none flex-col p-0"
    >
      {entries.map((entry) => (
        <li
          key={`${copyIndex}-${entry.item.id ?? `${entry.originalIndex}-${entry.item.name}`}`}
          className={itemGap}
        >
          <TestimonialCard
            item={entry.item}
            originalIndex={entry.originalIndex}
            variant={variant}
            decorativeCopy={isDuplicate}
            labels={labels}
            onSelectItem={onSelectItem}
          />
        </li>
      ))}
    </ul>
  );
}

const resolveColumnKinematics = (colIndex: number, speed: number) => ({
  speed: speed * (COLUMN_SPEED_FACTORS[colIndex % COLUMN_SPEED_FACTORS.length] ?? 1),
  phaseRatio: COLUMN_PHASE_OFFSETS[colIndex % COLUMN_PHASE_OFFSETS.length] ?? 0,
  dirSign: (colIndex % 2 === 1 ? -1 : 1) as 1 | -1,
});

function TestimonialColumn(props: TestimonialColumnProps) {
  const kinematics = resolveColumnKinematics(props.colIndex, props.speed);
  const { viewRef, trackRef, firstSetRef, copies, dragging, handlers } = useWallColumnEngine({
    ...kinematics,
    pauseOnHover: props.pauseOnHover,
    reducedMotion: props.reducedMotion,
    onDraggingChange: props.onDraggingChange,
  });

  if (props.reducedMotion) {
    return (
      <div data-tw-col={props.colIndex} className="flex min-w-0 flex-col">
        <WallColumnSet
          copyIndex={0}
          entries={props.entries}
          variant={props.variant}
          labels={props.labels}
          onSelectItem={props.onSelectItem}
        />
      </div>
    );
  }

  const copyIndices = Array.from({ length: copies }, (_, idx) => idx);
  const cursorClass = dragging ? "cursor-grabbing" : "cursor-grab";
  return (
    <div
      ref={viewRef}
      data-tw-col={props.colIndex}
      data-dragging={dragging ? "true" : undefined}
      className={`relative h-full min-w-0 overflow-hidden touch-pan-y select-none ${cursorClass}`}
      {...handlers}
    >
      <div ref={trackRef} data-tw-track="" className="flex flex-col will-change-transform">
        {copyIndices.map((copyIndex) => (
          <WallColumnSet
            key={copyIndex}
            copyIndex={copyIndex}
            entries={props.entries}
            variant={props.variant}
            labels={props.labels}
            setRef={copyIndex === 0 ? firstSetRef : undefined}
            onSelectItem={props.onSelectItem}
          />
        ))}
      </div>
    </div>
  );
}
const EMPTY_ITEMS: readonly TestimonialItem[] = [];

const subscribeReduced = (onChange: () => void): (() => void) => {
  if (typeof window === "undefined" || typeof window.matchMedia !== "function") {
    return () => undefined;
  }
  const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
  mq.addEventListener("change", onChange);
  return () => mq.removeEventListener("change", onChange);
};

const readReduced = (): boolean => {
  if (typeof window === "undefined" || typeof window.matchMedia !== "function") return false;
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
};

const usePrefersReducedMotion = (): boolean =>
  useSyncExternalStore(subscribeReduced, readReduced, () => false);

const pickSectionAttrs = (
  props: TestimonialWallProps<unknown>,
): Omit<ComponentProps<"section">, "title"> => {
  const {
    data: _d,
    adapter: _a,
    status: _st,
    error: _e,
    onRetry: _r,
    loadingState: _ls,
    emptyState: _es,
    errorState: _ers,
    variant: _v,
    eyebrow: _eb,
    title: _t,
    items: _it,
    columns: _cl,
    speed: _sp,
    height: _h,
    pauseOnHover: _ph,
    label: _la,
    textLabels: _tl,
    onSelectItem: _os,
    className: _cn,
    style: _sy,
    ...rest
  } = props;
  return rest;
};

function useMeasuredWidth(ref: RefObject<HTMLDivElement | null>): number {
  const [width, setWidth] = useState(0);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const update = () => setWidth(el.clientWidth);
    update();
    if (typeof ResizeObserver === "undefined") return;
    const ro = new ResizeObserver(update);
    ro.observe(el);
    return () => ro.disconnect();
  }, [ref]);
  return width;
}

function WallHeader({
  eyebrow,
  title,
  variant,
}: {
  eyebrow?: TestimonialWallProps["eyebrow"];
  title?: TestimonialWallProps["title"];
  variant: TestimonialWallStyleVariant;
}) {
  if (!eyebrow && !title) return null;
  return (
    <header className="mb-6 flex flex-col items-center">
      {eyebrow ? <p className={wallEyebrowClass(variant)}>{eyebrow}</p> : null}
      {title ? <h2 className={wallTitleClass(variant)}>{title}</h2> : null}
    </header>
  );
}

const resolveWallOptions = <TSource,>(props: TestimonialWallProps<TSource>) => ({
  variant: props.variant ?? "clean",
  maxColumns: props.columns ?? 3,
  speed: props.speed ?? 28,
  pauseOnHover: props.pauseOnHover ?? true,
});

const resolveWallContent = <TSource,>(
  props: TestimonialWallProps<TSource>,
  adapted: TestimonialWallData | undefined,
) => ({
  items: props.items ?? adapted?.items ?? EMPTY_ITEMS,
  eyebrow: props.eyebrow ?? adapted?.eyebrow,
  title: props.title ?? adapted?.title,
});

const buildWallStyle = (
  height: number | undefined,
  variant: TestimonialWallStyleVariant,
  reducedMotion: boolean,
): CSSProperties =>
  ({
    ...(height ? { "--tw-height": `${height}px` } : undefined),
    height: reducedMotion ? "auto" : "var(--tw-height, 580px)",
    ...wallMaskStyle(variant, reducedMotion),
  }) as CSSProperties;

function WallColumnsGrid({
  items,
  height,
  maxColumns,
  variant,
  speed,
  pauseOnHover,
  reducedMotion,
  labels,
  onSelectItem,
}: {
  items: readonly TestimonialItem[];
  height?: number;
  maxColumns: 1 | 2 | 3;
  variant: TestimonialWallStyleVariant;
  speed: number;
  pauseOnHover: boolean;
  reducedMotion: boolean;
  labels: TestimonialWallTextLabels;
  onSelectItem?: (item: TestimonialItem, index: number) => void;
}) {
  const wallRef = useRef<HTMLDivElement | null>(null);
  const wallWidth = useMeasuredWidth(wallRef);
  const [anyDragging, setAnyDragging] = useState(false);
  const colCount = resolveActiveColumnCount(wallWidth, maxColumns, items.length);
  const columnGroups = useMemo(() => splitIntoWallColumns(items, colCount), [items, colCount]);

  return (
    <div
      ref={wallRef}
      style={buildWallStyle(height, variant, reducedMotion)}
      className={wallGridClass(colCount, variant, anyDragging)}
    >
      {columnGroups.map((entries, colIndex) => (
        <TestimonialColumn
          key={colIndex}
          colIndex={colIndex}
          entries={entries}
          speed={speed}
          pauseOnHover={pauseOnHover}
          variant={variant}
          reducedMotion={reducedMotion}
          labels={labels}
          onDraggingChange={setAnyDragging}
          onSelectItem={onSelectItem}
        />
      ))}
    </div>
  );
}

export function TestimonialWall<TSource = TestimonialWallData>(
  props: TestimonialWallProps<TSource>,
) {
  const adapted = useAdaptedData<TestimonialWallData, TSource>(props);
  const opts = resolveWallOptions(props);
  const content = resolveWallContent(props, adapted);
  const reducedMotion = usePrefersReducedMotion();
  const labels = useMemo(
    () => ({ ...DEFAULT_TESTIMONIAL_LABELS, ...props.textLabels }),
    [props.textLabels],
  );

  return (
    <section
      aria-label={props.label ?? labels.regionLabel}
      data-static={reducedMotion ? "true" : undefined}
      style={props.style}
      className={cn(wallRootClass(), props.className)}
      {...pickSectionAttrs(props as TestimonialWallProps<unknown>)}
    >
      <DataState
        status={resolveDataStatus(props.status, content.items.length === 0)}
        error={props.error}
        onRetry={props.onRetry}
        loadingState={props.loadingState}
        emptyState={props.emptyState}
        errorState={props.errorState}
        labels={labels}
        skeletonRows={3}
        className="flex w-full flex-col items-center"
      >
        <WallHeader eyebrow={content.eyebrow} title={content.title} variant={opts.variant} />
        <WallColumnsGrid
          items={content.items}
          height={props.height}
          maxColumns={opts.maxColumns}
          variant={opts.variant}
          speed={opts.speed}
          pauseOnHover={opts.pauseOnHover}
          reducedMotion={reducedMotion}
          labels={labels}
          onSelectItem={props.onSelectItem}
        />
      </DataState>
    </section>
  );
}
