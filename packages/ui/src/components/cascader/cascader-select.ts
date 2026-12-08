/**
 * Cascader 的级联选择操作：勾选分支时连带子树、祖先调和、半选推导与同名消歧。
 * 全部是不依赖 React 的纯函数。
 */
import { collectCascaderSubtree } from "./cascader-core.js";
import type { CascaderIndex, CascaderNode } from "./cascader.types.js";

/**
 * 级联切换：把 value 连同已知子树一起选中或移出，再自底向上调和祖先。
 * 分支是否在选中集中，完全由「其可选已知子节点是否全部在」推导，无隐藏 checked 状态。
 */
/** 子树扫入或移出：只动可选节点，目标自身无条件动 */
const sweepSubtree = <T>(
  next: Set<string>,
  subtree: readonly CascaderNode<T>[],
  value: string,
  select: boolean,
  isSelectable: (node: CascaderNode<T>) => boolean,
) => {
  if (subtree.length === 0) {
    if (select) next.add(value);
    else next.delete(value);
    return;
  }
  for (const node of subtree) {
    if (node.value !== value && !isSelectable(node)) continue;
    if (select) next.add(node.value);
    else next.delete(node.value);
  }
};

/** 祖先自底向上调和：可选已知子节点全部在选中集时分支才算选中 */
const reconcileAncestors = <T>(
  index: CascaderIndex<T>,
  next: Set<string>,
  value: string,
  isSelectable: (node: CascaderNode<T>) => boolean,
) => {
  const seen = new Set<string>([value]);
  let cursor = index.parentOf.get(value) ?? null;
  while (cursor != null && !seen.has(cursor)) {
    seen.add(cursor);
    const parent = index.byValue.get(cursor);
    const selectableChildren = (index.childrenOf.get(cursor) ?? []).filter((child) =>
      isSelectable(child),
    );
    const full =
      selectableChildren.length > 0 &&
      selectableChildren.every((child) => next.has(child.value)) &&
      !!parent &&
      isSelectable(parent);
    if (full) next.add(cursor);
    else next.delete(cursor);
    cursor = index.parentOf.get(cursor) ?? null;
  }
};

export const applyCascadeSelection = <T>(
  index: CascaderIndex<T>,
  selected: readonly string[],
  value: string,
  select: boolean,
  isSelectable: (node: CascaderNode<T>) => boolean = () => true,
): string[] => {
  const next = new Set(selected);
  sweepSubtree(next, collectCascaderSubtree(index, value), value, select, isSelectable);
  reconcileAncestors(index, next, value, isSelectable);
  return Array.from(next);
};

/** 每个 value 之下有多少选中后代（不含自身）。从选中项向上走，避免逐行子树扫描 */
export const getCascaderSelectedDescendants = <T>(
  index: CascaderIndex<T>,
  selected: readonly string[],
): Map<string, number> => {
  const counts = new Map<string, number>();
  for (const value of selected) {
    const seen = new Set<string>([value]);
    let cursor = index.parentOf.get(value) ?? null;
    while (cursor != null && !seen.has(cursor)) {
      seen.add(cursor);
      counts.set(cursor, (counts.get(cursor) ?? 0) + 1);
      cursor = index.parentOf.get(cursor) ?? null;
    }
  }
  return counts;
};

/** 部分选中集合：有选中后代但自身不在选中集中的分支 */
export const getCascaderIndeterminate = <T>(
  index: CascaderIndex<T>,
  selected: readonly string[],
): Set<string> => {
  const counts = getCascaderSelectedDescendants(index, selected);
  const selectedSet = new Set(selected);
  const partial = new Set<string>();
  for (const [value, count] of counts) {
    if (count > 0 && !selectedSet.has(value)) partial.add(value);
  }
  return partial;
};
