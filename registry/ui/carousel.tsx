// 本文件由 scripts/generate-registry.mjs 从组件源码生成，请勿手工修改。
"use client";

/**
 * Carousel：触感画廊轮播容器，支持水平/垂直方向、手势滚动吸附、循环播放、自动轮播与方向键导航。
 */

import { cn } from "@/lib/utils";
import { cva } from "class-variance-authority";
import { ChevronDown, ChevronLeft, ChevronRight, ChevronUp } from "lucide-react";
import {
  Children,
  createContext,
  type ComponentProps,
  type KeyboardEvent,
  useCallback,
  useContext,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
} from "react";

export const DEFAULT_CAROUSEL_LABELS: CarouselLabels = {
  region: "画廊轮播",
  previous: "上一张",
  next: "下一张",
  goTo: (index) => `切换到第 ${index} 张`,
};

export const carouselTrackVariants = cva(
  "flex scroll-smooth [scrollbar-width:none] [&::-webkit-scrollbar]:hidden outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring",
  {
    variants: {
      orientation: {
        horizontal: "snap-x snap-mandatory flex-row overflow-x-auto overflow-y-hidden",
        vertical: "snap-y snap-mandatory flex-col overflow-x-hidden overflow-y-auto",
      },
    },
    defaultVariants: {
      orientation: "horizontal",
    },
  },
);

export const carouselNavButtonVariants = cva(
  "box-border inline-flex size-9 cursor-pointer items-center justify-center rounded-full border border-solid border-border/85 bg-card/88 text-foreground shadow-[inset_0_1px_0_var(--ui-specular),0_4px_14px_-4px_color-mix(in_oklab,var(--ui-shadow-color)_16%,transparent)] backdrop-blur-md transition-[background-color,border-color,transform,opacity] duration-(--ui-duration-fast) ease-(--ui-ease-out) outline-none hover:bg-card hover:border-foreground/25 active:scale-95 focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring disabled:pointer-events-none disabled:opacity-35 motion-reduce:transition-none",
);

export const carouselDotVariants = cva(
  "box-border h-2 cursor-pointer rounded-full border-0 p-0 transition-[width,background-color] duration-(--ui-duration-fast) ease-(--ui-ease-out) outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring focus-visible:ring-offset-1 motion-reduce:transition-none",
  {
    variants: {
      active: {
        true: "w-6 bg-signal",
        false: "w-2 bg-foreground/25 hover:bg-foreground/45",
      },
    },
    defaultVariants: {
      active: false,
    },
  },
);
export type CarouselOrientation = "horizontal" | "vertical";

/** 组件内部生成的无障碍文案；含变量的文案为函数 */
export interface CarouselLabels {
  /** 未提供 aria-label 时容器的可访问名称 */
  region: string;
  /** 上一张按钮的可访问名称 */
  previous: string;
  /** 下一张按钮的可访问名称 */
  next: string;
  /** 指示点的可访问名称，index 从 1 开始 */
  goTo: (index: number, count: number) => string;
}

export interface CarouselProps extends ComponentProps<"section"> {
  /** 轮播方向：水平或垂直 */
  orientation?: CarouselOrientation;
  /** 受控当前索引（从 0 开始） */
  index?: number;
  /** 非受控初始索引 */
  defaultIndex?: number;
  /** 索引变化回调 */
  onIndexChange?: (index: number) => void;
  /** 是否首尾循环 */
  loop?: boolean;
  /** 自动轮播间隔（毫秒）；尊重 prefers-reduced-motion 且悬停/聚焦自动暂停 */
  autoplayInterval?: number;
  /** 覆盖组件内部的无障碍文案 */
  labels?: Partial<CarouselLabels>;
}

export interface CarouselContentProps extends ComponentProps<"div"> {}

export interface CarouselItemProps extends ComponentProps<"div"> {}

export interface CarouselNavButtonProps extends ComponentProps<"button"> {}

export interface CarouselDotsProps extends ComponentProps<"div"> {}

export interface CarouselCounterProps extends ComponentProps<"span"> {}
interface CarouselContextValue {
  orientation: CarouselOrientation;
  currentIndex: number;
  count: number;
  loop: boolean;
  labels: CarouselLabels;
  canPrev: boolean;
  canNext: boolean;
  trackRef: React.RefObject<HTMLDivElement | null>;
  setCount: (count: number) => void;
  goTo: (index: number) => void;
  prev: () => void;
  next: () => void;
}

const CarouselContext = createContext<CarouselContextValue | null>(null);

const useCarouselContext = () => {
  const ctx = useContext(CarouselContext);
  if (!ctx) throw new Error("Carousel 子部件必须放在 Carousel 内部使用");
  return ctx;
};

const useCarouselScrollSync = (childCount: number, onScroll?: CarouselContentProps["onScroll"]) => {
  const { orientation, trackRef, setCount, currentIndex, goTo } = useCarouselContext();
  const suppressUntilRef = useRef(0);
  const scrollTimerRef = useRef<number | null>(null);

  useEffect(() => {
    setCount(childCount);
  }, [childCount, setCount]);

  useEffect(() => {
    const track = trackRef.current;
    const target = track?.children.item(currentIndex) as HTMLElement | null;
    if (!track || !target) return;
    suppressUntilRef.current = Date.now() + 450;
    track.scrollTo?.(
      orientation === "horizontal"
        ? { left: target.offsetLeft - track.offsetLeft, behavior: "smooth" }
        : { top: target.offsetTop - track.offsetTop, behavior: "smooth" },
    );
  }, [currentIndex, orientation, trackRef]);

  useEffect(
    () => () => {
      if (scrollTimerRef.current !== null) window.clearTimeout(scrollTimerRef.current);
    },
    [],
  );

  const handleScroll: CarouselContentProps["onScroll"] = (event) => {
    onScroll?.(event);
    if (Date.now() < suppressUntilRef.current) return;
    const track = event.currentTarget;
    if (scrollTimerRef.current !== null) window.clearTimeout(scrollTimerRef.current);
    scrollTimerRef.current = window.setTimeout(() => {
      const size = orientation === "horizontal" ? track.clientWidth : track.clientHeight;
      if (size <= 0) return;
      const offset = orientation === "horizontal" ? track.scrollLeft : track.scrollTop;
      const snapped = Math.round(offset / size);
      if (snapped !== currentIndex && snapped >= 0 && snapped < childCount) goTo(snapped);
    }, 90);
  };

  return { orientation, trackRef, handleScroll };
};

export const CarouselContent = ({
  children,
  className,
  onScroll,
  ...props
}: CarouselContentProps) => {
  const { orientation, trackRef, handleScroll } = useCarouselScrollSync(
    Children.count(children),
    onScroll,
  );

  return (
    <div
      ref={trackRef}
      data-slot="carousel-content"
      // oxlint-disable-next-line jsx-a11y/no-noninteractive-tabindex
      tabIndex={0}
      onScroll={handleScroll}
      className={cn(carouselTrackVariants({ orientation }), className)}
      {...props}
    >
      {children}
    </div>
  );
};

export const CarouselItem = ({ className, ...props }: CarouselItemProps) => (
  <div
    data-slot="carousel-item"
    aria-roledescription="slide"
    className={cn("min-w-0 shrink-0 grow-0 basis-full snap-start", className)}
    {...props}
  />
);

export const CarouselPrevious = ({
  className,
  children,
  onClick,
  ...props
}: CarouselNavButtonProps) => {
  const { orientation, canPrev, prev, labels } = useCarouselContext();
  return (
    <button
      type="button"
      data-slot="carousel-previous"
      aria-label={labels.previous}
      disabled={!canPrev || props.disabled}
      onClick={(event) => {
        onClick?.(event);
        if (!event.defaultPrevented) prev();
      }}
      className={cn(carouselNavButtonVariants(), className)}
      {...props}
    >
      {children ??
        (orientation === "horizontal" ? (
          <ChevronLeft aria-hidden="true" className="size-4" />
        ) : (
          <ChevronUp aria-hidden="true" className="size-4" />
        ))}
    </button>
  );
};

export const CarouselNext = ({
  className,
  children,
  onClick,
  ...props
}: CarouselNavButtonProps) => {
  const { orientation, canNext, next, labels } = useCarouselContext();
  return (
    <button
      type="button"
      data-slot="carousel-next"
      aria-label={labels.next}
      disabled={!canNext || props.disabled}
      onClick={(event) => {
        onClick?.(event);
        if (!event.defaultPrevented) next();
      }}
      className={cn(carouselNavButtonVariants(), className)}
      {...props}
    >
      {children ??
        (orientation === "horizontal" ? (
          <ChevronRight aria-hidden="true" className="size-4" />
        ) : (
          <ChevronDown aria-hidden="true" className="size-4" />
        ))}
    </button>
  );
};

export const CarouselDots = ({ className, ...props }: CarouselDotsProps) => {
  const { count, currentIndex, goTo, labels } = useCarouselContext();
  if (count <= 1) return null;
  return (
    <div
      data-slot="carousel-dots"
      className={cn("inline-flex items-center gap-1.5", className)}
      {...props}
    >
      {Array.from({ length: count }, (_, idx) => (
        <button
          key={idx}
          type="button"
          data-slot="carousel-dot"
          aria-label={labels.goTo(idx + 1, count)}
          aria-current={idx === currentIndex ? "true" : undefined}
          onClick={() => goTo(idx)}
          className={carouselDotVariants({ active: idx === currentIndex })}
        />
      ))}
    </div>
  );
};

export const CarouselCounter = ({ className, ...props }: CarouselCounterProps) => {
  const { count, currentIndex } = useCarouselContext();
  const cur = String(Math.min(count, currentIndex + 1)).padStart(2, "0");
  const total = String(count).padStart(2, "0");
  return (
    <span
      data-slot="carousel-counter"
      className={cn(
        "inline-flex items-center rounded-full border border-solid border-border/80 bg-card/85 px-2.5 py-0.5 font-mono text-xs font-medium text-foreground tabular-nums backdrop-blur-md",
        className,
      )}
      {...props}
    >
      {cur} / {total}
    </span>
  );
};
const useAutoplay = (
  interval: number | undefined,
  paused: boolean,
  count: number,
  onTick: () => void,
) => {
  useEffect(() => {
    if (!interval || interval < 500 || paused || count <= 1) return;
    const reduced =
      typeof window !== "undefined" &&
      window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    if (reduced) return;
    const timer = window.setInterval(onTick, interval);
    return () => window.clearInterval(timer);
  }, [interval, paused, count, onTick]);
};

const resolveCarouselKey = (
  key: string,
  orientation: CarouselOrientation,
  count: number,
  prev: () => void,
  next: () => void,
  goTo: (idx: number) => void,
): boolean => {
  if (key === (orientation === "horizontal" ? "ArrowLeft" : "ArrowUp")) {
    prev();
    return true;
  }
  if (key === (orientation === "horizontal" ? "ArrowRight" : "ArrowDown")) {
    next();
    return true;
  }
  if (key === "Home") {
    goTo(0);
    return true;
  }
  if (key === "End" && count > 0) {
    goTo(count - 1);
    return true;
  }
  return false;
};

const useCarouselState = (props: CarouselProps) => {
  const orientation = props.orientation ?? "horizontal";
  const loop = props.loop ?? false;
  const trackRef = useRef<HTMLDivElement>(null);
  const [count, setCount] = useState(0);
  const [innerIndex, setInnerIndex] = useState(props.defaultIndex ?? 0);
  const [paused, setPaused] = useState(false);

  const rawIndex = props.index !== undefined ? props.index : innerIndex;
  const currentIndex = count > 0 ? Math.max(0, Math.min(rawIndex, count - 1)) : 0;
  const { index, onIndexChange, labels: labelsProp } = props;
  const labels = useMemo(() => ({ ...DEFAULT_CAROUSEL_LABELS, ...labelsProp }), [labelsProp]);

  const goTo = useCallback(
    (nextIndex: number) => {
      if (count <= 0) return;
      const clamped = loop
        ? ((nextIndex % count) + count) % count
        : Math.max(0, Math.min(nextIndex, count - 1));
      if (index === undefined) setInnerIndex(clamped);
      onIndexChange?.(clamped);
    },
    [count, index, loop, onIndexChange],
  );

  const prev = useCallback(() => goTo(currentIndex - 1), [currentIndex, goTo]);
  const next = useCallback(() => goTo(currentIndex + 1), [currentIndex, goTo]);
  useAutoplay(props.autoplayInterval, paused, count, next);

  const contextValue = {
    orientation,
    currentIndex,
    count,
    loop,
    labels,
    canPrev: loop ? count > 1 : currentIndex > 0,
    canNext: loop ? count > 1 : currentIndex < count - 1,
    trackRef,
    setCount,
    goTo,
    prev,
    next,
  };

  return { contextValue, setPaused };
};

const resolveRegionLabel = (
  props: CarouselProps,
  defaultLabel: string,
  landmarkId: string,
): string =>
  props["aria-label"] ?? (props.labels?.region ? defaultLabel : `${defaultLabel} ${landmarkId}`);

export const Carousel = (allProps: CarouselProps) => {
  const {
    orientation = "horizontal",
    index: _i,
    defaultIndex: _d,
    onIndexChange: _c,
    loop: _l,
    autoplayInterval: _a,
    labels: _labels,
    "aria-label": _ariaLabel,
    className,
    children,
    onKeyDown,
    ...props
  } = allProps;
  const landmarkId = useId();
  const { contextValue, setPaused } = useCarouselState(allProps);
  const regionLabel = resolveRegionLabel(allProps, contextValue.labels.region, landmarkId);

  const handleKeyDown = (event: KeyboardEvent<HTMLElement>) => {
    onKeyDown?.(event);
    const { count, prev, next, goTo } = contextValue;
    if (
      !event.defaultPrevented &&
      resolveCarouselKey(event.key, orientation, count, prev, next, goTo)
    ) {
      event.preventDefault();
    }
  };

  return (
    <CarouselContext.Provider value={contextValue}>
      {/* oxlint-disable-next-line jsx-a11y/no-noninteractive-element-interactions */}
      <section
        data-slot="carousel"
        data-orientation={orientation}
        aria-roledescription="carousel"
        aria-label={regionLabel}
        // oxlint-disable-next-line jsx-a11y/no-noninteractive-tabindex
        tabIndex={0}
        onKeyDown={handleKeyDown}
        onMouseEnter={() => setPaused(true)}
        onMouseLeave={() => setPaused(false)}
        onFocus={() => setPaused(true)}
        onBlur={() => setPaused(false)}
        className={cn("relative w-full min-w-0 outline-none", className)}
        {...props}
      >
        {children}
      </section>
    </CarouselContext.Provider>
  );
};
