/**
 * Cascader 的异步层级加载状态机。
 * 按层级键累积已加载分页；请求被取代、弹层关闭或组件卸载时中止。
 */
import { useCallback, useEffect, useRef, useState } from "react";
import type { CascaderLoadResult, CascaderNode } from "./cascader.types.js";

/** 一层的加载状态。刻意没有 idle 状态：「从未取过」用 Map 成员关系表达 */
export interface CascaderLevelLoad {
  loading: boolean;
  error: boolean;
  hasMore: boolean;
  cursor?: string;
}

interface AsyncProps<T> {
  getChildren?: (
    node: CascaderNode<T> | null,
    context: { signal: AbortSignal; cursor?: string; reason?: "level" | "more" | "retry" },
  ) => Promise<CascaderNode<T>[] | CascaderLoadResult<T>>;
  /** 弹层打开或 inline 常驻时为 true；转为 false 会中止进行中的请求 */
  active: boolean;
}

interface Inflight {
  controller: AbortController;
}

const normalizeResult = <T>(
  result: CascaderNode<T>[] | CascaderLoadResult<T>,
): CascaderLoadResult<T> =>
  Array.isArray(result)
    ? { items: result, hasMore: false }
    : {
        items: result.items,
        nextCursor: result.nextCursor,
        hasMore: result.hasMore ?? result.nextCursor != null,
      };

type Patch = (key: string, patch: Partial<CascaderLevelLoad>) => void;
type Append<T> = (key: string, items: readonly CascaderNode<T>[]) => void;

/** 发起一次加载：中止同键旧请求，成功后补页，失败后落 error 态 */
const fireLoad = <T>(args: {
  key: string;
  node: CascaderNode<T> | null;
  cursor: string | undefined;
  reason: "level" | "more" | "retry";
  getChildren: NonNullable<AsyncProps<T>["getChildren"]>;
  inflight: Map<string, Inflight>;
  nodes: Map<string, CascaderNode<T> | null>;
  patch: Patch;
  append: Append<T>;
}) => {
  const { key, node, cursor, reason, getChildren, inflight, nodes, patch, append } = args;
  inflight.get(key)?.controller.abort();
  const controller = new AbortController();
  const ticket: Inflight = { controller };
  inflight.set(key, ticket);
  nodes.set(key, node);
  patch(key, { loading: true, error: false });

  const settle = (fn: () => void) => {
    if (controller.signal.aborted || inflight.get(key) !== ticket) return;
    fn();
  };

  getChildren(node, { signal: controller.signal, cursor, reason })
    .then((result) =>
      settle(() => {
        const normalized = normalizeResult(result);
        append(key, normalized.items);
        patch(key, {
          loading: false,
          error: false,
          hasMore: normalized.hasMore ?? false,
          cursor: normalized.nextCursor,
        });
      }),
    )
    .catch(() => settle(() => patch(key, { loading: false, error: true })));
};

type FireFn<T> = (
  key: string,
  node: CascaderNode<T> | null,
  cursor: string | undefined,
  reason: "level" | "more" | "retry",
) => void;

/** 分页守卫：只在空闲且确实有下一页时发起 */
const loadMoreImpl = <T>(
  state: CascaderLevelLoad | undefined,
  fire: FireFn<T>,
  key: string,
  node: CascaderNode<T> | null,
) => {
  if (!state || state.loading || !state.hasMore) return;
  fire(key, node, state.cursor, "more");
};

/** 重试守卫：只在空闲时发起 */
const retryImpl = <T>(
  state: CascaderLevelLoad | undefined,
  fire: FireFn<T>,
  key: string,
  node: CascaderNode<T> | null,
) => {
  if (!state || state.loading) return;
  fire(key, node, state.cursor, "retry");
};

/** 中止全部进行中请求；返回是否清空了任何票据 */
const abortInflight = (inflight: { current: Map<string, Inflight> }) => {
  for (const ticket of inflight.current.values()) ticket.controller.abort();
  inflight.current.clear();
};

/** 弹层关闭时中止全部进行中的请求（分页缓存保留），卸载时也全部中止 */
const useInflightAbort = (inflight: { current: Map<string, Inflight> }, active: boolean) => {
  useEffect(() => {
    if (!active) abortInflight(inflight);
  }, [active, inflight]);

  useEffect(() => {
    const map = inflight.current;
    return () => {
      for (const ticket of map.values()) ticket.controller.abort();
    };
  }, [inflight]);
};

/** fire 与三个加载动作的装配：全部逻辑读 ref，引用永远稳定 */
const useLoadFire = <T>(
  getChildren: AsyncProps<T>["getChildren"],
  patch: Patch,
  append: Append<T>,
  loadStatesRef: { current: Map<string, CascaderLevelLoad> },
  inflight: { current: Map<string, Inflight> },
  nodes: { current: Map<string, CascaderNode<T> | null> },
) => {
  const fire = useCallback(
    (
      key: string,
      node: CascaderNode<T> | null,
      cursor: string | undefined,
      reason: "level" | "more" | "retry",
    ) => {
      if (!getChildren) return;
      fireLoad({
        key,
        node,
        cursor,
        reason,
        getChildren,
        inflight: inflight.current,
        nodes: nodes.current,
        patch,
        append,
      });
    },
    [getChildren, patch, append, inflight, nodes],
  );

  /** 请求某层首页；取过（无论成败）或进行中不重复发起，失败交给 retry */
  const requestLevel = useCallback(
    (key: string, node: CascaderNode<T> | null) => {
      if (loadStatesRef.current.has(key) || inflight.current.has(key)) return;
      fire(key, node, undefined, "level");
    },
    [fire, loadStatesRef, inflight],
  );

  const loadMore = useCallback(
    (key: string) =>
      loadMoreImpl(loadStatesRef.current.get(key), fire, key, nodes.current.get(key) ?? null),
    [fire, loadStatesRef, nodes],
  );

  const retry = useCallback(
    (key: string) =>
      retryImpl(loadStatesRef.current.get(key), fire, key, nodes.current.get(key) ?? null),
    [fire, loadStatesRef, nodes],
  );

  return { requestLevel, loadMore, retry };
};

export const useCascaderAsync = <T = unknown>({ getChildren, active }: AsyncProps<T>) => {
  const [pages, setPages] = useState<Map<string, readonly CascaderNode<T>[]>>(new Map());
  const [loadStates, setLoadStates] = useState<Map<string, CascaderLevelLoad>>(new Map());
  const inflight = useRef(new Map<string, Inflight>());
  const nodes = useRef(new Map<string, CascaderNode<T> | null>());
  const loadStatesRef = useRef(loadStates);
  useEffect(() => {
    loadStatesRef.current = loadStates;
  }, [loadStates]);

  const patch: Patch = useCallback((key, partial) => {
    setLoadStates((prev) => {
      const next = new Map(prev);
      next.set(key, { loading: false, error: false, hasMore: false, ...prev.get(key), ...partial });
      return next;
    });
  }, []);

  const append: Append<T> = useCallback((key, items) => {
    setPages((prev) => {
      const next = new Map(prev);
      next.set(key, [...(prev.get(key) ?? []), ...items]);
      return next;
    });
  }, []);

  const { requestLevel, loadMore, retry } = useLoadFire(
    getChildren,
    patch,
    append,
    loadStatesRef,
    inflight,
    nodes,
  );
  useInflightAbort(inflight, active);
  return { pages, loadStates, requestLevel, loadMore, retry };
};
