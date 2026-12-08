/**
 * Cascader 的搜索与铺平：大小写折叠、层级过滤、深度搜索、树模式铺平与路径折叠。
 * 全部是不依赖 React 的纯函数。
 */
import type {
  CascaderCollapse,
  CascaderFlatNode,
  CascaderIndex,
  CascaderNode,
  CascaderPathSegment,
} from "./cascader.types.js";
import {
  CASCADER_ROOT_KEY,
  createCascaderMoreNode,
  isCascaderBranch,
  isCascaderMoreNode,
} from "./cascader-core.js";

/** 大小写折叠用 toLocaleLowerCase：土耳其语 İ/i 的映射否则永远配不上 */
export const foldCascaderText = (text: string): string => text.toLocaleLowerCase();

export const normalizeCascaderQuery = (query: string): string => foldCascaderText(query.trim());

/** 大小写不敏感的子串匹配，覆盖 label 与 keywords */
export const matchesCascaderQuery = <T>(node: CascaderNode<T>, normalized: string): boolean => {
  if (!normalized) return true;
  if (foldCascaderText(node.label ?? "").includes(normalized)) return true;
  if (node.keywords) {
    for (const keyword of node.keywords) {
      if (foldCascaderText(keyword).includes(normalized)) return true;
    }
  }
  return false;
};

/** 过滤单层，保持原顺序；查询为空时原样返回 */
export const filterCascaderLevel = <T>(
  nodes: readonly CascaderNode<T>[],
  query: string,
): CascaderNode<T>[] => {
  const normalized = normalizeCascaderQuery(query);
  if (!normalized) return nodes as CascaderNode<T>[];
  return nodes.filter((node) => matchesCascaderQuery(node, normalized));
};

/** 全树搜索，可选限制在 within 子孙范围内；深度优先序，默认上限 200 条 */
export const searchCascaderDeep = <T>(
  index: CascaderIndex<T>,
  query: string,
  options: { within?: string | null; limit?: number } = {},
): CascaderNode<T>[] => {
  const normalized = normalizeCascaderQuery(query);
  if (!normalized) return [];
  const { within = null, limit = 200 } = options;
  const results: CascaderNode<T>[] = [];

  for (const node of index.all) {
    if (results.length >= limit) break;
    if (!isSearchHit(index, node, normalized, within)) continue;
    results.push(node);
  }
  return results;
};

/** 深度搜索的单行命中判定：伪节点、查询词与范围三重门槛 */
const isSearchHit = <T>(
  index: CascaderIndex<T>,
  node: CascaderNode<T>,
  normalized: string,
  within: string | null,
): boolean => {
  if (isCascaderMoreNode(node as CascaderNode)) return false;
  if (!matchesCascaderQuery(node, normalized)) return false;
  return within == null || isDescendantOf(index, node.value, within);
};

/** node 是否位于 ancestor 的子孙范围内（含自身） */
export const isDescendantOf = <T>(
  index: CascaderIndex<T>,
  value: string,
  ancestor: string,
): boolean => {
  if (value === ancestor) return true;
  const seen = new Set<string>([value]);
  let cursor = index.parentOf.get(value) ?? null;
  while (cursor != null && !seen.has(cursor)) {
    if (cursor === ancestor) return true;
    seen.add(cursor);
    cursor = index.parentOf.get(cursor) ?? null;
  }
  return false;
};

/** 树模式铺平可见行；分页伪节点计入 aria-setsize */
export const flattenCascaderTree = <T>(
  index: CascaderIndex<T>,
  expanded: ReadonlySet<string>,
  sentinels?: ReadonlySet<string>,
): CascaderFlatNode<T>[] => {
  const rows: CascaderFlatNode<T>[] = [];

  const walk = (nodes: readonly CascaderNode<T>[], parentKey: string, depth: number) => {
    const items = sentinels?.has(parentKey)
      ? [...nodes, createCascaderMoreNode(parentKey, nodes.length) as CascaderNode<T>]
      : nodes;
    const setSize = items.length;
    for (let i = 0; i < items.length; i += 1) {
      const node = items[i]!;
      const branch = !isCascaderMoreNode(node as CascaderNode) && isCascaderBranch(index, node);
      const isExpanded = branch && expanded.has(node.value);
      rows.push({ node, depth, branch, expanded: isExpanded, setSize, posInSet: i + 1 });
      if (isExpanded) walk(index.childrenOf.get(node.value) ?? [], node.value, depth + 1);
    }
  };

  walk(index.roots, CASCADER_ROOT_KEY, 0);
  return rows;
};

/** 折叠路径；省略号段仍携带被隐藏的节点 */
export const collapseCascaderPath = <T>(
  path: readonly CascaderNode<T>[],
  options: { maxSegments?: number; collapse?: CascaderCollapse } = {},
): CascaderPathSegment<T>[] => {
  const { maxSegments = 3, collapse = "middle" } = options;
  const asNodes = (nodes: readonly CascaderNode<T>[]): CascaderPathSegment<T>[] =>
    nodes.map((node) => ({ type: "node" as const, node }));

  if (collapse === "none" || maxSegments <= 0 || path.length <= maxSegments) return asNodes(path);

  if (collapse === "start") {
    const tail = path.slice(path.length - maxSegments);
    return [
      { type: "ellipsis", hidden: path.slice(0, path.length - maxSegments) },
      ...asNodes(tail),
    ];
  }

  const head = path.slice(0, 1);
  const tailCount = maxSegments - 1;
  const tail = path.slice(path.length - tailCount);
  const hidden = path.slice(1, path.length - tailCount);
  if (hidden.length === 0) return asNodes(path);
  return [...asNodes(head), { type: "ellipsis", hidden }, ...asNodes(tail)];
};
