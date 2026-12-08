/**
 * Cascader 的纯数据核：索引构建、合并、层级遍历、路径解析与子树收集。
 * 全部是不依赖 React 的纯函数，模块级不引用其他内部文件的绑定（避免合并后 TDZ）。
 */
import type { CascaderIndex, CascaderNode, CascaderSelectable } from "./cascader.types.js";

/** 根层在 childrenOf 中的键。NUL 前缀保证不与任何真实 value 冲突 */
export const CASCADER_ROOT_KEY = "\u0000root";

/** 分页伪节点前缀：伪节点是真实行，保证高亮下标与渲染数组一致 */
export const CASCADER_MORE_PREFIX = "\u0000more:";

export const isCascaderMoreNode = (node: CascaderNode): boolean =>
  node.value.startsWith(CASCADER_MORE_PREFIX);

/** 构造某层的分页伪节点；label 为空，保证 typeahead 字母永远不会落到它身上 */
export const createCascaderMoreNode = (parentKey: string, loadedCount = 0): CascaderNode => ({
  value: `${CASCADER_MORE_PREFIX}${parentKey}`,
  label: "",
  count: loadedCount,
});

/** 分页伪节点所属的层级键；真实节点返回 null */
export const getCascaderMoreParent = (node: CascaderNode): string | null =>
  isCascaderMoreNode(node) ? node.value.slice(CASCADER_MORE_PREFIX.length) : null;

/** 两种输入形状归一化为同一个索引。环防护深度；重复 value 先到者得 */
export const buildCascaderIndex = <T = unknown>(
  items: readonly CascaderNode<T>[] | undefined,
  getParent?: (node: CascaderNode<T>) => string | null | undefined,
): CascaderIndex<T> => {
  const byValue = new Map<string, CascaderNode<T>>();
  const childrenOf = new Map<string, CascaderNode<T>[]>();
  const parentOf = new Map<string, string | null>();
  const depthOf = new Map<string, number>();
  const all: CascaderNode<T>[] = [];

  const push = (parentKey: string, node: CascaderNode<T>) => {
    const bucket = childrenOf.get(parentKey);
    if (bucket) bucket.push(node);
    else childrenOf.set(parentKey, [node]);
  };

  const register = (node: CascaderNode<T>, parent: string | null, depth: number) => {
    if (node == null || byValue.has(node.value)) return;
    byValue.set(node.value, node);
    parentOf.set(node.value, parent);
    depthOf.set(node.value, depth);
    all.push(node);
    push(parent ?? CASCADER_ROOT_KEY, node);
  };

  if (getParent) {
    rewireFlatAdjacency(items, getParent, all, { byValue, childrenOf, parentOf, depthOf, push });
  } else {
    const walk = (
      nodes: readonly CascaderNode<T>[] | undefined,
      parent: string | null,
      depth: number,
    ) => {
      for (const node of nodes ?? []) {
        if (node == null || byValue.has(node.value)) continue;
        register(node, parent, depth);
        if (node.children?.length) walk(node.children, node.value, depth + 1);
      }
    };
    walk(items, null, 0);
  }

  return {
    byValue,
    childrenOf,
    parentOf,
    depthOf,
    roots: childrenOf.get(CASCADER_ROOT_KEY) ?? [],
    all,
  };
};

/** 扁平邻接数据的重连：先全部挂到根层，再按 getParent 指针搬回真正的父节点下 */
const rewireFlatAdjacency = <T>(
  items: readonly CascaderNode<T>[] | undefined,
  getParent: (node: CascaderNode<T>) => string | null | undefined,
  all: CascaderNode<T>[],
  maps: {
    byValue: Map<string, CascaderNode<T>>;
    childrenOf: Map<string, CascaderNode<T>[]>;
    parentOf: Map<string, string | null>;
    depthOf: Map<string, number>;
    push: (parentKey: string, node: CascaderNode<T>) => void;
  },
) => {
  const registerFlat = (node: CascaderNode<T>) => {
    if (node == null || maps.byValue.has(node.value)) return;
    maps.byValue.set(node.value, node);
    maps.parentOf.set(node.value, null);
    maps.depthOf.set(node.value, 0);
    all.push(node);
    maps.push(CASCADER_ROOT_KEY, node);
  };
  const rewireOne = (node: CascaderNode<T>) => {
    const raw = getParent(node);
    const parent = raw != null && maps.byValue.has(raw) ? raw : null;
    maps.parentOf.set(node.value, parent);
    const bucket = maps.childrenOf.get(CASCADER_ROOT_KEY);
    if (parent == null || !bucket?.includes(node)) return;
    bucket.splice(bucket.indexOf(node), 1);
    maps.push(parent, node);
  };
  for (const node of items ?? []) registerFlat(node);
  for (const node of all) rewireOne(node);
  for (const node of all) maps.depthOf.set(node.value, chainDepth(maps.parentOf, node.value));
};

/** 沿 parentOf 上溯的深度，环防护 */
const chainDepth = (parentOf: Map<string, string | null>, value: string): number => {
  let depth = 0;
  let cursor = parentOf.get(value) ?? null;
  const seen = new Set<string>([value]);
  while (cursor != null && !seen.has(cursor)) {
    seen.add(cursor);
    depth += 1;
    cursor = parentOf.get(cursor) ?? null;
  }
  return depth;
};

/**
 * 把已加载的异步页合并进静态索引。
 * 静态 items 优先；页数据只补充尚未出现的节点。copy-on-write：只有拿到新页的层级才换新数组。
 */
export const mergeCascaderIndex = <T = unknown>(
  base: CascaderIndex<T>,
  pages: ReadonlyMap<string, readonly CascaderNode<T>[]>,
): CascaderIndex<T> => {
  if (pages.size === 0) return base;

  const byValue = new Map(base.byValue);
  const childrenOf = new Map(base.childrenOf);
  const parentOf = new Map(base.parentOf);
  const depthOf = new Map(base.depthOf);
  const copied = new Set<string>();

  const append = (parentKey: string, node: CascaderNode<T>) => {
    let bucket = childrenOf.get(parentKey);
    if (!copied.has(parentKey)) {
      bucket = bucket ? bucket.slice() : [];
      childrenOf.set(parentKey, bucket);
      copied.add(parentKey);
    }
    bucket!.push(node);
  };

  const insert = (parentKey: string, nodes: readonly CascaderNode<T>[]) => {
    for (const node of nodes) {
      if (node == null || byValue.has(node.value)) continue;
      byValue.set(node.value, node);
      parentOf.set(node.value, parentKey === CASCADER_ROOT_KEY ? null : parentKey);
      append(parentKey, node);
      if (node.children?.length) insert(node.value, node.children);
    }
  };

  for (const [parentKey, nodes] of pages) insert(parentKey, nodes);

  for (const value of byValue.keys()) {
    if (!depthOf.has(value)) depthOf.set(value, chainDepth(parentOf, value));
  }

  const roots = childrenOf.get(CASCADER_ROOT_KEY) ?? [];
  const all = rebuildDepthFirstAll(byValue, childrenOf, roots);
  return { byValue, childrenOf, parentOf, depthOf, roots, all };
};

/** 深度优先重建全节点序列：根层起走一遍，漏网节点（环或孤儿）追加在末尾 */
const rebuildDepthFirstAll = <T>(
  byValue: ReadonlyMap<string, CascaderNode<T>>,
  childrenOf: ReadonlyMap<string, CascaderNode<T>[]>,
  roots: readonly CascaderNode<T>[],
): CascaderNode<T>[] => {
  const all: CascaderNode<T>[] = [];
  const visited = new Set<string>();
  const walk = (nodes: readonly CascaderNode<T>[]) => {
    for (const node of nodes) {
      if (visited.has(node.value)) continue;
      visited.add(node.value);
      all.push(node);
      const children = childrenOf.get(node.value);
      if (children?.length) walk(children);
    }
  };
  walk(roots);
  for (const [value, node] of byValue) {
    if (!visited.has(value)) all.push(node);
  }
  return all;
};

/** 某层的子节点；parent 为空时取根层 */
export const getCascaderChildren = <T>(
  index: CascaderIndex<T>,
  parent?: string | null,
): CascaderNode<T>[] => index.childrenOf.get(parent ?? CASCADER_ROOT_KEY) ?? [];

/** 分支判定：有已知子节点，或声明了 hasChildren 的未加载层 */
export const isCascaderBranch = <T>(index: CascaderIndex<T>, node: CascaderNode<T>): boolean => {
  if (node.hasChildren) return true;
  return (index.childrenOf.get(node.value)?.length ?? 0) > 0;
};

/** 行尾计数：显式 count 优先于树内已知子节点数 */
export const getCascaderCount = <T>(index: CascaderIndex<T>, node: CascaderNode<T>): number => {
  if (typeof node.count === "number") return node.count;
  return index.childrenOf.get(node.value)?.length ?? 0;
};

/** 禁用判定：自身标记或任意祖先被禁用（禁用分支的整棵子树都不可选） */
export const isCascaderDisabled = <T>(index: CascaderIndex<T>, node: CascaderNode<T>): boolean => {
  if (node.disabled || index.byValue.get(node.value)?.disabled) return true;
  const seen = new Set<string>([node.value]);
  let cursor = index.parentOf.get(node.value) ?? null;
  while (cursor != null && !seen.has(cursor)) {
    seen.add(cursor);
    if (index.byValue.get(cursor)?.disabled) return true;
    cursor = parentOfSafe(index, cursor);
  }
  return false;
};

const parentOfSafe = <T>(index: CascaderIndex<T>, value: string): string | null =>
  index.parentOf.get(value) ?? null;

/** 是否允许被提交为选中值 */
export const isCascaderSelectable = <T>(
  index: CascaderIndex<T>,
  node: CascaderNode<T>,
  selectable: CascaderSelectable<T>,
): boolean => {
  if (isCascaderMoreNode(node as CascaderNode)) return false;
  if (isCascaderDisabled(index, node)) return false;
  if (typeof selectable === "function") return selectable(node);
  if (selectable === "any") return true;
  return !isCascaderBranch(index, node);
};

/** value 的祖先链，根在前；异步数据未就位时为空数组 */
export const getCascaderPath = <T>(
  index: CascaderIndex<T>,
  value: string | null | undefined,
): CascaderNode<T>[] => {
  if (value == null) return [];
  const chain: CascaderNode<T>[] = [];
  const seen = new Set<string>();
  let cursor: string | null | undefined = value;
  while (cursor != null && !seen.has(cursor)) {
    seen.add(cursor);
    const node = index.byValue.get(cursor);
    if (!node) break;
    chain.unshift(node);
    cursor = index.parentOf.get(cursor) ?? null;
  }
  return chain;
};

/** 收集 value 下全部已知节点（含自身），根在前；级联勾选向下扫用 */
export const collectCascaderSubtree = <T>(
  index: CascaderIndex<T>,
  value: string,
): CascaderNode<T>[] => {
  const root = index.byValue.get(value);
  if (!root) return [];
  const out: CascaderNode<T>[] = [];
  const seen = new Set<string>();
  const walk = (node: CascaderNode<T>) => {
    if (seen.has(node.value)) return;
    seen.add(node.value);
    out.push(node);
    for (const child of index.childrenOf.get(node.value) ?? []) walk(child);
  };
  walk(root);
  return out;
};
