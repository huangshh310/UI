"use client";

/**
 * 画廊卡片视口懒挂载容器：
 * - eager 卡片（含筛选后晋升至首屏的卡片）在当前渲染帧直接挂载；
 * - 屏外卡片使用 240px 预挂载边距与 1400px 驻留迟滞窗口，兼顾首屏并发控制与滚动稳定性。
 */
import { type ReactNode, useEffect, useRef, useState } from "react";

interface ViewportDemoProps {
  children: ReactNode;
  eager?: boolean;
}

export const ViewportDemo = ({ children, eager = false }: ViewportDemoProps) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const [inView, setInView] = useState(false);
  const visible = eager || inView;

  useEffect(() => {
    if (eager) return;
    const node = containerRef.current;
    if (!node) return;
    if (typeof IntersectionObserver === "undefined") {
      const rafId = window.requestAnimationFrame(() => setInView(true));
      return () => window.cancelAnimationFrame(rafId);
    }

    const margin = inView ? "1400px 0px" : "240px 0px";
    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (entry) setInView(entry.isIntersecting);
      },
      { rootMargin: margin },
    );

    observer.observe(node);
    return () => observer.disconnect();
  }, [eager, inView]);

  return (
    <div ref={containerRef} className="flex w-full max-w-full min-w-0 justify-center">
      {visible ? children : <div aria-hidden="true" className="h-52 w-full" />}
    </div>
  );
};
