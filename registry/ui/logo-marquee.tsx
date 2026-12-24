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
  type KeyboardEvent as ReactKeyboardEvent,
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

export const logoMarqueeRootClass = (variant: LogoMarqueeStyleVariant) =>
  cn(
    "@container relative box-border flex w-full min-w-0 flex-col items-center text-foreground antialiased",
    "[--lm-g:calc(var(--lm-gap)*0.62)] @[520px]:[--lm-g:var(--lm-gap)]",
    variant === "classic"
      ? "[--lm-h:22px] @[520px]:[--lm-h:28px]"
      : "[--lm-h:20px] @[520px]:[--lm-h:24px]",
  );

export const logoMarqueeCaptionClass = (variant: LogoMarqueeStyleVariant) =>
  cn(
    "m-0 mb-5 text-center text-muted-foreground select-none",
    variant === "classic"
      ? "text-sm leading-5 font-normal"
      : "text-[10px] leading-4 font-medium tracking-[0.06em] uppercase",
  );

export const logoMarqueeRowsClass = (variant: LogoMarqueeStyleVariant) =>
  cn(
    "flex w-full min-w-0 flex-col",
    variant === "classic" ? "gap-4 @[520px]:gap-5" : "gap-5 @[520px]:gap-6",
  );

export const logoMarqueeViewportClass = (opts: {
  variant: LogoMarqueeStyleVariant;
  grayscale: boolean;
  dragging: boolean;
  focusableViewport: boolean;
}) =>
  cn(
    "group/row relative box-border w-full overflow-hidden py-1.5 select-none touch-pan-y",
    opts.dragging ? "cursor-grabbing" : "cursor-grab",
    opts.focusableViewport &&
      "rounded-lg outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring",
    !opts.grayscale &&
      !opts.dragging &&
      (opts.variant === "classic"
        ? "[&:has([data-lm-item]:hover)_[data-lm-item]:not(:hover)]:opacity-75"
        : "[&:has([data-lm-item]:hover)_[data-lm-item]:not(:hover)]:opacity-60"),
  );

export const logoMarqueeItemClass = (opts: {
  labels: LogoMarqueeLabelsMode;
  variant: LogoMarqueeStyleVariant;
  interactive: boolean;
}) =>
  cn(
    "group/item box-border inline-flex shrink-0 appearance-none items-center justify-center rounded-md border-0 bg-transparent p-0 no-underline outline-none transition-[color,opacity,filter] ease-(--ui-ease-standard) focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-4 focus-visible:outline-ring motion-reduce:transition-none",
    opts.variant === "classic" ? "duration-[260ms]" : "duration-[240ms]",
    opts.interactive ? "cursor-pointer" : "cursor-inherit",
    opts.interactive &&
      (opts.variant === "classic"
        ? "min-h-8 [@media(pointer:coarse)]:min-h-10"
        : "min-h-8 [@media(pointer:coarse)]:min-h-11"),
    opts.labels === "below" && "flex-col gap-1.5",
    opts.labels === "beside" &&
      (opts.variant === "classic"
        ? "flex-row gap-[calc(var(--lm-h)*0.32)]"
        : "flex-row gap-[calc(var(--lm-h)*0.36)]"),
  );

export const logoMarqueeMarkClass = (opts: { grayscale: boolean; dragging: boolean }) =>
  cn(
    "inline-flex h-[calc(var(--lm-h)*var(--lm-scale,1))] max-w-[calc(var(--lm-h)*5)] shrink-0 items-center justify-center transition-[color,opacity,filter] duration-[240ms] ease-(--ui-ease-standard) motion-reduce:transition-none [&>svg]:block [&>svg]:h-full [&>svg]:w-auto",
    !opts.grayscale && "text-[color:var(--lm-brand,var(--ui-foreground))]",
    opts.grayscale && opts.dragging && "text-muted-foreground opacity-70",
    opts.grayscale &&
      !opts.dragging &&
      "text-muted-foreground opacity-70 group-hover/item:text-[color:var(--lm-brand,var(--ui-foreground))] group-hover/item:opacity-100 group-focus-visible/item:text-[color:var(--lm-brand,var(--ui-foreground))] group-focus-visible/item:opacity-100",
  );

export const logoMarqueeImgClass = (opts: { grayscale: boolean; dragging: boolean }) =>
  cn(
    "block h-full w-auto max-w-full object-contain transition-[opacity,filter] duration-[240ms] ease-(--ui-ease-standard) motion-reduce:transition-none",
    opts.grayscale && opts.dragging && "opacity-60 grayscale",
    opts.grayscale &&
      !opts.dragging &&
      "opacity-60 grayscale group-hover/item:opacity-100 group-hover/item:grayscale-0 group-focus-visible/item:opacity-100 group-focus-visible/item:grayscale-0",
  );

export const logoMarqueeTileClass = (opts: { grayscale: boolean; dragging: boolean }) =>
  cn(
    "inline-flex size-(--lm-h) shrink-0 items-center justify-center rounded-md bg-secondary text-xs font-semibold transition-colors duration-[240ms] ease-(--ui-ease-standard) motion-reduce:transition-none",
    !opts.grayscale && "text-[color:var(--lm-brand,var(--ui-foreground))]",
    opts.grayscale && opts.dragging && "text-muted-foreground",
    opts.grayscale &&
      !opts.dragging &&
      "text-muted-foreground group-hover/item:text-[color:var(--lm-brand,var(--ui-foreground))] group-focus-visible/item:text-[color:var(--lm-brand,var(--ui-foreground))]",
  );

export const logoMarqueeWordmarkClass = (opts: {
  labels: LogoMarqueeLabelsMode;
  variant: LogoMarqueeStyleVariant;
  grayscale: boolean;
  dragging: boolean;
}) =>
  cn(
    "whitespace-nowrap transition-colors duration-[240ms] ease-(--ui-ease-standard) motion-reduce:transition-none",
    opts.labels === "below" && "text-[11px] leading-4 font-medium tracking-[0.01em]",
    opts.labels === "beside" &&
      (opts.variant === "classic"
        ? "text-[calc(var(--lm-h)*0.68)] leading-[1.15] font-semibold tracking-[-0.025em]"
        : "text-[calc(var(--lm-h)*0.66)] leading-[1.2] font-medium tracking-[-0.01em]"),
    !opts.grayscale && "text-foreground",
    opts.grayscale && opts.dragging && "text-muted-foreground",
    opts.grayscale &&
      !opts.dragging &&
      "text-muted-foreground group-hover/item:text-foreground group-focus-visible/item:text-foreground",
  );
export type LogoMarqueeStyleVariant = "clean" | "classic";
export type LogoMarqueeDirection = "left" | "right";
export type LogoMarqueeLabelsMode = "none" | "below" | "beside";

export interface MarqueeLogo {
  id?: string;
  name: string;
  svg?: ReactNode;
  src?: string;
  color?: string;
  scale?: number;
  href?: string;
}

export interface LogoMarqueeData {
  caption?: ReactNode;
  logos: readonly MarqueeLogo[];
}

export interface LogoMarqueeTextLabels extends DataStateLabels {
  regionLabel: string;
  rowLabel: (rowIndex: number) => string;
}

export interface LogoMarqueeBaseProps
  extends Omit<ComponentProps<"section">, "title">, DataStatusProps {
  variant?: LogoMarqueeStyleVariant;
  caption?: ReactNode;
  logos?: readonly MarqueeLogo[];
  speed?: number;
  direction?: LogoMarqueeDirection;
  rows?: 1 | 2;
  gap?: number;
  pauseOnHover?: boolean;
  grayscale?: boolean;
  labels?: LogoMarqueeLabelsMode;
  label?: string;
  stateLabels?: Partial<LogoMarqueeTextLabels>;
  onLogoClick?: (logo: MarqueeLogo, index: number) => void;
}

export type LogoMarqueeProps<TSource = LogoMarqueeData> = LogoMarqueeBaseProps &
  DataSourceProps<LogoMarqueeData, TSource>;
interface IndexedMarqueeLogo {
  logo: MarqueeLogo;
  originalIndex: number;
}

const DEFAULT_LOGO_MARQUEE_LABELS: LogoMarqueeTextLabels = {
  loading: "正在加载品牌标识",
  empty: "暂无品牌标识",
  error: "品牌标识加载失败",
  retry: "重试",
  regionLabel: "使用本产品的团队与品牌标识",
  rowLabel: (rowIndex) => `第 ${rowIndex + 1} 行品牌滚动条，可使用左右方向键移动`,
};

const MAX_URL_LENGTH = 2048;
const SAFE_DATA_IMAGE_PREFIXES = [
  "data:image/png;",
  "data:image/jpeg;",
  "data:image/webp;",
  "data:image/gif;",
  "data:image/avif;",
] as const;

const sanitizeExternalHref = (href?: string): string | undefined => {
  if (!href) return undefined;
  const trimmed = href.trim();
  if (trimmed.length === 0 || trimmed.length > MAX_URL_LENGTH) return undefined;
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === "http:" || parsed.protocol === "https:") {
      return parsed.toString();
    }
    return undefined;
  } catch {
    return undefined;
  }
};

const sanitizeImageSrc = (src?: string): string | undefined => {
  if (!src) return undefined;
  const trimmed = src.trim();
  if (trimmed.length === 0 || trimmed.length > MAX_URL_LENGTH) return undefined;
  if (trimmed.startsWith("/") || trimmed.startsWith("./") || trimmed.startsWith("../")) {
    return trimmed;
  }
  const lower = trimmed.toLowerCase();
  if (SAFE_DATA_IMAGE_PREFIXES.some((prefix) => lower.startsWith(prefix))) {
    return trimmed;
  }
  return sanitizeExternalHref(trimmed);
};

const splitLogosIntoRows = (logos: readonly MarqueeLogo[], rows: 1 | 2): IndexedMarqueeLogo[][] => {
  if (logos.length === 0) return [];
  const indexed: IndexedMarqueeLogo[] = logos.map((logo, originalIndex) => ({
    logo,
    originalIndex,
  }));
  if (rows === 1 || indexed.length < 2) {
    return [indexed];
  }
  const firstRow: IndexedMarqueeLogo[] = [];
  const secondRow: IndexedMarqueeLogo[] = [];
  for (const entry of indexed) {
    if (entry.originalIndex % 2 === 0) {
      firstRow.push(entry);
    } else {
      secondRow.push(entry);
    }
  }
  return [firstRow, secondRow];
};

const extractLogoInitial = (name: string): string => {
  const first = Array.from(name.trim())[0];
  return first ? first.toUpperCase() : "?";
};

const wrapLoopOffset = (offset: number, period: number): number => {
  if (period <= 0) return 0;
  return ((offset % period) + period) % period;
};

const clampNumber = (value: number, min: number, max: number): number =>
  Math.min(max, Math.max(min, value));

const rowMaskStyle = (
  variant: LogoMarqueeStyleVariant,
  reducedMotion: boolean,
): CSSProperties | undefined => {
  if (reducedMotion) return undefined;
  const gradient =
    variant === "classic"
      ? "linear-gradient(90deg, transparent, #000 min(14%, 120px), #000 calc(100% - min(14%, 120px)), transparent)"
      : "linear-gradient(90deg, transparent 0, rgba(0, 0, 0, 0.35) calc(min(20%, 168px) * 0.4), #000 min(20%, 168px), #000 calc(100% - min(20%, 168px)), rgba(0, 0, 0, 0.35) calc(100% - min(20%, 168px) * 0.4), transparent 100%)";
  return {
    maskImage: gradient,
    WebkitMaskImage: gradient,
  };
};
function useMarqueeMeasure(
  viewRef: MutableRefObject<HTMLDivElement | null>,
  trackRef: MutableRefObject<HTMLDivElement | null>,
  firstSetRef: MutableRefObject<HTMLUListElement | null>,
  stateRef: MutableRefObject<EnginePhysics>,
  applyTransform: () => void,
  reducedMotion: boolean,
): number {
  const [copies, setCopies] = useState(2);

  useEffect(() => {
    if (reducedMotion) {
      if (trackRef.current) trackRef.current.style.transform = "";
      return;
    }
    const view = viewRef.current;
    const firstSet = firstSetRef.current;
    if (!view || !firstSet) return;

    const measure = () => {
      const w = firstSet.getBoundingClientRect().width;
      stateRef.current.w = w;
      if (w <= 1) return;
      stateRef.current.x = wrapLoopOffset(stateRef.current.x, w);
      setCopies(clampNumber(Math.ceil(view.clientWidth / w) + 1, 2, MAX_COPIES));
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

function useMarqueeRafLoop(
  viewRef: MutableRefObject<HTMLDivElement | null>,
  stateRef: MutableRefObject<EnginePhysics>,
  applyTransform: () => void,
  reducedMotion: boolean,
): void {
  useEffect(() => {
    if (reducedMotion) return;
    let rafId = 0;
    let lastTs = 0;

    const tick = (now: number) => {
      rafId = 0;
      const s = stateRef.current;
      if (!s.inView || document.hidden) {
        lastTs = 0;
        return;
      }
      const dt = lastTs > 0 ? Math.min((now - lastTs) / 1000, 0.05) : 0;
      lastTs = now;
      if (dt > 0) {
        stepPhysicsFrame(s, dt);
        applyTransform();
      }
      rafId = window.requestAnimationFrame(tick);
    };

    const startLoop = () => {
      if (rafId !== 0 || !stateRef.current.inView || document.hidden) return;
      lastTs = 0;
      rafId = window.requestAnimationFrame(tick);
    };
    const stopLoop = () => {
      if (rafId !== 0) window.cancelAnimationFrame(rafId);
      rafId = 0;
      lastTs = 0;
    };
    const onVisibility = () => (document.hidden ? stopLoop() : startLoop());
    document.addEventListener("visibilitychange", onVisibility);
    const io = attachInViewObserver(viewRef.current, (visible) => {
      stateRef.current.inView = visible;
      if (visible) startLoop();
      else stopLoop();
    });
    startLoop();
    return () => {
      stopLoop();
      io?.disconnect();
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, [applyTransform, reducedMotion, stateRef, viewRef]);
}

function useMarqueeDragHandlers(
  stateRef: MutableRefObject<EnginePhysics>,
  applyTransform: () => void,
  reducedMotion: boolean,
) {
  const [dragging, setDragging] = useState(false);

  const onPointerDown = useCallback(
    (event: ReactPointerEvent<HTMLDivElement>) => {
      if (reducedMotion || event.button !== 0) return;
      beginPointerTrack(stateRef.current, event.pointerId, event.clientX);
    },
    [reducedMotion, stateRef],
  );

  const onPointerMove = useCallback(
    (event: ReactPointerEvent<HTMLDivElement>) => {
      const s = stateRef.current;
      if (!s.pointerDown || event.pointerId !== s.pointerId) return;
      if (!s.dragging && Math.abs(event.clientX - s.startX) > DRAG_THRESHOLD_PX) {
        s.dragging = true;
        s.nudgeRemaining = 0;
        setDragging(true);
        tryCapturePointer(event.currentTarget, event.pointerId);
      }
      if (!s.dragging) return;
      advanceDragMove(s, event.clientX);
      applyTransform();
    },
    [applyTransform, stateRef],
  );

  const finishDrag = useCallback(
    (event: ReactPointerEvent<HTMLDivElement>) => {
      const s = stateRef.current;
      if (!s.pointerDown || event.pointerId !== s.pointerId) return;
      s.pointerDown = false;
      if (!s.dragging) return;
      s.dragging = false;
      setDragging(false);
      releaseDragInertia(s);
      tryReleasePointer(event.currentTarget, event.pointerId);
    },
    [stateRef],
  );

  return { dragging, onPointerDown, onPointerMove, finishDrag };
}

function useMarqueeA11yHandlers(
  viewRef: MutableRefObject<HTMLDivElement | null>,
  stateRef: MutableRefObject<EnginePhysics>,
  reducedMotion: boolean,
) {
  const onFocus = useCallback(
    (event: ReactFocusEvent<HTMLDivElement>) => {
      if (!isKeyboardFocusTarget(event.target)) return;
      stateRef.current.focusPaused = true;
      if (reducedMotion || event.target === event.currentTarget) return;
      const view = viewRef.current;
      if (!view || !(event.target instanceof HTMLElement)) return;
      stateRef.current.nudgeRemaining += computeFocusNudge(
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

  const onKeyDown = useCallback(
    (event: ReactKeyboardEvent<HTMLDivElement>) => {
      if (reducedMotion || event.target !== event.currentTarget) return;
      const step =
        event.key === "ArrowLeft"
          ? -KEYBOARD_STEP_PX
          : event.key === "ArrowRight"
            ? KEYBOARD_STEP_PX
            : 0;
      if (step === 0) return;
      event.preventDefault();
      stateRef.current.nudgeRemaining += step;
    },
    [reducedMotion, stateRef],
  );

  return { onFocus, onBlur, onKeyDown };
}

function useMarqueeHoverHandlers(stateRef: MutableRefObject<EnginePhysics>) {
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
  const onClickCapture = useCallback(
    (event: ReactMouseEvent<HTMLDivElement>) => {
      if (performance.now() > stateRef.current.suppressClickUntil) return;
      event.preventDefault();
      event.stopPropagation();
    },
    [stateRef],
  );

  return { onPointerEnter, onPointerLeave, onClickCapture };
}

interface MarqueeRowEngineOptions {
  speed: number;
  dirSign: 1 | -1;
  pauseOnHover: boolean;
  reducedMotion: boolean;
}

function useMarqueeRowEngine(options: MarqueeRowEngineOptions) {
  const { speed, dirSign, pauseOnHover, reducedMotion } = options;
  const baseVelocity = Math.max(0, speed) * dirSign;

  const viewRef = useRef<HTMLDivElement | null>(null);
  const trackRef = useRef<HTMLDivElement | null>(null);
  const firstSetRef = useRef<HTMLUListElement | null>(null);
  const stateRef = useRef<EnginePhysics>(createInitialPhysics(baseVelocity, pauseOnHover));

  useEffect(() => {
    stateRef.current.baseVelocity = baseVelocity;
    stateRef.current.pauseOnHover = pauseOnHover;
  }, [baseVelocity, pauseOnHover]);

  const applyTransform = useCallback(() => {
    const track = trackRef.current;
    if (track) track.style.transform = `translate3d(${-stateRef.current.x}px, 0, 0)`;
  }, []);

  const copies = useMarqueeMeasure(
    viewRef,
    trackRef,
    firstSetRef,
    stateRef,
    applyTransform,
    reducedMotion,
  );
  useMarqueeRafLoop(viewRef, stateRef, applyTransform, reducedMotion);
  const { dragging, onPointerDown, onPointerMove, finishDrag } = useMarqueeDragHandlers(
    stateRef,
    applyTransform,
    reducedMotion,
  );
  const a11y = useMarqueeA11yHandlers(viewRef, stateRef, reducedMotion);
  const hover = useMarqueeHoverHandlers(stateRef);

  return {
    viewRef,
    trackRef,
    firstSetRef,
    copies,
    dragging,
    handlers: {
      ...a11y,
      ...hover,
      onPointerDown,
      onPointerMove,
      onPointerUp: finishDrag,
      onPointerCancel: finishDrag,
    },
  };
}
const DRAG_THRESHOLD_PX = 4;
const MAX_COAST_VELOCITY = 2400;
const STALE_POINTER_MS = 80;
const KEYBOARD_STEP_PX = 160;
const MAX_COPIES = 12;

interface EnginePhysics {
  x: number;
  v: number;
  w: number;
  nudgeRemaining: number;
  coasting: boolean;
  hoverPaused: boolean;
  focusPaused: boolean;
  inView: boolean;
  dragging: boolean;
  pointerDown: boolean;
  pointerId: number;
  startX: number;
  lastX: number;
  lastMoveTs: number;
  dragVelocity: number;
  suppressClickUntil: number;
  baseVelocity: number;
  pauseOnHover: boolean;
}

const createInitialPhysics = (baseVelocity: number, pauseOnHover: boolean): EnginePhysics => ({
  x: 0,
  v: baseVelocity,
  w: 0,
  nudgeRemaining: 0,
  coasting: false,
  hoverPaused: false,
  focusPaused: false,
  inView: true,
  dragging: false,
  pointerDown: false,
  pointerId: -1,
  startX: 0,
  lastX: 0,
  lastMoveTs: 0,
  dragVelocity: 0,
  suppressClickUntil: 0,
  baseVelocity,
  pauseOnHover,
});

const resolveDampingTau = (paused: boolean, coasting: boolean): number => {
  if (paused) return 0.32;
  return coasting ? 0.55 : 0.7;
};

const consumeNudgeDelta = (s: EnginePhysics, dt: number): number => {
  if (Math.abs(s.nudgeRemaining) <= 0.25) {
    s.nudgeRemaining = 0;
    return 0;
  }
  const step = s.nudgeRemaining * (1 - Math.exp(-dt / 0.14));
  s.nudgeRemaining -= step;
  return step;
};

const stepPhysicsFrame = (s: EnginePhysics, dt: number): void => {
  if (s.w <= 0 || s.dragging) return;
  const paused = s.pauseOnHover && (s.hoverPaused || s.focusPaused);
  const target = paused ? 0 : s.baseVelocity;
  const tau = resolveDampingTau(paused, s.coasting);
  s.v += (target - s.v) * (1 - Math.exp(-dt / tau));
  if (s.coasting && Math.abs(s.v - target) < 4) s.coasting = false;
  const delta = s.v * dt + consumeNudgeDelta(s, dt);
  s.x = wrapLoopOffset(s.x + delta, s.w);
};

const beginPointerTrack = (s: EnginePhysics, pointerId: number, clientX: number): void => {
  s.pointerDown = true;
  s.pointerId = pointerId;
  s.startX = clientX;
  s.lastX = clientX;
  s.lastMoveTs = performance.now();
  s.dragVelocity = 0;
};

const advanceDragMove = (s: EnginePhysics, clientX: number): void => {
  const now = performance.now();
  const dx = clientX - s.lastX;
  const dt = Math.max((now - s.lastMoveTs) / 1000, 0.004);
  s.lastX = clientX;
  s.lastMoveTs = now;
  s.x = wrapLoopOffset(s.x - dx, s.w);
  const instantV = clampNumber(-dx / dt, -MAX_COAST_VELOCITY, MAX_COAST_VELOCITY);
  s.dragVelocity = s.dragVelocity * 0.65 + instantV * 0.35;
};

const releaseDragInertia = (s: EnginePhysics): void => {
  const now = performance.now();
  const stale = now - s.lastMoveTs > STALE_POINTER_MS;
  s.v = stale ? 0 : clampNumber(s.dragVelocity, -MAX_COAST_VELOCITY, MAX_COAST_VELOCITY);
  s.coasting = !stale && Math.abs(s.v) > 8;
  s.suppressClickUntil = now + 120;
};

const computeFocusNudge = (viewRect: DOMRect, targetRect: DOMRect): number => {
  const pad = Math.min(viewRect.width * 0.2, 120);
  if (targetRect.left < viewRect.left + pad) return targetRect.left - (viewRect.left + pad);
  if (targetRect.right > viewRect.right - pad) return targetRect.right - (viewRect.right - pad);
  return 0;
};

const tryCapturePointer = (el: HTMLDivElement, pointerId: number): void => {
  try {
    el.setPointerCapture(pointerId);
  } catch {
    // 忽略合成指针事件的捕获异常
  }
};

const tryReleasePointer = (el: HTMLDivElement, pointerId: number): void => {
  try {
    if (el.hasPointerCapture(pointerId)) el.releasePointerCapture(pointerId);
  } catch {
    // 忽略已释放的指针捕获异常
  }
};

const isKeyboardFocusTarget = (target: EventTarget): boolean => {
  if (!(target instanceof HTMLElement)) return false;
  try {
    return target.matches(":focus-visible");
  } catch {
    return false;
  }
};

const attachInViewObserver = (
  view: HTMLDivElement | null,
  onToggle: (visible: boolean) => void,
): IntersectionObserver | undefined => {
  if (!view || typeof IntersectionObserver === "undefined") return undefined;
  const io = new IntersectionObserver((entries) => {
    onToggle(entries.some((entry) => entry.isIntersecting));
  });
  io.observe(view);
  return io;
};
interface MarqueeLogoItemProps {
  logo: MarqueeLogo;
  originalIndex: number;
  variant: LogoMarqueeStyleVariant;
  labels: LogoMarqueeLabelsMode;
  grayscale: boolean;
  dragging: boolean;
  decorativeCopy: boolean;
  onLogoClick?: (logo: MarqueeLogo, index: number) => void;
}

const buildItemStyle = (logo: MarqueeLogo): CSSProperties => {
  const style: Record<string, string | number> = {};
  if (logo.color) style["--lm-brand"] = logo.color;
  if (typeof logo.scale === "number" && Number.isFinite(logo.scale) && logo.scale > 0) {
    style["--lm-scale"] = logo.scale;
  }
  return style as CSSProperties;
};

interface LogoVisualProps {
  logo: MarqueeLogo;
  labels: LogoMarqueeLabelsMode;
  grayscale: boolean;
  dragging: boolean;
  imgFailed: boolean;
  onImgError: () => void;
}

function LogoVisual({ logo, labels, grayscale, dragging, imgFailed, onImgError }: LogoVisualProps) {
  if (logo.svg) {
    return (
      <span aria-hidden="true" className={logoMarqueeMarkClass({ grayscale, dragging })}>
        {logo.svg}
      </span>
    );
  }
  const safeSrc = !imgFailed ? sanitizeImageSrc(logo.src) : undefined;
  if (safeSrc) {
    return (
      <span className={logoMarqueeMarkClass({ grayscale, dragging })}>
        <img
          src={safeSrc}
          alt={labels === "none" ? logo.name : ""}
          loading="lazy"
          decoding="async"
          draggable={false}
          onError={onImgError}
          className={logoMarqueeImgClass({ grayscale, dragging })}
        />
      </span>
    );
  }
  return (
    <span aria-hidden="true" className={logoMarqueeTileClass({ grayscale, dragging })}>
      {extractLogoInitial(logo.name)}
    </span>
  );
}

interface LogoItemContentProps {
  logo: MarqueeLogo;
  labels: LogoMarqueeLabelsMode;
  variant: LogoMarqueeStyleVariant;
  grayscale: boolean;
  dragging: boolean;
}

function LogoItemContent({ logo, labels, variant, grayscale, dragging }: LogoItemContentProps) {
  const [imgFailed, setImgFailed] = useState(false);
  return (
    <>
      <LogoVisual
        logo={logo}
        labels={labels}
        grayscale={grayscale}
        dragging={dragging}
        imgFailed={imgFailed}
        onImgError={() => setImgFailed(true)}
      />
      {labels !== "none" ? (
        <span className={logoMarqueeWordmarkClass({ labels, variant, grayscale, dragging })}>
          {logo.name}
        </span>
      ) : null}
    </>
  );
}

function MarqueeLogoItem(props: MarqueeLogoItemProps) {
  const { logo, originalIndex, variant, labels, grayscale, dragging, decorativeCopy, onLogoClick } =
    props;
  const safeHref = decorativeCopy ? undefined : sanitizeExternalHref(logo.href);
  const clickable = !decorativeCopy && Boolean(onLogoClick);
  const ariaLabel = labels !== "none" || decorativeCopy ? undefined : logo.name;
  const common = {
    "data-lm-item": "",
    "aria-label": ariaLabel,
    style: buildItemStyle(logo),
    className: logoMarqueeItemClass({
      labels,
      variant,
      interactive: Boolean(safeHref || clickable),
    }),
  };
  const inner = (
    <LogoItemContent
      logo={logo}
      labels={labels}
      variant={variant}
      grayscale={grayscale}
      dragging={dragging}
    />
  );

  if (safeHref) {
    return (
      <a
        {...common}
        href={safeHref}
        target="_blank"
        rel="noopener noreferrer"
        onClick={() => onLogoClick?.(logo, originalIndex)}
      >
        {inner}
      </a>
    );
  }
  if (clickable && onLogoClick) {
    return (
      <button type="button" {...common} onClick={() => onLogoClick(logo, originalIndex)}>
        {inner}
      </button>
    );
  }
  return <span {...common}>{inner}</span>;
}
interface MarqueeRowProps {
  rowIndex: number;
  items: readonly IndexedMarqueeLogo[];
  speed: number;
  dirSign: 1 | -1;
  pauseOnHover: boolean;
  grayscale: boolean;
  labels: LogoMarqueeLabelsMode;
  variant: LogoMarqueeStyleVariant;
  reducedMotion: boolean;
  rowAriaLabel: string;
  onLogoClick?: (logo: MarqueeLogo, index: number) => void;
}

const hasInteractiveItem = (
  items: readonly IndexedMarqueeLogo[],
  onLogoClick?: (logo: MarqueeLogo, index: number) => void,
): boolean =>
  Boolean(onLogoClick) || items.some((entry) => Boolean(sanitizeExternalHref(entry.logo.href)));

interface MarqueeRowSetProps {
  copyIndex: number;
  items: readonly IndexedMarqueeLogo[];
  variant: LogoMarqueeStyleVariant;
  labels: LogoMarqueeLabelsMode;
  grayscale: boolean;
  dragging: boolean;
  setRef?: RefObject<HTMLUListElement | null>;
  onLogoClick?: (logo: MarqueeLogo, index: number) => void;
}

function MarqueeRowSet({
  copyIndex,
  items,
  variant,
  labels,
  grayscale,
  dragging,
  setRef,
  onLogoClick,
}: MarqueeRowSetProps) {
  const isDuplicate = copyIndex > 0;
  return (
    <ul
      ref={setRef}
      data-lm-set={copyIndex}
      aria-hidden={isDuplicate ? true : undefined}
      inert={isDuplicate ? true : undefined}
      className="m-0 flex shrink-0 list-none items-center p-0"
    >
      {items.map((entry) => (
        <li
          key={`${copyIndex}-${entry.logo.id ?? `${entry.originalIndex}-${entry.logo.name}`}`}
          className="mr-(--lm-g) flex shrink-0 items-center"
        >
          <MarqueeLogoItem
            logo={entry.logo}
            originalIndex={entry.originalIndex}
            variant={variant}
            labels={labels}
            grayscale={grayscale}
            dragging={dragging}
            decorativeCopy={isDuplicate}
            onLogoClick={onLogoClick}
          />
        </li>
      ))}
    </ul>
  );
}

function StaticMarqueeRow(props: MarqueeRowProps) {
  const { rowIndex, items, variant, labels, grayscale, onLogoClick } = props;
  return (
    <div data-lm-row={rowIndex} className="w-full py-1.5">
      <ul
        data-lm-set="0"
        className="m-0 flex list-none flex-wrap items-center justify-center gap-x-(--lm-g) gap-y-5 p-0"
      >
        {items.map((entry) => (
          <li key={entry.logo.id ?? `${entry.originalIndex}-${entry.logo.name}`}>
            <MarqueeLogoItem
              logo={entry.logo}
              originalIndex={entry.originalIndex}
              variant={variant}
              labels={labels}
              grayscale={grayscale}
              dragging={false}
              decorativeCopy={false}
              onLogoClick={onLogoClick}
            />
          </li>
        ))}
      </ul>
    </div>
  );
}

function MarqueeRow(props: MarqueeRowProps) {
  const { viewRef, trackRef, firstSetRef, copies, dragging, handlers } = useMarqueeRowEngine({
    speed: props.speed,
    dirSign: props.dirSign,
    pauseOnHover: props.pauseOnHover,
    reducedMotion: props.reducedMotion,
  });

  if (props.reducedMotion) return <StaticMarqueeRow {...props} />;

  const focusableViewport = !hasInteractiveItem(props.items, props.onLogoClick);
  const copyIndices = Array.from({ length: copies }, (_, index) => index);

  return (
    <div
      ref={viewRef}
      data-lm-row={props.rowIndex}
      data-dragging={dragging ? "true" : undefined}
      role={focusableViewport ? "group" : undefined}
      aria-label={focusableViewport ? props.rowAriaLabel : undefined}
      tabIndex={focusableViewport ? 0 : undefined}
      style={rowMaskStyle(props.variant, false)}
      className={logoMarqueeViewportClass({
        variant: props.variant,
        grayscale: props.grayscale,
        dragging,
        focusableViewport,
      })}
      {...handlers}
    >
      <div
        ref={trackRef}
        data-lm-track=""
        className="flex w-max items-center will-change-transform"
      >
        {copyIndices.map((copyIndex) => (
          <MarqueeRowSet
            key={copyIndex}
            copyIndex={copyIndex}
            items={props.items}
            variant={props.variant}
            labels={props.labels}
            grayscale={props.grayscale}
            dragging={dragging}
            setRef={copyIndex === 0 ? firstSetRef : undefined}
            onLogoClick={props.onLogoClick}
          />
        ))}
      </div>
    </div>
  );
}
const EMPTY_LOGOS: readonly MarqueeLogo[] = [];

const subscribeReducedMotion = (onChange: () => void): (() => void) => {
  if (typeof window === "undefined" || typeof window.matchMedia !== "function") {
    return () => undefined;
  }
  const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
  mq.addEventListener("change", onChange);
  return () => mq.removeEventListener("change", onChange);
};

const readReducedMotion = (): boolean => {
  if (typeof window === "undefined" || typeof window.matchMedia !== "function") return false;
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
};

const usePrefersReducedMotion = (): boolean =>
  useSyncExternalStore(subscribeReducedMotion, readReducedMotion, () => false);

const resolveRowDirection = (direction: "left" | "right", rowIndex: number): 1 | -1 => {
  const first: 1 | -1 = direction === "right" ? -1 : 1;
  return rowIndex % 2 === 0 ? first : first === 1 ? -1 : 1;
};

const resolveSafeGap = (gap?: number): number =>
  typeof gap === "number" && Number.isFinite(gap) && gap >= 0 ? gap : 56;

const resolveMarqueeConfig = (props: LogoMarqueeBaseProps) => ({
  variant: props.variant ?? "clean",
  speed: props.speed ?? 40,
  direction: props.direction ?? "left",
  rows: props.rows ?? 1,
  gap: resolveSafeGap(props.gap),
  pauseOnHover: props.pauseOnHover ?? true,
  grayscale: props.grayscale ?? true,
  labels: props.labels ?? "none",
});

const pickSectionAttrs = (
  props: LogoMarqueeProps<unknown>,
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
    caption: _c,
    logos: _lg,
    speed: _sp,
    direction: _dr,
    rows: _rw,
    gap: _gp,
    pauseOnHover: _ph,
    grayscale: _gs,
    labels: _lb,
    label: _la,
    stateLabels: _sl,
    onLogoClick: _oc,
    className: _cn,
    style: _sy,
    ...rest
  } = props;
  return rest;
};

export function LogoMarquee<TSource = LogoMarqueeData>(props: LogoMarqueeProps<TSource>) {
  const cfg = resolveMarqueeConfig(props);
  const adapted = useAdaptedData<LogoMarqueeData, TSource>(props);
  const logos = props.logos ?? adapted?.logos ?? EMPTY_LOGOS;
  const caption = props.caption ?? adapted?.caption;
  const reducedMotion = usePrefersReducedMotion();
  const mergedLabels = useMemo(
    () => ({ ...DEFAULT_LOGO_MARQUEE_LABELS, ...props.stateLabels }),
    [props.stateLabels],
  );
  const rowGroups = useMemo(() => splitLogosIntoRows(logos, cfg.rows), [logos, cfg.rows]);
  return (
    <section
      aria-label={props.label ?? mergedLabels.regionLabel}
      style={{ "--lm-gap": `${cfg.gap}px`, ...props.style } as CSSProperties}
      className={cn(logoMarqueeRootClass(cfg.variant), props.className)}
      {...pickSectionAttrs(props as LogoMarqueeProps<unknown>)}
    >
      <DataState
        status={resolveDataStatus(props.status, logos.length === 0)}
        error={props.error}
        onRetry={props.onRetry}
        loadingState={props.loadingState}
        emptyState={props.emptyState}
        errorState={props.errorState}
        labels={mergedLabels}
        skeletonRows={cfg.rows}
        className="w-full"
      >
        {caption ? <p className={logoMarqueeCaptionClass(cfg.variant)}>{caption}</p> : null}
        <div className={logoMarqueeRowsClass(cfg.variant)}>
          {rowGroups.map((items, rowIndex) => (
            <MarqueeRow
              key={rowIndex}
              rowIndex={rowIndex}
              items={items}
              dirSign={resolveRowDirection(cfg.direction, rowIndex)}
              reducedMotion={reducedMotion}
              rowAriaLabel={mergedLabels.rowLabel(rowIndex)}
              onLogoClick={props.onLogoClick}
              {...cfg}
            />
          ))}
        </div>
      </DataState>
    </section>
  );
}
