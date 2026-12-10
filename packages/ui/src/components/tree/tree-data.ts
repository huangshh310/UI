/**
 * Tree 的异步子节点加载数据层：缓存已加载子节点、区分懒加载与静态分支、
 * 记录失败分支供行内重试提示。
 */
import { useCallback, useMemo, useState } from "react";
import type { TreeNode, TreeProps } from "./tree.types.js";

/** key 为节点 id 的 null 原型字典，避免用户数据里的特殊 id 污染原型链 */
export type LoadedChildrenMap = Record<string, TreeNode[]>;
export type FailedMap = Record<string, true>;

/**
 * 将异步加载完成的子节点合并回节点树（递归处理嵌套懒加载分支），
 * 同时收集标记了 hasChildren 的分支 id，区分懒加载分支与静态分支。
 */
export function mergeLoadedNodes(
  nodes: TreeNode[],
  cache: LoadedChildrenMap,
  lazyIds: Set<string>,
): TreeNode[] {
  return nodes.map((node) => {
    if (Object.hasOwn(cache, node.id)) {
      return { ...node, children: mergeLoadedNodes(cache[node.id] ?? [], cache, lazyIds) };
    }
    if (node.children) {
      return { ...node, children: mergeLoadedNodes(node.children, cache, lazyIds) };
    }
    if (node.hasChildren) {
      lazyIds.add(node.id);
    }
    return node;
  });
}

/**
 * 维护异步加载的子节点缓存与失败分支集合：
 * 静态分支（children 已在数据里）立即兑现，让底座直接展开而不进入加载态；
 * 懒加载分支失败时记录 failed 供行内重试提示，并向上抛出让底座标记 data-failed。
 */
export function useLazyTreeNodes(nodes: TreeNode[], loadChildren?: TreeProps["loadChildren"]) {
  const [cache, setCache] = useState<LoadedChildrenMap>(() => Object.create(null));
  const [failed, setFailed] = useState<FailedMap>(() => Object.create(null));

  const { mergedNodes, lazyIds } = useMemo(() => {
    const ids = new Set<string>();
    return { mergedNodes: mergeLoadedNodes(nodes, cache, ids), lazyIds: ids };
  }, [nodes, cache]);

  const handleLoad = useCallback(
    (nodeId: string) => {
      if (!loadChildren || !lazyIds.has(nodeId) || Object.hasOwn(cache, nodeId)) {
        return undefined;
      }
      if (Object.hasOwn(failed, nodeId)) {
        setFailed((prev) => {
          const next = Object.assign(Object.create(null), prev) as FailedMap;
          delete next[nodeId];
          return next;
        });
      }
      return loadChildren(nodeId).then(
        (children) => {
          setCache((prev) => Object.assign(Object.create(null), prev, { [nodeId]: children }));
          return children;
        },
        (error: unknown) => {
          setFailed((prev) => Object.assign(Object.create(null), prev, { [nodeId]: true }));
          throw error;
        },
      );
    },
    [loadChildren, lazyIds, cache, failed],
  );

  return { mergedNodes, failed, handleLoad };
}
