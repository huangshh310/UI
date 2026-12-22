"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import type { PreviewViewport } from "@/detail/viewport-preview";

const LOGICAL_WIDTH = 1280;
const BASE_HEIGHT = 720;

const useScaledDimensions = (shouldScale: boolean) => {
  const hostRef = useRef<HTMLDivElement>(null);
  const innerRef = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(1);
  const [contentHeight, setContentHeight] = useState(BASE_HEIGHT);

  useEffect(() => {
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
    return <div className={`mx-auto w-full ${maxW}`}>{children}</div>;
  }

  return (
    <div
      ref={hostRef}
      className="relative w-full min-w-0 overflow-hidden"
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
