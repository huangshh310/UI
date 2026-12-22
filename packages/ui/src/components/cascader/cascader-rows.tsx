/**
 * Cascader 的行渲染：选项行、多选勾选、树模式展开器、分支尾缀、命中高亮与路径标注。
 * 分支行的点击在 React 层否决（preventBaseUIHandler）并改写为导航，叶子才走提交。
 */
import { Combobox as BaseCombobox } from "@base-ui/react/combobox";
import { cn } from "@matt-ui/utils";
import { Check, ChevronRight, LoaderCircle, Minus, RotateCw } from "lucide-react";
import type { MouseEvent as ReactMouseEvent } from "react";
import { getCascaderCount } from "./cascader-core.js";
import { CascaderHighlight, CascaderRowPath } from "./cascader-row-text.js";
import type { CascaderRuntime } from "./cascader-runtime.js";
import type { CascaderNode } from "./cascader.types.js";
import { cascaderDotVariants } from "./cascader.variants.js";

interface VetoableEvent {
  preventBaseUIHandler?: () => void;
  stopPropagation: () => void;
}

const vetoCommit = (event: VetoableEvent) => {
  event.preventBaseUIHandler?.();
};

/** 多选勾选框：读取行的 data-selected / data-indeterminate 上色 */
export const CascaderCheckbox = ({ indeterminate }: { indeterminate: boolean }) => (
  <span
    data-slot="cascader-item-checkbox"
    aria-hidden="true"
    className="inline-flex size-4 shrink-0 items-center justify-center rounded-[4px] border border-solid border-input bg-transparent transition-colors duration-(--ui-duration-instant) group-data-selected/row:border-primary group-data-selected/row:bg-primary group-data-selected/row:text-primary-foreground group-data-indeterminate/row:border-primary group-data-indeterminate/row:bg-primary group-data-indeterminate/row:text-primary-foreground"
  >
    {indeterminate ? (
      <Minus aria-hidden="true" className="size-3 stroke-[2.75]" />
    ) : (
      <Check
        aria-hidden="true"
        className="size-3 stroke-[2.75] opacity-0 group-data-selected/row:opacity-100"
      />
    )}
  </span>
);

/** 行首状态圆点或自定义图标 */
const RowLeading = <T,>({ node }: { node: CascaderNode<T> }) => {
  if (node.icon) {
    return (
      <span
        aria-hidden="true"
        className="inline-flex size-4 shrink-0 items-center justify-center text-muted-foreground group-data-highlighted/row:text-foreground"
      >
        {node.icon}
      </span>
    );
  }
  if (node.dot) {
    return <span aria-hidden="true" className={cascaderDotVariants({ dot: node.dot })} />;
  }
  return null;
};

interface RowPartProps<T> {
  node: CascaderNode<T>;
  runtime: CascaderRuntime<T>;
  branch: boolean;
}

/** 叶子行的选中勾；多选模式由行首复选框承担，这里不渲染。
 *  replay 行（多列回放列）不是底座的 Item，ItemIndicator 没有上下文，改用数据态直渲 */
const LeafIndicator = <T,>({
  runtime,
  replaySelected,
}: {
  runtime: CascaderRuntime<T>;
  replaySelected?: boolean;
}) => {
  if (runtime.multiple) return null;
  if (replaySelected != null) {
    return replaySelected ? (
      <Check
        aria-hidden="true"
        className="inline-flex size-3.5 shrink-0 stroke-[2.25] text-foreground"
      />
    ) : null;
  }
  return (
    <BaseCombobox.ItemIndicator className="inline-flex shrink-0 text-foreground">
      <Check aria-hidden="true" className="size-3.5 stroke-[2.25]" />
    </BaseCombobox.ItemIndicator>
  );
};

/** 分支行尾的 chevron：独立的导航点击目标，键盘路径由层级键承担 */
const BranchChevron = <T,>({
  node,
  runtime,
}: {
  node: CascaderNode<T>;
  runtime: CascaderRuntime<T>;
}) => {
  const handleChevronClick = (event: ReactMouseEvent<HTMLElement>) => {
    event.stopPropagation();
    vetoCommit(event);
    if (runtime.isDisabled(node)) return;
    runtime.navigate(node);
  };
  return (
    // oxlint-disable-next-line jsx-a11y/no-static-element-interactions, jsx-a11y/click-events-have-key-events -- 纯指示性导航目标；键盘路径由层级键承担
    <span
      data-slot="cascader-item-chevron"
      onClick={handleChevronClick}
      onMouseUp={(event) => {
        event.stopPropagation();
        vetoCommit(event);
      }}
      className="inline-flex size-4 cursor-pointer items-center justify-center rounded rtl:-scale-x-100"
    >
      <ChevronRight className="size-3.5" />
    </span>
  );
};

/** 分支尾缀：选中后代计数优先于子节点总数；chevron 是独立的导航目标 */
const RowTrailing = <T,>({
  node,
  runtime,
  branch,
  replaySelected,
}: RowPartProps<T> & {
  replaySelected?: boolean;
}) => {
  if (!branch) return <LeafIndicator runtime={runtime} replaySelected={replaySelected} />;
  const count = getCascaderCount(runtime.index, node);
  const selectedDescendants = runtime.selectedDescendants.get(node.value) ?? 0;
  const shown = runtime.multiple && selectedDescendants > 0 ? selectedDescendants : count;

  return (
    <span
      aria-hidden="true"
      className="ms-auto flex shrink-0 items-center gap-1 text-xs text-muted-foreground tabular-nums"
    >
      {shown > 0 && (
        <span data-selected-count={runtime.multiple && selectedDescendants > 0 ? "" : undefined}>
          {runtime.labels.itemCount(shown)}
        </span>
      )}
      {runtime.mode !== "tree" && <BranchChevron node={node} runtime={runtime} />}
    </span>
  );
};

/** 展开器图标的三态：加载中转圈、失败态重试、空闲态方向箭头 */
const ExpanderIcon = ({
  loading,
  error,
  expanded,
}: {
  loading: boolean;
  error: boolean;
  expanded: boolean;
}) => {
  if (loading)
    return (
      <LoaderCircle aria-hidden="true" className="size-4 animate-spin motion-reduce:animate-none" />
    );
  if (error) return <RotateCw aria-hidden="true" className="size-4" />;
  return (
    <ChevronRight
      aria-hidden="true"
      className={cn(
        "size-4 transition-transform duration-(--ui-duration-fast)",
        expanded ? "rotate-90" : "rtl:-scale-x-100",
      )}
    />
  );
};

/** 树模式展开器：行首的展开/收起目标；加载中与失败态替换图标 */
const TreeExpander = <T,>({ node, runtime, expanded }: RowPartProps<T> & { expanded: boolean }) => {
  const loadState = runtime.loader.loadStates.get(node.value);
  const disabled = runtime.isDisabled(node);

  const handleClick = (event: ReactMouseEvent<HTMLElement>) => {
    event.stopPropagation();
    vetoCommit(event);
    if (loadState?.error) {
      runtime.loader.retry(node.value);
      return;
    }
    if (disabled && !expanded) return;
    runtime.toggleExpanded(node.value);
  };

  return (
    // oxlint-disable-next-line jsx-a11y/no-static-element-interactions, jsx-a11y/click-events-have-key-events -- 纯指示性展开目标；键盘路径由树模式层级键承担
    <span
      data-slot="cascader-item-expander"
      aria-hidden="true"
      data-state={loadState?.error ? "error" : loadState?.loading ? "loading" : "idle"}
      onClick={handleClick}
      onMouseUp={(event) => {
        event.stopPropagation();
        vetoCommit(event);
      }}
      className={cn(
        "-ms-0.5 inline-flex size-4 shrink-0 cursor-pointer items-center justify-center rounded",
        loadState?.error ? "text-destructive" : "text-muted-foreground",
      )}
    >
      <ExpanderIcon
        loading={loadState?.loading === true}
        error={loadState?.error === true}
        expanded={expanded}
      />
    </span>
  );
};

export interface CascaderRowProps<T> {
  node: CascaderNode<T>;
  runtime: CascaderRuntime<T>;
  /** 树模式行的缩进深度与展开状态 */
  depth?: number;
  expanded?: boolean;
  /** 树模式行的兄弟位次语义：aria-setsize / aria-posinset */
  setSize?: number;
  posInSet?: number;
  /** 搜索命中行：显示祖先路径标注 */
  showPath?: boolean;
  /** 回放行（多列回放列）：行不是底座 Item，选中勾等部件按数据态直渲 */
  replay?: boolean;
}

/** 树模式行首缩进区：分支给展开器，叶子给对位空白 */
const TreeIndent = <T,>({
  node,
  runtime,
  branch,
  depth,
  expanded,
}: RowPartProps<T> & { depth: number; expanded: boolean }) => (
  <span
    aria-hidden="true"
    className="inline-flex shrink-0 items-center"
    style={{ paddingInlineStart: depth * 14 }}
  >
    {branch ? (
      <TreeExpander node={node} runtime={runtime} branch={branch} expanded={expanded} />
    ) : (
      <span aria-hidden="true" className="-ms-0.5 inline-flex size-4 shrink-0" />
    )}
  </span>
);

/** 默认标签文本：命中高亮 + 可选描述行 */
const RowLabelText = <T,>({
  node,
  runtime,
}: {
  node: CascaderNode<T>;
  runtime: CascaderRuntime<T>;
}) => (
  <>
    <span className="w-full truncate text-start font-medium">
      <CascaderHighlight text={node.label} query={runtime.query} />
    </span>
    {node.description && (
      <span className="w-full truncate text-start text-xs text-muted-foreground">
        {node.description}
      </span>
    )}
  </>
);

/** 多选复选框的门控：仅多选且行可勾选时出现 */
const RowCheckbox = <T,>({
  runtime,
  selectable,
  indeterminate,
}: {
  runtime: CascaderRuntime<T>;
  selectable: boolean;
  indeterminate: boolean;
}) => (runtime.multiple && selectable ? <CascaderCheckbox indeterminate={indeterminate} /> : null);

/** 树缩进的门控：仅树模式出现 */
const TreeIndentGate = <T,>({
  node,
  runtime,
  branch,
  depth,
  expanded,
}: RowPartProps<T> & { depth: number; expanded: boolean }) =>
  runtime.mode === "tree" ? (
    <TreeIndent node={node} runtime={runtime} branch={branch} depth={depth} expanded={expanded} />
  ) : null;

/** 行尾徽标：没有就不占位 */
const RowBadge = ({ badge }: { badge?: string }) =>
  badge ? (
    <span className="shrink-0 font-mono text-[11px] text-muted-foreground tabular-nums">
      {badge}
    </span>
  ) : null;

/** 单行内容（不含 Item 外壳）：多列回放行也复用它 */
export const CascaderRowContent = <T,>({
  node,
  runtime,
  depth = 0,
  expanded = false,
  showPath = false,
  replay = false,
}: CascaderRowProps<T>) => {
  const branch = runtime.isBranch(node);
  const selectable = runtime.checkSelectable(node);
  const selected = runtime.selectedValues.includes(node.value);
  const indeterminate = !selected && runtime.indeterminate.has(node.value);
  const custom = runtime.renderLabel?.(node);

  return (
    <>
      <TreeIndentGate
        node={node}
        runtime={runtime}
        branch={branch}
        depth={depth}
        expanded={expanded}
      />
      <RowCheckbox runtime={runtime} selectable={selectable} indeterminate={indeterminate} />
      <RowLeading node={node} />
      <span className="flex min-w-0 flex-1 flex-col items-start gap-0.5">
        {custom ?? <RowLabelText node={node} runtime={runtime} />}
        {showPath ? <CascaderRowPath node={node} runtime={runtime} /> : null}
      </span>
      <RowBadge badge={node.badge} />
      <RowTrailing
        node={node}
        runtime={runtime}
        branch={branch}
        replaySelected={replay ? selected : undefined}
      />
    </>
  );
};
