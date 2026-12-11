"use client";

/**
 * 画廊卡片视口懒挂载容器：仅在卡片进入视口附近时挂载实时交互演示，
 * 离开视口较远时自动卸载，保证数百个组件同页浏览仍保持流畅帧率。
 *
 * 通过 children 接收已创建的示例元素而非组件类型：
 * 服务端元素可以合法地穿过客户端组件边界序列化，
 * 而「组件函数」不能作为 prop 跨边界传递。
 */
import { type ReactNode, useEffect, useRef, useState } from "react";

interface ViewportDemoProps {
  children: ReactNode;
  eager?: boolean;
}

export const ViewportDemo = ({ children, eager = false }: ViewportDemoProps) => {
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
      {visible ? children : <div aria-hidden="true" className="h-52 w-full" />}
    </div>
  );
};
