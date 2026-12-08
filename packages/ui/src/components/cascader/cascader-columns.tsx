/* oxlint-disable jsx-a11y/prefer-tag-over-role -- 回放列与多列容器都是 WAI-ARIA group 语义；fieldset 会引入错误的表单联想与默认样式 */
/**
 * Cascader 的多列模式（Miller columns）：打开的层级路径并排成列。
 * 只有最深一列是真正的 listbox；回放列的行是普通按钮，点击分支在该深度重建路径。
 */
import { cn } from "@matt-ui/utils";
import type { MouseEvent as ReactMouseEvent } from "react";
import { getCascaderChildren } from "./cascader-core.js";
import { CascaderListBox } from "./cascader-panel.js";
import { CascaderRowContent } from "./cascader-rows.js";
import type { CascaderRuntime } from "./cascader-runtime.js";
import type { CascaderNode } from "./cascader.types.js";
import { CASCADER_LIST_HEIGHT_CLASS, cascaderTrailRowVariants } from "./cascader.variants.js";

/** 回放行的无障碍名：回放行不能携带 aria-selected，选中态写进名字里 */
const trailRowName = <T,>(
  runtime: CascaderRuntime<T>,
  node: CascaderNode<T>,
  branch: boolean,
  selected: boolean,
  indeterminate: boolean,
) =>
  [
    node.label,
    branch ? runtime.labels.branchAffordance : null,
    selected ? runtime.labels.selectedState : null,
    indeterminate ? runtime.labels.partiallySelectedState : null,
  ].filter(Boolean);

/** 回放列的分支点击：路径重建为「该列深度 + 此分支」而不是简单追加；异步层按需取数 */
const drillTrailAt = <T,>(runtime: CascaderRuntime<T>, node: CascaderNode<T>, depth: number) => {
  runtime.setPath([...runtime.path.slice(0, depth), node.value]);
  runtime.setQuery("");
  const unloaded = (runtime.index.childrenOf.get(node.value)?.length ?? 0) === 0;
  if (runtime.props.getChildren && unloaded) runtime.loader.requestLevel(node.value, node);
};

/** 回放列里的一行：普通按钮，叶子点击提交，分支点击在该深度重建路径 */
const TrailRow = <T,>({
  node,
  runtime,
  depth,
}: {
  node: CascaderNode<T>;
  runtime: CascaderRuntime<T>;
  depth: number;
}) => {
  const branch = runtime.isBranch(node);
  const disabled = runtime.isDisabled(node);
  const selected = runtime.selectedValues.includes(node.value);
  const indeterminate = !selected && runtime.indeterminate.has(node.value);
  const onOpenTrail = runtime.path[depth] === node.value;

  const handleClick = (event: ReactMouseEvent<HTMLElement>) => {
    event.preventDefault();
    if (disabled) return;
    if (branch) {
      drillTrailAt(runtime, node, depth);
      return;
    }
    if (runtime.checkSelectable(node)) runtime.commit(node);
  };

  const stateBits = trailRowName(runtime, node, branch, selected, indeterminate);

  return (
    <button
      type="button"
      tabIndex={-1}
      aria-disabled={disabled || undefined}
      aria-expanded={branch && onOpenTrail ? true : undefined}
      data-disabled={disabled || undefined}
      data-selected={selected || undefined}
      data-indeterminate={indeterminate || undefined}
      aria-label={stateBits.join("，")}
      onClick={handleClick}
      onMouseDown={(event) => event.preventDefault()}
      className={cn(
        cascaderTrailRowVariants(),
        "group/row",
        onOpenTrail && "bg-accent/70 text-accent-foreground",
      )}
    >
      <CascaderRowContent node={node} runtime={runtime} replay />
    </button>
  );
};

/** 一个回放列：某层的已加载节点，独立滚动 */
const TrailPane = <T,>({ runtime, depth }: { runtime: CascaderRuntime<T>; depth: number }) => {
  const parentKey = depth === 0 ? null : runtime.path[depth - 1]!;
  const nodes = getCascaderChildren(runtime.index, parentKey);
  return (
    <div
      data-slot="cascader-trail-pane"
      role="group"
      aria-label={
        parentKey ? runtime.index.byValue.get(parentKey)?.label : runtime.labels.rootLevel
      }
      className={cn(
        "w-44 shrink-0 overflow-y-auto overscroll-contain border-0 border-r border-solid border-border/60 p-1 dark:border-white/8",
        CASCADER_LIST_HEIGHT_CLASS,
      )}
    >
      {nodes.map((node) => (
        <TrailRow key={node.value} node={node} runtime={runtime} depth={depth} />
      ))}
    </div>
  );
};

/** 多列视图：回放列 + 最深活动列；搜索时退化为单列表 */
export const CascaderColumnsView = <T,>({ runtime }: { runtime: CascaderRuntime<T> }) => {
  if (runtime.searching) {
    return <CascaderListBox runtime={runtime} />;
  }
  return (
    <div
      data-slot="cascader-columns"
      role="group"
      aria-label={runtime.labels.columnsLabel}
      className="flex min-h-0 overflow-x-auto"
    >
      {runtime.path.map((_, depth) => (
        <TrailPane key={depth} runtime={runtime} depth={depth} />
      ))}
      <div data-slot="cascader-active-pane" className="w-44 min-w-0 shrink-0">
        <CascaderListBox runtime={runtime} />
      </div>
    </div>
  );
};
