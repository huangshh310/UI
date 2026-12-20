"use client";

/**
 * CommentsPanel 的组合状态：筛选与排序（受控 / 非受控）、派生的可见列表、动作与相对时间时钟。
 */
import { useEffect, useMemo, useState } from "react";
import { useCommentsPanelActions } from "./comments-panel.actions.js";
import type { CommentsPanelView } from "./comments-panel.model.js";
import type {
  CommentsPanelBaseProps,
  CommentsPanelComment,
  CommentsPanelFilter,
  CommentsPanelSort,
} from "./comments-panel.types.js";
import { countEdits, filterComments, sortComments } from "./comments-panel.utils.js";

export type CommentsPanelState = ReturnType<typeof useCommentsPanel>;

/** 受控优先；非受控时写入内部状态，两种模式都回调 onChange */
const useControllable = <T>(value: T | undefined, defaultValue: T, onChange?: (v: T) => void) => {
  const [inner, setInner] = useState(defaultValue);
  const set = (next: T) => {
    if (value === undefined) setInner(next);
    onChange?.(next);
  };
  return [value ?? inner, set] as const;
};

const useClock = () => {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    const timer = window.setInterval(() => setNow(Date.now()), 30_000);
    return () => window.clearInterval(timer);
  }, []);
  return now;
};

export const useCommentsPanel = (
  items: CommentsPanelComment[],
  props: CommentsPanelBaseProps,
  view: CommentsPanelView,
) => {
  const [filter, setFilter] = useControllable<CommentsPanelFilter>(
    props.filter,
    props.defaultFilter ?? "all",
    props.onFilterChange,
  );
  const [sort, setSort] = useControllable<CommentsPanelSort>(
    props.sort,
    props.defaultSort ?? "newest",
    props.onSortChange,
  );
  const visible = useMemo(
    () => sortComments(filterComments(items, filter), sort),
    [items, filter, sort],
  );
  const editCount = useMemo(() => countEdits(items), [items]);
  const actions = useCommentsPanelActions(props, view);

  return { visible, filter, setFilter, sort, setSort, editCount, now: useClock(), ...actions };
};
