"use client";

/**
 * 区块分类横向筛选条：支持水平滚动、左右边缘箭头与激活态切换。
 */
import { CaretLeftIcon, CaretRightIcon } from "@phosphor-icons/react/dist/ssr";
import { useCallback, useEffect, useRef, useState } from "react";
import type { BlockCategoryId } from "@/registry/registry.types";

export type BlockFilter = "all" | BlockCategoryId;

export interface BlockCategoryCount {
  id: BlockCategoryId;
  label: string;
  count: number;
}

const scrollBehavior = (): ScrollBehavior =>
  window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth";

const useHorizontalOverflow = () => {
  const listRef = useRef<HTMLDivElement>(null);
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
      left: direction * Math.max(180, Math.round(element.clientWidth * 0.55)),
      behavior: scrollBehavior(),
    });
  };

  return { listRef, overflow, sync, scrollByStep };
};

const ScrollArrow = ({ side, onClick }: { side: "left" | "right"; onClick: () => void }) => (
  <div
    className={`pointer-events-none absolute inset-y-0 flex items-center ${
      side === "left"
        ? "left-0 rounded-l-full bg-linear-to-r from-(--site-tile) from-55% to-transparent pr-5 pl-1.5"
        : "right-0 rounded-r-full bg-linear-to-l from-(--site-tile) from-55% to-transparent pr-1.5 pl-5"
    }`}
  >
    <button
      type="button"
      tabIndex={-1}
      aria-label={side === "left" ? "向左滚动区块分类" : "向右滚动区块分类"}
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

const CategoryPill = ({
  label,
  count,
  pressed,
  onClick,
}: {
  label: string;
  count: number;
  pressed: boolean;
  onClick: () => void;
}) => (
  <button
    type="button"
    aria-pressed={pressed}
    onClick={onClick}
    className={`inline-flex shrink-0 cursor-pointer items-center rounded-full px-3.5 py-1.5 text-sm font-medium whitespace-nowrap transition-colors outline-none focus-visible:ring-2 focus-visible:ring-ring ${
      pressed
        ? "bg-(--site-surface) text-foreground shadow-xs"
        : "text-muted-foreground hover:bg-(--site-surface)/70 hover:text-foreground"
    }`}
  >
    <span>{label}</span>
    <span className="ml-1.5 font-mono text-[10px] text-muted-foreground">{count}</span>
  </button>
);

export const BlockCategoryStrip = ({
  total,
  counts,
  active,
  onSelect,
}: {
  total: number;
  counts: BlockCategoryCount[];
  active: BlockFilter;
  onSelect: (next: BlockFilter) => void;
}) => {
  const { listRef, overflow, sync, scrollByStep } = useHorizontalOverflow();

  return (
    <fieldset
      aria-label="区块分类筛选"
      className="relative m-0 mb-7 block w-full min-w-0 border-0 p-0"
    >
      <div
        ref={listRef}
        onScroll={sync}
        className="flex w-full min-w-0 flex-nowrap items-center gap-1 overflow-x-auto rounded-full bg-(--site-tile) p-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
      >
        <CategoryPill
          label="全部"
          count={total}
          pressed={active === "all"}
          onClick={() => onSelect("all")}
        />
        {counts.map(({ id, label, count }) => (
          <CategoryPill
            key={id}
            label={label}
            count={count}
            pressed={active === id}
            onClick={() => onSelect(id)}
          />
        ))}
      </div>
      {overflow.left && <ScrollArrow side="left" onClick={() => scrollByStep(-1)} />}
      {overflow.right && <ScrollArrow side="right" onClick={() => scrollByStep(1)} />}
    </fieldset>
  );
};
