"use client";

/**
 * ContextMap 的状态控制：视图切换、块选中、派生统计与 token 数字滚动。
 * 受控视图由外部决定，内部只在非受控时更新；切换视图会清空当前选中。
 * useTweenedNumber 用 requestAnimationFrame 在新旧值之间补间，prefers-reduced-motion 直接跳变。
 */
import { useEffect, useState } from "react";
import type { ContextMapBlock, ContextMapCompaction, ContextMapView } from "./context-map.types.js";
import { compactionSaved, selectContextBlocks, sumContextTokens } from "./context-map.utils.js";

export const useTweenedNumber = (target: number, duration = 450): number => {
  const [value, setValue] = useState(target);
  const [anim, setAnim] = useState<{ from: number; target: number } | null>(null);

  const reduced =
    typeof window !== "undefined" &&
    typeof window.matchMedia === "function" &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  // 渲染期派生（React 认可的 adjust-state-during-render 模式）：
  // 目标变化时以当前展示值为起点登记新补间，进行中的动画得以平滑续接；
  // reduced-motion 直接对齐终值。登记后的重渲染在提交前完成，effect 只按最终 anim 运行一次。
  if (anim?.target !== target) {
    if (reduced) {
      if (value !== target) setValue(target);
      if (anim !== null) setAnim(null);
    } else {
      setAnim({ from: value, target });
    }
  }

  useEffect(() => {
    if (!anim || reduced) return undefined;
    const { from, target: end } = anim;
    if (from === end) return undefined;
    const start = performance.now();
    let frame = 0;
    const step = (time: number) => {
      const progress = Math.min(1, (time - start) / duration);
      const eased = 1 - (1 - progress) ** 3;
      setValue(progress >= 1 ? end : Math.round(from + (end - from) * eased));
      if (progress < 1) frame = requestAnimationFrame(step);
    };
    frame = requestAnimationFrame(step);
    return () => cancelAnimationFrame(frame);
  }, [anim, reduced, duration]);

  return value;
};

interface ContextMapStateOptions {
  blocks: ContextMapBlock[];
  compaction?: ContextMapCompaction;
  view?: ContextMapView;
  defaultView: ContextMapView;
  onViewChange?: (view: ContextMapView) => void;
  onSelect?: (id: string) => void;
}

export const useContextMapState = ({
  blocks,
  compaction,
  view,
  defaultView,
  onViewChange,
  onSelect,
}: ContextMapStateOptions) => {
  const [innerView, setInnerView] = useState<ContextMapView>(defaultView);
  const [innerSelected, setInnerSelected] = useState<string | undefined>(undefined);
  const activeView = view ?? innerView;
  const activeBlocks = selectContextBlocks(blocks, compaction, activeView);
  const used = sumContextTokens(activeBlocks);
  const saved = compaction ? compactionSaved(compaction) : 0;
  const selectedId = innerSelected ?? activeBlocks[0]?.id;
  const selectedBlock = activeBlocks.find((block) => block.id === selectedId);

  const changeView = (next: ContextMapView) => {
    if (view === undefined) setInnerView(next);
    setInnerSelected(undefined);
    onViewChange?.(next);
  };

  const selectBlock = (id: string) => {
    setInnerSelected(id);
    onSelect?.(id);
  };

  return {
    activeView,
    activeBlocks,
    used,
    saved,
    selectedId,
    selectedBlock,
    changeView,
    selectBlock,
  };
};
