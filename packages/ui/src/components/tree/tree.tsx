"use client";

/**
 * Tree：遵循 ADR-001，由精确锁版本的 @ui-sdk/react/tree 驱动层级键盘导航与 ARIA 语义，
 * 支持 card / ghost 外观、compact / comfortable 密度、可切换缩进参考线、
 * 三态复选勾选（级联/独立策略）、受控展开与 hasChildren 分支的异步子节点加载。
 */
import { Tree as SdkTree } from "@ui-sdk/react/tree";
import { cn } from "@matt-ui/utils";
import { useMemo, type ReactNode } from "react";
import { useTreeBehavior } from "./tree-behavior.js";
import { useLazyTreeNodes } from "./tree-data.js";
import { TreeBranchRows, type BranchContext } from "./tree-rows.js";
import type { TreeDensity, TreeProps, TreeSurface } from "./tree.types.js";
import { DEFAULT_TREE_LABELS, treeRootVariants } from "./tree.variants.js";

interface TreeSurfaceProps {
  mode: "none" | undefined;
  checkStrategy: TreeProps["checkStrategy"];
  loadChildren?: (nodeId: string) => Promise<unknown> | undefined;
  sdkSelection: Record<string, unknown>;
  sdkExpansion: Record<string, unknown>;
  sdkChecking: Record<string, unknown>;
  ariaLabel: string;
  variant: NonNullable<TreeProps["variant"]>;
  surface: TreeSurface;
  density: TreeDensity;
  className?: string;
  ref?: TreeProps["ref"];
  children: ReactNode;
}

/** 底座根节点的纯渲染层：受控分组透传与外观 data 属性装配 */
function TreeSurface({
  mode,
  checkStrategy,
  loadChildren,
  sdkSelection,
  sdkExpansion,
  sdkChecking,
  ariaLabel,
  variant,
  surface,
  density,
  className,
  ref,
  children,
}: TreeSurfaceProps) {
  return (
    <SdkTree
      ref={ref}
      aria-label={ariaLabel}
      mode={mode}
      checkStrategy={checkStrategy}
      loadChildren={loadChildren}
      {...sdkSelection}
      {...sdkExpansion}
      {...sdkChecking}
      data-slot="tree"
      data-variant={variant}
      data-surface={surface}
      data-density={density}
      className={cn(treeRootVariants({ variant, surface }), className)}
    >
      {children}
    </SdkTree>
  );
}

export const Tree = (props: TreeProps) => {
  const {
    nodes,
    checkable = false,
    checkStrategy,
    loadChildren,
    variant = "card",
    surface = "default",
    density = "comfortable",
    showGuides = true,
    ariaLabel,
    labels: labelsProp,
    className,
    ref,
  } = props;
  const labels = useMemo(() => ({ ...DEFAULT_TREE_LABELS, ...labelsProp }), [labelsProp]);
  const { mergedNodes, failed, handleLoad } = useLazyTreeNodes(nodes, loadChildren);
  const { mode, sdkSelection, sdkExpansion, sdkChecking } = useTreeBehavior(props);
  const ctx: BranchContext = {
    density,
    surface,
    labels,
    showGuides,
    checkable,
    lazy: Boolean(loadChildren),
    failed,
  };

  return (
    <TreeSurface
      mode={mode}
      checkStrategy={checkStrategy}
      loadChildren={loadChildren ? handleLoad : undefined}
      ariaLabel={ariaLabel ?? labels.tree}
      variant={variant}
      surface={surface}
      density={density}
      className={className}
      ref={ref}
      sdkSelection={sdkSelection}
      sdkExpansion={sdkExpansion}
      sdkChecking={sdkChecking}
    >
      <TreeBranchRows nodes={mergedNodes} ctx={ctx} />
    </TreeSurface>
  );
};
