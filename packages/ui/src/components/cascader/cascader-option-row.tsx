/**
 * Cascader 的选项行外壳：Base UI Item 的包装、分支点击接管与分页行三态。
 * 行内容 pieces 在 cascader-rows 中，多列回放行复用它们但不用本外壳。
 */
import { Combobox as BaseCombobox } from "@base-ui/react/combobox";
import { cn } from "@matt-ui/utils";
import { LoaderCircle } from "lucide-react";
import type { MouseEvent as ReactMouseEvent } from "react";
import { getCascaderMoreParent, isCascaderMoreNode } from "./cascader-core.js";
import { CascaderRowContent, type CascaderRowProps } from "./cascader-rows.js";
import type { CascaderRuntime } from "./cascader-runtime.js";
import type { CascaderNode } from "./cascader.types.js";
import { cascaderRowVariants } from "./cascader.variants.js";

interface VetoableEvent {
  preventBaseUIHandler?: () => void;
  preventDefault: () => void;
  stopPropagation: () => void;
}

/** 行层拦截：阻止底座把这次点击当作提交 */
const veto = (event: VetoableEvent) => {
  event.preventDefault();
  event.stopPropagation();
  event.preventBaseUIHandler?.();
};

/** 推进分页：错误态重试，空闲态取下一页 */
const advancePage = <T,>(node: CascaderNode<T>, runtime: CascaderRuntime<T>) => {
  const parent = getCascaderMoreParent(node as CascaderNode);
  if (!parent) return;
  const state = runtime.loader.loadStates.get(parent);
  if (state?.error) runtime.loader.retry(parent);
  else runtime.loader.loadMore(parent);
};

/** 分页行内容：加载中、失败重试与空闲三态 */
const MoreRowContent = <T,>({
  node,
  runtime,
}: {
  node: CascaderNode<T>;
  runtime: CascaderRuntime<T>;
}) => {
  const parent = getCascaderMoreParent(node as CascaderNode) ?? "";
  const state = runtime.loader.loadStates.get(parent);
  if (state?.loading) {
    return (
      <span className="flex items-center gap-2">
        <LoaderCircle
          aria-hidden="true"
          className="size-3.5 animate-spin motion-reduce:animate-none"
        />
        {runtime.labels.loadingMore}
      </span>
    );
  }
  if (state?.error) {
    return (
      <span className="flex items-center gap-2 text-destructive">
        {runtime.labels.error}·{runtime.labels.retry}
      </span>
    );
  }
  return <span>{runtime.labels.loadMore}</span>;
};

/** 树模式行的 aria 语义：层级、兄弟位次与展开态；非树模式全部缺省 */
const treeAriaProps = <T,>(
  runtime: CascaderRuntime<T>,
  branch: boolean,
  props: { depth?: number; expanded?: boolean; setSize?: number; posInSet?: number },
) => {
  if (runtime.mode !== "tree") return {};
  return {
    "aria-level": props.depth != null ? props.depth + 1 : undefined,
    "aria-setsize": props.setSize,
    "aria-posinset": props.posInSet,
    "aria-expanded": branch ? props.expanded === true : undefined,
  };
};

/** 行点击接管：禁用与分页行否决提交，不可选分支改写为导航或展开；叶子才放行给底座 */
const interceptRowClick = <T,>(
  event: ReactMouseEvent<HTMLElement> & VetoableEvent,
  runtime: CascaderRuntime<T>,
  node: CascaderNode<T>,
  state: { branch: boolean; selectable: boolean; disabled: boolean; more: boolean },
) => {
  if (state.disabled || state.more) {
    veto(event);
    if (state.more) advancePage(node, runtime);
    return;
  }
  if (state.branch && !state.selectable) {
    veto(event);
    if (runtime.mode === "tree") runtime.toggleExpanded(node.value);
    else runtime.navigate(node);
  }
};

/** drill/columns/tree 共用的选项行：包装 Item 并接管分支点击 */
export const CascaderOptionRow = <T,>({
  node,
  runtime,
  depth,
  expanded,
  setSize,
  posInSet,
  showPath,
}: CascaderRowProps<T>) => {
  const branch = runtime.isBranch(node);
  const selectable = runtime.checkSelectable(node);
  const disabled = runtime.isDisabled(node);
  const more = isCascaderMoreNode(node as CascaderNode);

  const handleClick = (event: ReactMouseEvent<HTMLElement> & VetoableEvent) =>
    interceptRowClick(event, runtime, node, { branch, selectable, disabled, more });

  const selected = runtime.selectedValues.includes(node.value);
  const indeterminate = !selected && runtime.indeterminate.has(node.value);

  if (more) {
    return (
      <BaseCombobox.Item
        value={node}
        className={cn(cascaderRowVariants(), "justify-center text-xs text-muted-foreground")}
      >
        <MoreRowContent node={node} runtime={runtime} />
      </BaseCombobox.Item>
    );
  }

  return (
    <BaseCombobox.Item
      value={node}
      disabled={disabled}
      onClick={handleClick}
      data-slot="cascader-item"
      data-indeterminate={indeterminate || undefined}
      {...treeAriaProps(runtime, branch, { depth, expanded, setSize, posInSet })}
      className={cn(cascaderRowVariants(), "group/row")}
    >
      <CascaderRowContent
        node={node}
        runtime={runtime}
        depth={depth}
        expanded={expanded}
        showPath={showPath}
      />
    </BaseCombobox.Item>
  );
};
