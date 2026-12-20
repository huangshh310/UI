"use client";

/**
 * StaggeredList：克制紧凑的列表错峰入场与弹簧布局动画容器。
 * 支持 fade-up / scale / slide-left 三种编排、可配置错峰间隔与位移距离、
 * 动态筛选增删布局过渡，以及视口滚入显现与减弱动效降级。
 */
import { cn } from "@matt-ui/utils";
import { AnimatePresence, MotionConfig, motion, useReducedMotion } from "motion/react";
import {
  Children,
  isValidElement,
  useEffect,
  useImperativeHandle,
  useRef,
  useState,
  type ReactNode,
  type Ref,
} from "react";
import type { StaggeredListProps } from "./staggered-list.types.js";
import {
  STAGGERED_ITEM_SPRING,
  STAGGERED_LAYOUT_SPRING,
  STAGGERED_VISIBLE_STATE,
  resolveStaggeredHiddenState,
} from "./staggered-list.variants.js";

const STAGGERED_LIST_DEFAULTS = {
  variant: "fade-up" as const,
  staggerMs: 45,
  distance: 12,
  maxDelayMs: 360,
  layout: true,
  revealOnScroll: false,
  animateOnMount: false,
};

const useScrollReveal = (revealOnScroll: boolean) => {
  const ref = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(
    () => !revealOnScroll || typeof IntersectionObserver === "undefined",
  );

  useEffect(() => {
    if (!revealOnScroll || !ref.current || typeof IntersectionObserver === "undefined") {
      return;
    }
    const node = ref.current;
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setVisible(true);
          observer.disconnect();
        }
      },
      { threshold: 0.15 },
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, [revealOnScroll]);

  return { ref, visible };
};

const getChildKey = (child: ReactNode, idx: number): string =>
  isValidElement(child) && child.key !== null ? String(child.key) : `item-${idx}`;

interface StaggeredRowProps {
  ref?: Ref<HTMLDivElement>;
  child: ReactNode;
  delay: number;
  layout: boolean;
  visible: boolean;
  reduced: boolean;
  hiddenState: Record<string, number>;
}

const StaggeredRow = ({
  ref,
  child,
  delay,
  layout,
  visible,
  reduced,
  hiddenState,
}: StaggeredRowProps) => (
  <motion.div
    ref={ref}
    data-slot="staggered-list-item"
    layout={layout && !reduced ? "position" : false}
    initial={hiddenState}
    animate={visible || reduced ? STAGGERED_VISIBLE_STATE : hiddenState}
    exit={reduced ? { opacity: 0 } : hiddenState}
    transition={
      reduced
        ? { duration: 0 }
        : { ...STAGGERED_ITEM_SPRING, delay, layout: STAGGERED_LAYOUT_SPRING }
    }
  >
    {child}
  </motion.div>
);

const stripStaggeredProps = (props: Omit<StaggeredListProps, "ref">) => {
  const {
    children: _children,
    variant: _variant,
    staggerMs: _staggerMs,
    distance: _distance,
    maxDelayMs: _maxDelayMs,
    layout: _layout,
    revealOnScroll: _revealOnScroll,
    animateOnMount: _animateOnMount,
    className: _className,
    ...rest
  } = props;
  return rest;
};

const resolveStaggeredOpts = (p: Omit<StaggeredListProps, "ref">) => ({
  variant: p.variant ?? STAGGERED_LIST_DEFAULTS.variant,
  staggerMs: p.staggerMs ?? STAGGERED_LIST_DEFAULTS.staggerMs,
  distance: p.distance ?? STAGGERED_LIST_DEFAULTS.distance,
  maxDelayMs: p.maxDelayMs ?? STAGGERED_LIST_DEFAULTS.maxDelayMs,
  layout: p.layout ?? STAGGERED_LIST_DEFAULTS.layout,
  revealOnScroll: p.revealOnScroll ?? STAGGERED_LIST_DEFAULTS.revealOnScroll,
  animateOnMount: p.animateOnMount ?? STAGGERED_LIST_DEFAULTS.animateOnMount,
});

export const StaggeredList = ({ ref: externalRef, ...inputProps }: StaggeredListProps) => {
  const p = resolveStaggeredOpts(inputProps);
  const reduced = Boolean(useReducedMotion());
  const { ref, visible } = useScrollReveal(p.revealOnScroll);
  useImperativeHandle(externalRef, () => ref.current as HTMLDivElement);
  const items = Children.toArray(inputProps.children);
  const hiddenState = resolveStaggeredHiddenState(p.variant, p.distance, reduced);
  const shouldAnimateInitial = (p.revealOnScroll || p.animateOnMount) && !reduced;

  return (
    <MotionConfig reducedMotion="user">
      <div
        {...stripStaggeredProps(inputProps)}
        ref={ref}
        data-slot="staggered-list"
        data-variant={p.variant}
        data-layout={p.layout ? "true" : "false"}
        className={cn("flex w-full flex-col gap-2", inputProps.className)}
      >
        <AnimatePresence mode="popLayout" initial={shouldAnimateInitial}>
          {items.map((child, idx) => (
            <StaggeredRow
              key={getChildKey(child, idx)}
              child={child}
              delay={reduced ? 0 : Math.min((idx * p.staggerMs) / 1000, p.maxDelayMs / 1000)}
              layout={p.layout}
              visible={visible}
              reduced={reduced}
              hiddenState={hiddenState}
            />
          ))}
        </AnimatePresence>
      </div>
    </MotionConfig>
  );
};
