/**
 * Cascader 的状态层：受控/非受控状态、索引构建、异步装配与播报。
 * 动作（导航、提交）是普通函数，在 cascader-actions 中按渲染期装配。
 */
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useCascaderAsync } from "./cascader-async.js";
import {
  CASCADER_ROOT_KEY,
  buildCascaderIndex,
  getCascaderChildren,
  mergeCascaderIndex,
} from "./cascader-core.js";
import { mergeCascaderLabels } from "./cascader-labels.js";
import type { CascaderNode, CascaderProps } from "./cascader.types.js";

/** 受控/非受控通用状态：controlled 为 undefined 时走内部状态 */
export const useControllable = <T>(
  controlled: T | undefined,
  fallback: T,
  onChange?: (next: T) => void,
): [T, (next: T) => void] => {
  const [inner, setInner] = useState(fallback);
  const value = controlled !== undefined ? controlled : inner;
  const set = useCallback(
    (next: T) => {
      if (controlled === undefined) setInner(next);
      onChange?.(next);
    },
    [controlled, onChange],
  );
  return [value, set];
};

/** 播报区：追加交替的不可见字符，保证相同文案连续两次也产生文本变化 */
export const useAnnouncement = (): [string, (text: string) => void] => {
  const [message, setMessage] = useState({ text: "", seed: 0 });
  const announce = useCallback((text: string) => {
    setMessage((prev) => ({ text, seed: prev.seed + 1 }));
  }, []);
  return [message.text + (message.seed % 2 === 0 ? "" : "⁠"), announce];
};

/** 受控选中值归一化为数组：单选 null 为空数组 */
const controlledValues = <T>(props: CascaderProps<T>): string[] | undefined => {
  if (props.value === undefined) return undefined;
  if (props.multiple) return props.value as string[];
  return props.value == null ? [] : [props.value as string];
};

/** 非受控初始选中值归一化为数组 */
const defaultValues = <T>(props: CascaderProps<T>): string[] => {
  if (props.multiple) return (props.defaultValue as string[]) ?? [];
  return props.defaultValue ? [props.defaultValue as string] : [];
};

/** 索引装配：静态 items 建一次，异步分页按身份合并 */
const useCascaderIndex = <T>(
  props: CascaderProps<T>,
  pages: Map<string, readonly CascaderNode<T>[]>,
) => {
  const baseIndex = useMemo(
    () => buildCascaderIndex(props.items, props.getParent),
    [props.items, props.getParent],
  );
  const index = useMemo(() => mergeCascaderIndex(baseIndex, pages), [baseIndex, pages]);
  return { baseIndex, index };
};

/** 全部受控/非受控状态对：开关、查询词、路径、展开集与选中值 */
const useCascaderControllables = <T>(props: CascaderProps<T>) => {
  const [open, setOpen] = useControllable(
    props.open,
    props.defaultOpen ?? false,
    props.onOpenChange,
  );
  const [query, setQuery] = useControllable(
    props.inputValue,
    props.defaultInputValue ?? "",
    props.onInputValueChange,
  );
  const [path, setPath] = useControllable(props.path, props.defaultPath ?? [], props.onPathChange);
  const [expandedArr, setExpandedArr] = useControllable(
    props.expanded,
    props.defaultExpanded ?? [],
    props.onExpandedChange,
  );
  const [selectedValues, setSelectedValues] = useControllable<string[]>(
    controlledValues(props),
    defaultValues(props),
    undefined,
  );
  const expanded = useMemo(() => new Set(expandedArr), [expandedArr]);
  return {
    open,
    setOpen,
    query,
    setQuery,
    path,
    setPath,
    expanded,
    expandedArr,
    setExpandedArr,
    selectedValues,
    setSelectedValues,
  };
};

/** 打开或 inline 常驻时加载根层（仅当根层也是异步的） */
const useRootLevelLoad = <T>(
  active: boolean,
  props: CascaderProps<T>,
  requestLevel: (key: string, node: null) => void,
) => {
  const { getChildren } = props;
  const itemCount = props.items?.length ?? 0;
  useEffect(() => {
    if (active && getChildren && itemCount === 0) requestLevel(CASCADER_ROOT_KEY, null);
  }, [active, getChildren, itemCount, requestLevel]);
};

/** 未加载选中值的路径解析：resolvePath 承诺的链按叶子 value 缓存，供回显与解析器使用 */
const useResolvedPaths = <T>(
  props: CascaderProps<T>,
  index: ReturnType<typeof buildCascaderIndex<T>>,
  selectedValues: readonly string[],
) => {
  const [chains, setChains] = useState<ReadonlyMap<string, readonly CascaderNode<T>[]>>(new Map());
  const requestedRef = useRef(new Set<string>());

  useEffect(() => {
    const resolvePath = props.resolvePath;
    if (!resolvePath) return;
    let cancelled = false;
    for (const value of selectedValues) {
      if (index.byValue.has(value) || requestedRef.current.has(value)) continue;
      requestedRef.current.add(value);
      resolvePath(value)
        .then((chain) => {
          if (cancelled || chain.length === 0) return;
          setChains((prev) => new Map(prev).set(value, chain));
        })
        .catch(() => {
          // 解析失败静默回落为裸 value 回显；重试机会留给下一次值变化
          requestedRef.current.delete(value);
        });
    }
    return () => {
      cancelled = true;
    };
  }, [props.resolvePath, selectedValues, index.byValue]);

  // 扁平节点查找表：解析器直接按 value 命中链上任意节点
  const nodes = useMemo(() => {
    const flat = new Map<string, CascaderNode<T>>();
    for (const chain of chains.values()) {
      for (const node of chain) flat.set(node.value, node);
    }
    return flat;
  }, [chains]);

  return { chains, nodes };
};

export const useCascaderController = <T = unknown>(props: CascaderProps<T>) => {
  const labels = useMemo(() => mergeCascaderLabels(props.labels), [props.labels]);
  const mode = props.mode ?? "drill";
  const multiple = props.multiple === true;
  const cascade = multiple === true && props.cascade === true;
  // 级联勾选的本质是分支可选：cascade 开启时默认 any，否则默认只选叶子
  const selectable = props.selectable ?? (cascade ? "any" : "leaf");
  const max = multiple ? props.max : undefined;

  const controllables = useCascaderControllables(props);
  const { path } = controllables;

  const active = controllables.open || props.inline === true;
  const loader = useCascaderAsync<T>({ getChildren: props.getChildren, active });
  const { baseIndex, index } = useCascaderIndex(
    props,
    loader.pages as Map<string, readonly CascaderNode<T>[]>,
  );

  const [announcement, announce] = useAnnouncement();
  const [highlighted, setHighlighted] = useState<CascaderNode<T> | undefined>(undefined);

  const levelKey = path.length > 0 ? path[path.length - 1]! : null;
  const asyncKey = levelKey ?? CASCADER_ROOT_KEY;
  const levelNodes = useMemo(() => getCascaderChildren(index, levelKey), [index, levelKey]);

  useRootLevelLoad(active, props, loader.requestLevel);

  const { chains: resolvedChains, nodes: resolvedNodes } = useResolvedPaths(
    props,
    index,
    controllables.selectedValues,
  );

  return {
    labels,
    mode,
    multiple,
    selectable,
    cascade,
    max,
    ...controllables,
    index,
    baseIndex,
    levelKey,
    asyncKey,
    levelNodes,
    loader,
    resolvedChains,
    resolvedNodes,
    announcement,
    announce,
    highlighted,
    setHighlighted,
    props,
  };
};
