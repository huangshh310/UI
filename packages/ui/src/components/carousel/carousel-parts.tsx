"use client";

/**
 * Carousel 子部件：视口轨道、单项、前后翻页浮钮、胶囊指示点与等宽计数器。
 */
import { cn } from "@matt-ui/utils";
import { ChevronDown, ChevronLeft, ChevronRight, ChevronUp } from "lucide-react";
import { Children, createContext, useContext, useEffect, useRef } from "react";
import type {
  CarouselContentProps,
  CarouselCounterProps,
  CarouselDotsProps,
  CarouselItemProps,
  CarouselLabels,
  CarouselNavButtonProps,
  CarouselOrientation,
} from "./carousel.types.js";
import {
  carouselDotVariants,
  carouselNavButtonVariants,
  carouselTrackVariants,
} from "./carousel.variants.js";

export interface CarouselContextValue {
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

export const CarouselContext = createContext<CarouselContextValue | null>(null);

export const useCarouselContext = () => {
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
