"use client";

/**
 * Carousel：触感画廊轮播容器，支持水平/垂直方向、手势滚动吸附、循环播放、自动轮播与方向键导航。
 */
import { cn } from "@matt-ui/utils";
import {
  useCallback,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
  type KeyboardEvent,
} from "react";
import { CarouselContext } from "./carousel-parts.js";
import type { CarouselOrientation, CarouselProps } from "./carousel.types.js";
import { DEFAULT_CAROUSEL_LABELS } from "./carousel.variants.js";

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
