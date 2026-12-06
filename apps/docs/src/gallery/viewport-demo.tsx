"use client";

/**
 * 画廊卡片视口懒挂载容器：仅在卡片进入视口附近时挂载实时交互演示，
 * 离开视口较远时自动卸载，保证数百个组件同页浏览仍保持流畅帧率。
 */
import { type ComponentType, useEffect, useRef, useState } from "react";

interface ViewportDemoProps {
  Demo: ComponentType;
  eager?: boolean;
}

export const ViewportDemo = ({ Demo, eager = false }: ViewportDemoProps) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(eager);

  useEffect(() => {
    if (eager) return;
    const node = containerRef.current;
    if (!node) return;
    if (typeof IntersectionObserver === "undefined") {
      const rafId = window.requestAnimationFrame(() => setVisible(true));
      return () => window.cancelAnimationFrame(rafId);
    }

    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (entry) setVisible(entry.isIntersecting);
      },
      { rootMargin: "600px 0px" },
    );

    observer.observe(node);
    return () => observer.disconnect();
  }, [eager]);

  return (
    <div ref={containerRef} className="flex w-full max-w-full min-w-0 justify-center">
      {visible ? <Demo /> : <div aria-hidden="true" className="h-52 w-full" />}
    </div>
  );
};
