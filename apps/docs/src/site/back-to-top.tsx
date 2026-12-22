"use client";

/**
 * 全局悬浮返回顶部按钮：页面向下滚动超过阈值后浮现于右下角，
 * 视觉沿用页头毛玻璃胶囊语言，点击后按用户动效偏好平滑回到顶部。
 */
import { ArrowUpIcon } from "@phosphor-icons/react/dist/ssr";
import { useEffect, useState } from "react";

/** 触发按钮显现的纵向滚动距离（像素） */
const SHOW_AFTER_PX = 360;

const scrollBehavior = (): ScrollBehavior =>
  window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth";

export const BackToTop = () => {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const sync = () => setVisible(window.scrollY > SHOW_AFTER_PX);
    sync();
    window.addEventListener("scroll", sync, { passive: true });
    return () => window.removeEventListener("scroll", sync);
  }, []);

  if (!visible) return null;

  return (
    <button
      type="button"
      aria-label="返回顶部"
      title="返回顶部"
      onClick={() => window.scrollTo({ top: 0, behavior: scrollBehavior() })}
      className="rise fixed right-5 bottom-6 z-(--ui-z-sticky) inline-flex size-11 cursor-pointer items-center justify-center rounded-full bg-(--site-surface)/92 text-foreground shadow-[0_4px_18px_rgba(19,20,24,0.10)] ring-1 ring-border/70 backdrop-blur-xl transition-colors duration-(--ui-duration-fast) outline-none hover:bg-accent focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring md:right-9 md:bottom-8 dark:shadow-[0_6px_22px_rgba(0,0,0,0.45)]"
    >
      <ArrowUpIcon weight="bold" className="size-4" aria-hidden="true" />
    </button>
  );
};
