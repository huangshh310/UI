"use client";

/**
 * ContextMap 的状态控制：受控 / 非受控视图切换、受控 / 非受控块选中与派生统计。
 */
import { useMemo, useState } from "react";
import type { ContextMapBlock, ContextMapCompaction, ContextMapView } from "./context-map.types.js";
import { compactionSaved, selectContextBlocks, sumContextTokens } from "./context-map.utils.js";

export interface ContextMapStateOptions {
  blocks: ContextMapBlock[];
  compaction?: ContextMapCompaction | null;
  view?: ContextMapView;
  defaultView: ContextMapView;
  onViewChange?: (view: ContextMapView) => void;
  selectedId?: string;
  defaultSelectedId?: string;
  onSelectedIdChange?: (id: string | undefined) => void;
  onSelect?: (id: string, block?: ContextMapBlock) => void;
}

export const useContextMapState = ({
  blocks,
  compaction,
  view,
  defaultView,
  onViewChange,
  selectedId,
  defaultSelectedId,
  onSelectedIdChange,
  onSelect,
}: ContextMapStateOptions) => {
  const [innerView, setInnerView] = useState<ContextMapView>(defaultView);
  const [innerSelected, setInnerSelected] = useState<string | undefined>(defaultSelectedId);
  const activeView = view ?? innerView;
  const activeSelected = selectedId !== undefined ? selectedId : innerSelected;
  const activeBlocks = useMemo(
    () => selectContextBlocks(blocks, compaction, activeView),
    [blocks, compaction, activeView],
  );
  const used = useMemo(() => sumContextTokens(activeBlocks), [activeBlocks]);
  const saved = useMemo(() => (compaction ? compactionSaved(compaction) : 0), [compaction]);

  const changeView = (next: ContextMapView) => {
    if (view === undefined) setInnerView(next);
    if (selectedId === undefined) setInnerSelected(undefined);
    onSelectedIdChange?.(undefined);
    onViewChange?.(next);
  };

  const selectBlock = (block: ContextMapBlock | undefined) => {
    const id = block?.id;
    if (selectedId === undefined) setInnerSelected(id);
    onSelectedIdChange?.(id);
    if (id !== undefined) onSelect?.(id, block);
  };

  return {
    activeView,
    activeBlocks,
    used,
    saved,
    selectedId: activeSelected,
    changeView,
    selectBlock,
  };
};
