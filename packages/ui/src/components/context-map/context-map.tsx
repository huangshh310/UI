"use client";

/**
 * ContextMap：用矩形树图展示上下文窗口被系统提示、工具、记忆、文件与对话占用的比例。
 * tile 面积正比 token 数、按类别取 pastel 配色并以 300ms 过渡平滑滑动；头部用量数字滚动补间。
 * 提供压缩对照时可在「合并前 / 合并后」之间切换，空闲空间以斜纹虚线保留。
 */
import type { ContextMapKind } from "./context-map.types.js";
import { ContextMapHeader, ContextMapShell } from "./context-map.parts.js";
import { ContextBlockDetail, ContextTreemap } from "./context-map.tiles.js";
import type { ContextMapBlock, ContextMapProps } from "./context-map.types.js";
import { useContextMapState } from "./use-context-map.js";

/** 收集当前块树中出现的类别，用于图例 */
const collectKinds = (blocks: ContextMapBlock[]): ContextMapKind[] => {
  const kinds: ContextMapKind[] = [];
  const walk = (list: ContextMapBlock[]) => {
    list.forEach((block) => {
      if (!kinds.includes(block.kind)) kinds.push(block.kind);
      if (block.children) walk(block.children);
    });
  };
  walk(blocks);
  return kinds;
};

export const ContextMap = ({
  blocks,
  limit,
  model,
  modelIcon,
  compaction,
  view,
  defaultView = "after",
  onViewChange,
  onSelect,
  title = "上下文",
  className,
  ...props
}: ContextMapProps) => {
  const state = useContextMapState({
    blocks,
    compaction,
    view,
    defaultView,
    onViewChange,
    onSelect,
  });

  return (
    <ContextMapShell title={title} className={className} {...props}>
      <ContextMapHeader
        title={title}
        model={model}
        modelIcon={modelIcon}
        used={state.used}
        limit={limit}
        view={compaction ? state.activeView : undefined}
        saved={compaction ? state.saved : undefined}
        kinds={collectKinds(state.activeBlocks)}
        onViewChange={compaction ? state.changeView : undefined}
      />
      <ContextTreemap
        blocks={state.activeBlocks}
        limit={limit}
        selectedId={state.selectedId}
        onSelect={state.selectBlock}
      />
      <ContextBlockDetail block={state.selectedBlock} limit={limit} />
    </ContextMapShell>
  );
};
