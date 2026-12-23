"use client";

import { useEffect, useLayoutEffect, useRef, useState, type ReactNode } from "react";
import type { PreviewViewport } from "@/detail/viewport-preview";

const LOGICAL_WIDTH = 1280;
const BASE_HEIGHT = 720;
const useIsomorphicLayoutEffect = typeof window !== "undefined" ? useLayoutEffect : useEffect;

const useScaledDimensions = (shouldScale: boolean) => {
  const hostRef = useRef<HTMLDivElement>(null);
  const innerRef = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(1);
  const [contentHeight, setContentHeight] = useState(BASE_HEIGHT);

  useIsomorphicLayoutEffect(() => {
    if (!shouldScale || !hostRef.current || !innerRef.current) return;
    const host = hostRef.current;
    const inner = innerRef.current;
    const update = () => {
      const w = host.clientWidth;
      if (w <= 0) return;
      setScale(w < LOGICAL_WIDTH ? w / LOGICAL_WIDTH : 1);
      if (inner.offsetHeight > 0) setContentHeight(inner.offsetHeight);
    };
    update();
    const ro = new ResizeObserver(update);
    ro.observe(host);
    ro.observe(inner);
    return () => ro.disconnect();
  }, [shouldScale]);

  return { hostRef, innerRef, scale, contentHeight };
};

export const ScaledScreenFrame = ({
  viewport,
  children,
}: {
  viewport: PreviewViewport;
  children: ReactNode;
}) => {
  const shouldScale = viewport === "full";
  const { hostRef, innerRef, scale, contentHeight } = useScaledDimensions(shouldScale);

  if (!shouldScale) {
    const maxW = viewport === "tablet" ? "max-w-[768px]" : "max-w-[390px]";
    return (
      <div
        className={`mx-auto w-full overflow-hidden rounded-[10px] border border-solid border-border/75 shadow-2xs ${maxW}`}
      >
        {children}
      </div>
    );
  }

  return (
    <div
      ref={hostRef}
      className="relative w-full min-w-0 overflow-hidden rounded-[10px] border border-solid border-border/75 shadow-2xs"
      style={{ height: scale < 1 ? Math.round(contentHeight * scale) : undefined }}
    >
      <div
        ref={innerRef}
        style={
          scale < 1
            ? { width: LOGICAL_WIDTH, transform: `scale(${scale})`, transformOrigin: "top left" }
            : { width: "100%" }
        }
      >
        {children}
      </div>
    </div>
  );
};
