/**
 * Cascader 的虚拟化长列表：TanStack Virtual 驱动，只在 virtualized 开启时挂载。
 * 行绝对定位在总高度撑开的容器内，滚动容器是列表内部的一个分区。
 */
import { useVirtualizer, type VirtualItem } from "@tanstack/react-virtual";
import { useEffect, useState } from "react";
import { CascaderOptionRow } from "./cascader-option-row.js";
import type { CascaderRuntime } from "./cascader-runtime.js";
import type { CascaderNode } from "./cascader.types.js";
import { CASCADER_LIST_HEIGHT_CLASS } from "./cascader.variants.js";
import { cn } from "@matt-ui/utils";

const ROW_HEIGHT = 34;

/** 虚拟化窗口里的一行：绝对定位在总高度容器内；行高固定，全程用估计值不做实测 */
const VirtualPositionedRow = <T,>({
  virtual,
  node,
  runtime,
}: {
  virtual: VirtualItem;
  node: CascaderNode<T> | undefined;
  runtime: CascaderRuntime<T>;
}) => {
  if (!node) return null;
  const isTree = runtime.mode === "tree";
  // tree 模式 listItems 与 treeRows 同序同长（useDerivedRows 推导），按下标对位而非逐行查找
  const flat = isTree ? runtime.treeRows[virtual.index] : undefined;
  return (
    <div
      data-index={virtual.index}
      style={{
        position: "absolute",
        top: 0,
        left: 0,
        width: "100%",
        transform: `translateY(${virtual.start}px)`,
      }}
    >
      <CascaderOptionRow
        node={node}
        runtime={runtime}
        depth={flat?.depth}
        expanded={flat?.expanded}
        setSize={flat?.setSize}
        posInSet={flat?.posInSet}
        showPath={runtime.searching && runtime.scope !== "level"}
      />
    </div>
  );
};

export const CascaderVirtualRows = <T,>({ runtime }: { runtime: CascaderRuntime<T> }) => {
  const [scrollEl, setScrollEl] = useState<HTMLDivElement | null>(null);
  const nodes = runtime.listItems;

  // oxlint-disable-next-line react/incompatible-library -- TanStack Virtual 返回非可记忆化 API；行随滚动重渲染本就是虚拟化的工作方式
  const virtualizer = useVirtualizer({
    count: nodes.length,
    getScrollElement: () => scrollEl,
    estimateSize: () => ROW_HEIGHT,
    overscan: 8,
    getItemKey: (index) => nodes[index]?.value ?? index,
    // 无测量环境（SSR/jsdom）的首屏视口估计；浏览器里 ResizeObserver 首次观测即纠正
    initialRect: { width: 320, height: 240 },
  });

  // 高亮滚动同步：底座的 virtualized 契约把滚动留给集成方。
  // 键盘高亮移出可视窗口时，窗口必须跟过去，否则高亮行未渲染也不可见。
  const highlightedValue = runtime.highlighted?.value;
  useEffect(() => {
    if (highlightedValue == null) return;
    const index = nodes.findIndex((node) => node.value === highlightedValue);
    if (index >= 0) virtualizer.scrollToIndex(index, { align: "auto" });
  }, [highlightedValue, nodes, virtualizer]);

  return (
    <div
      ref={setScrollEl}
      data-slot="cascader-virtual-scroll"
      className={cn("overflow-y-auto overscroll-contain", CASCADER_LIST_HEIGHT_CLASS)}
    >
      <div style={{ height: virtualizer.getTotalSize(), position: "relative" }}>
        {virtualizer.getVirtualItems().map((virtual) => (
          <VirtualPositionedRow
            key={virtual.key}
            virtual={virtual}
            node={nodes[virtual.index]}
            runtime={runtime}
          />
        ))}
      </div>
    </div>
  );
};
