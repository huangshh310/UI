// 本文件由 scripts/generate-registry.mjs 从组件源码生成，请勿手工修改。
"use client";

/**
 * LiquidRippleButton：按下时从指针位置扩散出一道波纹的按钮。
 *
 * 波纹用 Web Animations API 驱动，不需要额外的 CSS 关键帧。
 * 波纹是纯装饰，对辅助技术隐藏；用户要求减少动态效果时不生成波纹。
 */

import { cn } from "@/lib/utils";
import { cva, type VariantProps } from "class-variance-authority";
import {
  type ComponentProps,
  type PointerEvent,
  useCallback,
  useEffect,
  useRef,
  useState,
} from "react";

const BASE_CLASSES = [
  "relative isolate m-0 box-border inline-flex shrink-0 cursor-pointer items-center justify-center gap-2 overflow-hidden",
  "appearance-none border border-solid border-transparent",
  "font-sans font-medium tracking-[-0.01em] whitespace-nowrap select-none",
  "transition-[background-color,border-color,color,transform,box-shadow] duration-(--ui-duration-fast) ease-out active:scale-[0.985] motion-reduce:active:scale-100",
  "outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring focus-visible:outline-solid",
  "disabled:pointer-events-none disabled:cursor-not-allowed disabled:opacity-45",
  "[&_svg]:pointer-events-none [&_svg]:size-4 [&_svg]:shrink-0",
].join(" ");

export const liquidRippleButtonVariants = cva(BASE_CLASSES, {
  variants: {
    variant: {
      primary:
        "bg-primary text-primary-foreground shadow-[inset_0_1px_0_rgba(255,255,255,0.14),0_1px_2px_rgba(0,0,0,0.08)] hover:bg-primary/92 dark:shadow-[inset_0_1px_0_rgba(255,255,255,0.28),0_1px_2px_rgba(0,0,0,0.3)]",
      signal:
        "bg-signal text-signal-foreground shadow-[inset_0_1px_0_rgba(255,255,255,0.22),0_1px_2px_color-mix(in_oklab,var(--color-signal)_30%,transparent)] hover:bg-signal/92",
      secondary:
        "border-border/60 bg-secondary text-secondary-foreground shadow-xs hover:border-border hover:bg-accent",
      outline:
        "border-border bg-card text-foreground shadow-xs hover:border-foreground/22 hover:bg-accent/70 dark:bg-card/85 dark:hover:bg-accent",
      destructive:
        "bg-destructive text-destructive-foreground shadow-[inset_0_1px_0_rgba(255,255,255,0.18),0_1px_2px_rgba(0,0,0,0.08)] hover:bg-destructive/92",
    },
    size: {
      sm: "h-8 px-3.5 text-xs",
      md: "h-10 px-5 text-sm",
      lg: "h-11 px-6 text-[15px]",
    },
    radius: {
      pill: "rounded-full",
      default: "rounded-lg",
    },
  },
  compoundVariants: [{ size: "lg", radius: "default", class: "rounded-xl" }],
  defaultVariants: {
    variant: "primary",
    size: "md",
    radius: "pill",
  },
});

/** 各变体对应的默认波纹色，确保浅底与深底都清晰可辨 */
export const RIPPLE_TONE_CLASSES = {
  primary: "bg-primary-foreground",
  signal: "bg-signal-foreground",
  secondary: "bg-foreground/25",
  outline: "bg-foreground/20",
  destructive: "bg-destructive-foreground",
} as const;
type LiquidRippleVariantProps = VariantProps<typeof liquidRippleButtonVariants>;

/** 视觉变体 */
export type LiquidRippleButtonVariant = NonNullable<LiquidRippleVariantProps["variant"]>;

/** 尺寸 */
export type LiquidRippleButtonSize = NonNullable<LiquidRippleVariantProps["size"]>;

/** 圆角风格 */
export type LiquidRippleButtonRadius = NonNullable<LiquidRippleVariantProps["radius"]>;

export interface LiquidRippleButtonProps extends ComponentProps<"button"> {
  /** 视觉变体，默认 primary */
  variant?: LiquidRippleButtonVariant;
  /** 尺寸，默认 md */
  size?: LiquidRippleButtonSize;
  /** 圆角风格，默认 pill */
  radius?: LiquidRippleButtonRadius;
  /** 自定义波纹颜色（CSS 颜色值），未提供时随变体自动匹配 */
  rippleColor?: string;
}

/** 一道正在扩散的波纹：起点坐标与直径，单位为像素，相对于按钮左上角 */
export interface Ripple {
  id: number;
  x: number;
  y: number;
  size: number;
}
/** 波纹从起点扩散到覆盖整个按钮所需的时间 */
const RIPPLE_DURATION_MS = 650;

const prefersReducedMotion = () =>
  typeof matchMedia === "function" && matchMedia("(prefers-reduced-motion: reduce)").matches;

const detachRipple = (
  id: number,
  animations: Map<number, Animation>,
  timers: Map<number, ReturnType<typeof setTimeout>>,
) => {
  animations.get(id)?.cancel();
  animations.delete(id);
  const timer = timers.get(id);
  if (timer) {
    clearTimeout(timer);
    timers.delete(id);
  }
};

const attachRipple = (
  id: number,
  element: HTMLSpanElement,
  animations: Map<number, Animation>,
  timers: Map<number, ReturnType<typeof setTimeout>>,
  onDone: (rippleId: number) => void,
) => {
  if (animations.has(id) || timers.has(id)) return;
  if (typeof element.animate !== "function") {
    const timer = setTimeout(() => {
      timers.delete(id);
      onDone(id);
    }, RIPPLE_DURATION_MS);
    timers.set(id, timer);
    return;
  }
  const animation = element.animate(
    [
      { transform: "translate(-50%, -50%) scale(0)", opacity: 0.45 },
      { transform: "translate(-50%, -50%) scale(1)", opacity: 0 },
    ],
    { duration: RIPPLE_DURATION_MS, easing: "cubic-bezier(0.16, 1, 0.3, 1)" },
  );
  animations.set(id, animation);
  animation.onfinish = () => {
    animations.delete(id);
    onDone(id);
  };
};

const useRipples = () => {
  const [ripples, setRipples] = useState<Ripple[]>([]);
  const nextId = useRef(0);
  const animationsRef = useRef<Map<number, Animation>>(new Map());
  const timersRef = useRef<Map<number, ReturnType<typeof setTimeout>>>(new Map());

  useEffect(() => {
    const animations = animationsRef.current;
    const timers = timersRef.current;
    return () => {
      for (const anim of animations.values()) anim.cancel();
      animations.clear();
      for (const timer of timers.values()) clearTimeout(timer);
      timers.clear();
    };
  }, []);

  /** 在指针位置生成一道波纹；直径取按钮对角线的两倍，保证从任何位置出发都能盖满 */
  const spawn = useCallback((event: PointerEvent<HTMLButtonElement>) => {
    if (prefersReducedMotion()) return;
    const rect = event.currentTarget.getBoundingClientRect();
    const ripple = {
      id: nextId.current++,
      x: event.clientX - rect.left,
      y: event.clientY - rect.top,
      size: Math.hypot(rect.width, rect.height) * 2,
    };
    setRipples((current) => [...current, ripple]);
  }, []);

  const remove = useCallback((id: number) => {
    setRipples((current) => current.filter((ripple) => ripple.id !== id));
  }, []);

  /** 波纹元素首次挂载时启动动画（去重避免重渲染重放），结束后把它从列表中移除 */
  const animate = useCallback(
    (id: number) => (element: HTMLSpanElement | null) => {
      if (!element) {
        detachRipple(id, animationsRef.current, timersRef.current);
        return;
      }
      attachRipple(id, element, animationsRef.current, timersRef.current, remove);
    },
    [remove],
  );

  return { ripples, spawn, animate };
};
export const LiquidRippleButton = ({
  variant = "primary",
  size = "md",
  radius = "pill",
  rippleColor,
  className,
  children,
  type = "button",
  onPointerDown,
  ...props
}: LiquidRippleButtonProps) => {
  const { ripples, spawn, animate } = useRipples();

  const handlePointerDown = (event: PointerEvent<HTMLButtonElement>) => {
    spawn(event);
    onPointerDown?.(event);
  };

  return (
    <button
      type={type}
      data-slot="liquid-ripple-button"
      data-variant={variant}
      data-size={size}
      data-radius={radius}
      className={cn(liquidRippleButtonVariants({ variant, size, radius }), className)}
      onPointerDown={handlePointerDown}
      {...props}
    >
      {ripples.map(({ id, x, y, size: diameter }) => (
        <span
          key={id}
          ref={animate(id)}
          aria-hidden="true"
          data-slot="ripple"
          className={cn(
            "pointer-events-none absolute -z-10 rounded-full opacity-0",
            !rippleColor && RIPPLE_TONE_CLASSES[variant],
          )}
          style={{
            left: x,
            top: y,
            width: diameter,
            height: diameter,
            backgroundColor: rippleColor,
          }}
        />
      ))}
      {children}
    </button>
  );
};
