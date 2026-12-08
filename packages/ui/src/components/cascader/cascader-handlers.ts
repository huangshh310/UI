/**
 * Cascader 与交互底座对接的事件处理：提交否决、开关、搜索输入。
 * 分支行的键盘提交（Enter）在这里兜底否决并改写为下钻；指针点击已在行层拦截。
 */
import { getCascaderMoreParent, getCascaderPath, isCascaderMoreNode } from "./cascader-core.js";
import { searchCascaderDeep } from "./cascader-search.js";
import type { CascaderRuntime } from "./cascader-runtime.js";
import type { CascaderNode } from "./cascader.types.js";

interface EventDetails {
  cancel: () => void;
  isCanceled?: boolean;
  reason?: string;
}

/** 键盘或行层漏网的分支/分页/禁用提交在这里否决；合法提交转发给 commit */
const vetoOrCommit = <T>(
  runtime: CascaderRuntime<T>,
  pressed: CascaderNode<T>,
  details: EventDetails,
  closeOnSelect: boolean,
) => {
  if (isCascaderMoreNode(pressed as CascaderNode)) {
    details.cancel();
    const parent = getCascaderMoreParent(pressed as CascaderNode);
    if (!parent) return;
    const state = runtime.loader.loadStates.get(parent);
    if (state?.error) runtime.loader.retry(parent);
    else runtime.loader.loadMore(parent);
    return;
  }
  if (runtime.isDisabled(pressed)) {
    details.cancel();
    return;
  }
  if (!runtime.checkSelectable(pressed) && runtime.isBranch(pressed)) {
    details.cancel();
    runtime.navigate(pressed);
    return;
  }
  if (!runtime.multiple && !closeOnSelect) details.cancel();
  runtime.commit(pressed);
};

/** Base UI 的选中变化：分辨按下的是哪一行，转发否决或提交 */
export const handleCascaderValueChange = <T>(
  runtime: CascaderRuntime<T>,
  closeOnSelect: boolean,
  next: CascaderNode<T> | CascaderNode<T>[] | null,
  details: EventDetails,
) => {
  const nodes = Array.isArray(next) ? next : next ? [next] : [];
  const before = new Set(runtime.selectedValues);

  // 清空：单选得到 null，多选得到空数组
  if (nodes.length === 0 && runtime.selectedValues.length > 0) {
    runtime.setSelectedValues([]);
    runtime.emitSelection([], null, "clear");
    return;
  }

  const added = nodes.find((node) => !before.has(node.value));
  const removedValue = runtime.multiple
    ? runtime.selectedValues.find((value) => !nodes.some((node) => node.value === value))
    : undefined;
  const pressed = added ?? (removedValue != null ? runtime.resolveNode(removedValue) : undefined);
  if (!pressed) return;
  vetoOrCommit(runtime, pressed, details, closeOnSelect);
};

/** 打开时按需导航到选中值所在层级，并播报根层 */
export const handleCascaderOpenChange = <T>(
  runtime: CascaderRuntime<T>,
  revealSelection: boolean,
  nextOpen: boolean,
  details?: EventDetails,
) => {
  if (details?.isCanceled) return;
  runtime.setOpen(nextOpen);
  if (!nextOpen) return;
  if (runtime.mode !== "tree") {
    runtime.announce(runtime.labels.rootAnnouncement(runtime.index.roots.length));
  }
  const first = runtime.selectedValues[0];
  if (!revealSelection || runtime.mode === "tree" || first == null) return;
  const chain = getCascaderPath(runtime.index, first);
  // 根层叶子的链长为 1，slice 出空路径回到根层；链为空说明异步数据未就位，保持现状
  if (chain.length > 0) runtime.setPath(chain.slice(0, -1).map((node) => node.value));
};

/** 搜索输入：更新查询词；deep/global 范围播报命中数 */
export const handleCascaderInputChange = <T>(
  runtime: CascaderRuntime<T>,
  searchScope: "level" | "deep" | "global",
  value: string,
) => {
  runtime.setQuery(value);
  if (!value.trim() || searchScope === "level") return;
  const within = searchScope === "deep" ? runtime.levelKey : null;
  const hits = searchCascaderDeep(runtime.index, value, { within });
  runtime.announce(runtime.labels.resultsAnnouncement(hits.length));
};
