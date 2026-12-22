"use client";

/**
 * 目录分类跳转导航：窄/中屏下用单行横向链接补足右侧索引。
 * 使用 nav + anchor 语义；它是页内跳转，不是筛选 tab。
 */
import { CaretLeftIcon, CaretRightIcon } from "@phosphor-icons/react/dist/ssr";
import { useCallback, useEffect, useRef, useState } from "react";
import { CATEGORIES } from "@/registry/helpers";
import type { EntrySummary } from "@/registry/registry.types";

const LINK_CLASSES =
  "inline-flex shrink-0 scroll-mx-10 items-center rounded-full px-3.5 py-1.5 text-sm font-medium whitespace-nowrap text-muted-foreground transition-colors hover:bg-(--site-surface) hover:text-foreground focus-visible:outline-2 focus-visible:outline-solid focus-visible:-outline-offset-2 focus-visible:outline-ring";

const scrollBehavior = (): ScrollBehavior =>
  window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth";

const useHorizontalOverflow = () => {
  const listRef = useRef<HTMLElement>(null);
  const [overflow, setOverflow] = useState({ left: false, right: false });

  const sync = useCallback(() => {
    const element = listRef.current;
    if (!element) return;
    const left = element.scrollLeft > 2;
    const right = element.scrollLeft + element.clientWidth < element.scrollWidth - 2;
    setOverflow((current) =>
      current.left === left && current.right === right ? current : { left, right },
    );
  }, []);

  useEffect(() => {
    const element = listRef.current;
    if (!element) return;
    sync();
    const observer = new ResizeObserver(sync);
    observer.observe(element);
    return () => observer.disconnect();
  }, [sync]);

  const scrollByStep = (direction: -1 | 1) => {
    const element = listRef.current;
    if (!element) return;
    element.scrollBy({
      left: direction * Math.max(160, Math.round(element.clientWidth * 0.55)),
      behavior: scrollBehavior(),
    });
  };

  return { listRef, overflow, sync, scrollByStep };
};

const EdgeButton = ({ side, onClick }: { side: "left" | "right"; onClick: () => void }) => (
  <div
    className={`pointer-events-none absolute inset-y-0 flex items-center ${
      side === "left"
        ? "left-0 bg-linear-to-r from-(--site-stage) from-45% to-transparent pr-5 pl-1"
        : "right-0 bg-linear-to-l from-(--site-stage) from-45% to-transparent pr-1 pl-5"
    }`}
  >
    <button
      type="button"
      tabIndex={-1}
      aria-label={side === "left" ? "向左滚动分类" : "向右滚动分类"}
      onClick={onClick}
      className="pointer-events-auto inline-flex size-7 cursor-pointer items-center justify-center rounded-full bg-(--site-surface) text-foreground shadow-sm transition-colors hover:bg-accent"
    >
      {side === "left" ? (
        <CaretLeftIcon weight="bold" className="size-3.5" aria-hidden="true" />
      ) : (
        <CaretRightIcon weight="bold" className="size-3.5" aria-hidden="true" />
      )}
    </button>
  </div>
);

export const CategoryJumpNav = ({ groups }: { groups: [string, EntrySummary[]][] }) => {
  const { listRef, overflow, sync, scrollByStep } = useHorizontalOverflow();

  return (
    <div className="relative mb-6 xl:hidden">
      <nav
        ref={listRef}
        aria-label="组件分类"
        onScroll={sync}
        className="flex flex-nowrap items-center gap-0.5 overflow-x-auto rounded-full bg-(--site-tile) p-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
      >
        {groups.map(([id, items]) => (
          <a key={id} href={`#${id}`} className={LINK_CLASSES}>
            {CATEGORIES.find((category) => category.id === id)?.label}
            <span className="ml-1.5 font-mono text-[10px] text-muted-foreground">
              {items.length}
            </span>
          </a>
        ))}
      </nav>
      {overflow.left && <EdgeButton side="left" onClick={() => scrollByStep(-1)} />}
      {overflow.right && <EdgeButton side="right" onClick={() => scrollByStep(1)} />}
    </div>
  );
};
