/**
 * Cascader 的动作层：层级导航、选中提交、搜索推导与行状态判定。
 * 动作是普通函数，随每次渲染装配——行与面板本来就要随状态重渲染，不为记忆化付出复杂度。
 */
import { useMemo } from "react";
import {
  createCascaderMoreNode,
  getCascaderPath,
  isCascaderBranch,
  isCascaderDisabled,
  isCascaderSelectable,
} from "./cascader-core.js";
import { filterCascaderLevel, flattenCascaderTree, searchCascaderDeep } from "./cascader-search.js";
import {
  applyCascadeSelection,
  getCascaderIndeterminate,
  getCascaderSelectedDescendants,
} from "./cascader-select.js";
import type { useCascaderController } from "./cascader-state.js";
import type { CascaderChangeReason, CascaderNode, CascaderProps } from "./cascader.types.js";

type Base<T> = ReturnType<typeof useCascaderController<T>>;

/** 当前列表内容的推导：层级行、搜索命中、树模式铺平。useMemo 的依赖都是稳定引用 */
export const useDerivedRows = <T>(base: Base<T>, props: CascaderProps<T>) => {
  const searching = base.query.trim().length > 0;
  const scope = props.searchScope ?? "level";
  const levelState = base.loader.loadStates.get(base.asyncKey);

  const levelRows = useMemo(() => {
    // level 范围的搜索只过滤当前层；分页哨兵行不参与过滤，始终吊在末尾
    const visible =
      searching && scope === "level"
        ? filterCascaderLevel(base.levelNodes, base.query)
        : base.levelNodes;
    if (!levelState?.hasMore || searching) {
      return visible;
    }
    return [
      ...visible,
      createCascaderMoreNode(base.asyncKey, base.levelNodes.length) as CascaderNode<T>,
    ];
  }, [base.levelNodes, base.query, levelState?.hasMore, base.asyncKey, searching, scope]);

  const searchResults = useMemo(() => {
    if (!searching || scope === "level") return null;
    const within = scope === "deep" ? base.levelKey : null;
    return searchCascaderDeep(base.index, base.query, { within });
  }, [searching, scope, base.index, base.query, base.levelKey]);

  const sentinels = useMemo(() => {
    const keys = new Set<string>();
    for (const [key, state] of base.loader.loadStates) {
      if (state.hasMore) keys.add(key);
    }
    return keys;
  }, [base.loader.loadStates]);

  const treeRows = useMemo(() => {
    if (base.mode !== "tree") return [];
    if (searching && searchResults) {
      return searchResults.map((node, i) => ({
        node,
        depth: 0,
        branch: false,
        expanded: false,
        setSize: searchResults.length,
        posInSet: i + 1,
      }));
    }
    return flattenCascaderTree(base.index, base.expanded, sentinels);
  }, [base.mode, base.index, base.expanded, sentinels, searching, searchResults]);

  const listItems = useMemo(() => {
    if (base.mode === "tree") return treeRows.map((row) => row.node);
    if (searchResults) return searchResults;
    return levelRows;
  }, [base.mode, treeRows, searchResults, levelRows]);

  return { searching, scope, levelRows, searchResults, treeRows, listItems, levelState };
};

type Derived<T> = ReturnType<typeof useDerivedRows<T>>;

/** 导航动作：下钻、返回上层、面包屑跳转、树模式展开切换 */
const buildNavigation = <T>(base: Base<T>) => {
  const navigate = (node: CascaderNode<T>) => {
    if (base.mode === "tree") {
      if (!base.expanded.has(node.value)) {
        base.setExpandedArr([...base.expandedArr, node.value]);
        const count = base.index.childrenOf.get(node.value)?.length ?? 0;
        base.announce(base.labels.expandedAnnouncement(node.label, count));
      }
    } else {
      // 下钻路径取真实祖先链：浏览时等同于追加，搜索命中跳转时当前路径本来就不是答案
      base.setPath(getCascaderPath(base.index, node.value).map((entry) => entry.value));
      const count = base.index.childrenOf.get(node.value)?.length ?? 0;
      const depth = (base.index.depthOf.get(node.value) ?? 0) + 2;
      base.announce(base.labels.levelAnnouncement(node.label, depth, count));
    }
    base.setQuery("");
    // drill/columns 换层后没有任何行该保留高亮；tree 展开时高亮必须留在原行（APG）
    if (base.mode !== "tree") base.setHighlighted(undefined);
    ensureBranchLevel(base, node);
  };

  const popLevel = () => {
    if (base.path.length === 0) return;
    base.setPath(base.path.slice(0, -1));
    base.setQuery("");
    base.setHighlighted(undefined);
    if (base.path.length === 1)
      base.announce(base.labels.rootAnnouncement(base.index.roots.length));
  };

  const navigateToDepth = (depth: number) => {
    base.setPath(base.path.slice(0, depth));
    base.setQuery("");
    base.setHighlighted(undefined);
    if (depth === 0) base.announce(base.labels.rootAnnouncement(base.index.roots.length));
  };

  const toggleExpanded = (value: string) => {
    const node = base.index.byValue.get(value);
    if (base.expanded.has(value)) {
      base.setExpandedArr(base.expandedArr.filter((entry) => entry !== value));
      if (node) base.announce(base.labels.collapsedAnnouncement(node.label));
      return;
    }
    base.setExpandedArr([...base.expandedArr, value]);
    if (node) {
      const count = base.index.childrenOf.get(value)?.length ?? 0;
      base.announce(base.labels.expandedAnnouncement(node.label, count));
      ensureBranchLevel(base, node);
    }
  };

  return { navigate, popLevel, navigateToDepth, toggleExpanded };
};

/** 异步分支取数：声明了 hasChildren 且静态数据未覆盖时才发起 */
const ensureBranchLevel = <T>(base: Base<T>, node: CascaderNode<T>) => {
  if (!base.props.getChildren) return;
  if ((base.index.childrenOf.get(node.value)?.length ?? 0) > 0) return;
  base.loader.requestLevel(node.value, node);
};

/** 选中值解析为节点：索引优先，缺失时退化为裸 value 占位（异步未加载场景） */
const buildResolver =
  <T>(base: Base<T>) =>
  (value: string): CascaderNode<T> =>
    base.index.byValue.get(value) ??
    base.resolvedNodes.get(value) ??
    ({ value, label: value } as CascaderNode<T>);

/** 向使用方播报选中变化 */
const emitSelection = <T>(
  base: Base<T>,
  resolveNode: (value: string) => CascaderNode<T>,
  values: string[],
  node: CascaderNode<T> | null,
  reason: CascaderChangeReason,
) => {
  const nodes = values.map((value) => resolveNode(value));
  const path = node ? getCascaderPath(base.index, node.value) : [];
  const details = { node, path, nodes, reason };
  if (base.props.multiple) {
    base.props.onValueChange?.(values, details);
  } else {
    (base.props.onValueChange as ((value: string | null, d: typeof details) => void) | undefined)?.(
      values[0] ?? null,
      details,
    );
  }
};

/** 级联提交：扫入或移出整棵已知子树，上限拒绝时只播报不改状态 */
const commitCascade = <T>(
  base: Base<T>,
  resolveNode: (v: string) => CascaderNode<T>,
  node: CascaderNode<T>,
) => {
  const selected = base.selectedValues;
  const isSelected = selected.includes(node.value);
  const next = applyCascadeSelection(base.index, selected, node.value, !isSelected, (entry) =>
    isCascaderSelectable(base.index, entry, base.selectable),
  );
  if (!isSelected && base.max != null && next.length > base.max) {
    base.announce(base.labels.maxReachedAnnouncement(base.max));
    return;
  }
  base.setSelectedValues(next);
  emitSelection(base, resolveNode, next, node, isSelected ? "deselect" : "select");
  const swept = Math.abs(next.length - selected.length) - 1;
  if (swept > 0) base.announce(base.labels.cascadeAnnouncement(node.label, swept, !isSelected));
};

/** 普通多选提交：切换成员关系，上限拒绝时只播报 */
const commitMultiple = <T>(
  base: Base<T>,
  resolveNode: (v: string) => CascaderNode<T>,
  node: CascaderNode<T>,
) => {
  const selected = base.selectedValues;
  const isSelected = selected.includes(node.value);
  if (!isSelected && base.max != null && selected.length >= base.max) {
    base.announce(base.labels.maxReachedAnnouncement(base.max));
    return;
  }
  const next = isSelected
    ? selected.filter((value) => value !== node.value)
    : [...selected, node.value];
  base.setSelectedValues(next);
  emitSelection(base, resolveNode, next, node, isSelected ? "deselect" : "select");
};

/** 装配运行时动作层 */
export const buildCascaderActions = <T>(base: Base<T>, derived: Derived<T>) => {
  const resolveNode = buildResolver(base);
  const navigation = buildNavigation(base);

  const commit = (node: CascaderNode<T>) => {
    if (!base.multiple) {
      base.setSelectedValues([node.value]);
      emitSelection(base, resolveNode, [node.value], node, "select");
      return;
    }
    if (base.cascade) commitCascade(base, resolveNode, node);
    else commitMultiple(base, resolveNode, node);
  };

  return {
    ...navigation,
    ...derived,
    resolveNode,
    commit,
    emitSelection: (values: string[], node: CascaderNode<T> | null, reason: CascaderChangeReason) =>
      emitSelection(base, resolveNode, values, node, reason),
    isBranch: (node: CascaderNode<T>) => isCascaderBranch(base.index, node),
    isDisabled: (node: CascaderNode<T>) => isCascaderDisabled(base.index, node),
    checkSelectable: (node: CascaderNode<T>) =>
      isCascaderSelectable(base.index, node, base.selectable),
    selectedDescendants: getCascaderSelectedDescendants(base.index, base.selectedValues),
    indeterminate: getCascaderIndeterminate(base.index, base.selectedValues),
  };
};
