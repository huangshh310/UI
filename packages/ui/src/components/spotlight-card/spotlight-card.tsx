"use client";

/**
 * SpotlightCard：零动画库依赖的纯 CSS 指针径向高光与 1px 镜面微光边框卡片。
 * 通过局部 CSS 变量 --spot-x / --spot-y 驱动高光跟随，并保持 children 直接挂载于根节点。
 */
import { cn } from "@matt-ui/utils";
import { useEffect, useRef, type CSSProperties, type PointerEvent } from "react";
import type {
  SpotlightCardProps,
  SpotlightCardVariant,
  SpotlightTone,
} from "./spotlight-card.types.js";
import {
  SPOTLIGHT_BORDER_MASK_STYLE,
  resolveSpotlightColors,
  spotlightCardVariants,
} from "./spotlight-card.variants.js";

const prefersReducedMotion = () =>
  typeof matchMedia === "function" && matchMedia("(prefers-reduced-motion: reduce)").matches;

const SpotlightOverlays = ({
  tone,
  variant,
  glowBorder,
  spotlightSize,
}: {
  tone: SpotlightTone;
  variant: SpotlightCardVariant;
  glowBorder: boolean;
  spotlightSize: number;
}) => {
  const colors = resolveSpotlightColors(tone, variant);
  const borderSize = Math.max(140, Math.round(spotlightSize * 0.72));

  return (
    <>
      <div
        data-slot="spotlight-glow"
        aria-hidden="true"
        style={{
          background: `radial-gradient(${spotlightSize}px circle at var(--spot-x) var(--spot-y), ${colors.surface}, transparent 72%)`,
        }}
        className="pointer-events-none absolute inset-0 -z-10 opacity-0 transition-opacity duration-(--ui-duration-normal) group-hover:opacity-100 motion-reduce:hidden"
      />
      {glowBorder && (
        <div
          data-slot="spotlight-border"
          aria-hidden="true"
          style={{
            ...SPOTLIGHT_BORDER_MASK_STYLE,
            background: `radial-gradient(${borderSize}px circle at var(--spot-x) var(--spot-y), ${colors.border}, transparent 70%)`,
          }}
          className="pointer-events-none absolute inset-0 -z-10 rounded-[inherit] p-px opacity-0 transition-opacity duration-(--ui-duration-normal) group-hover:opacity-100 motion-reduce:hidden"
        />
      )}
    </>
  );
};

const applySpotCoords = (target: HTMLDivElement, clientX: number, clientY: number) => {
  const rect = target.getBoundingClientRect();
  target.style.setProperty("--spot-x", `${Math.round(clientX - rect.left)}px`);
  target.style.setProperty("--spot-y", `${Math.round(clientY - rect.top)}px`);
};

const useSpotlightPointer = (onPointerMove?: SpotlightCardProps["onPointerMove"]) => {
  const rafRef = useRef<number | null>(null);
  const pendingRef = useRef<{ target: HTMLDivElement; clientX: number; clientY: number } | null>(
    null,
  );
  useEffect(
    () => () => {
      if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
      pendingRef.current = null;
    },
    [],
  );

  return (event: PointerEvent<HTMLDivElement>) => {
    if (event.pointerType !== "touch" && !prefersReducedMotion()) {
      const next = { target: event.currentTarget, clientX: event.clientX, clientY: event.clientY };
      if (rafRef.current === null) {
        applySpotCoords(next.target, next.clientX, next.clientY);
        rafRef.current = requestAnimationFrame(() => {
          rafRef.current = null;
          const queued = pendingRef.current;
          pendingRef.current = null;
          if (queued) applySpotCoords(queued.target, queued.clientX, queued.clientY);
        });
      } else {
        pendingRef.current = next;
      }
    }
    onPointerMove?.(event);
  };
};

export const SpotlightCard = ({
  variant = "default",
  tone = "neutral",
  padding = "md",
  glowBorder = true,
  spotlightSize = 260,
  children,
  className,
  onPointerMove,
  style,
  ...props
}: SpotlightCardProps) => {
  const handlePointerMove = useSpotlightPointer(onPointerMove);

  return (
    <div
      data-slot="spotlight-card"
      data-variant={variant}
      data-tone={tone}
      data-padding={padding}
      onPointerMove={handlePointerMove}
      style={{ "--spot-x": "50%", "--spot-y": "0%", ...style } as CSSProperties}
      className={cn(spotlightCardVariants({ variant, padding, glowBorder }), className)}
      {...props}
    >
      <SpotlightOverlays
        tone={tone}
        variant={variant}
        glowBorder={glowBorder}
        spotlightSize={spotlightSize}
      />
      {children}
    </div>
  );
};
