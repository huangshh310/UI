/**
 * Cascader 的触发器表面：单选路径回显、多选芯片、清除按钮与展开手柄。
 * 整个表面就是底座的 Trigger——输入框在弹层内部时，Trigger 自动携带 combobox 角色，
 * 因此选中值必须渲染在它内部才能被读屏器当作字段的值读出。
 * 表面渲染为 div 以容纳芯片的移除按钮（按钮里套按钮是非法 HTML），焦点语义手工补齐。
 */
import { Combobox as BaseCombobox } from "@base-ui/react/combobox";
import { cn } from "@matt-ui/utils";
import { ChevronDown, X } from "lucide-react";
import { getCascaderPath } from "./cascader-core.js";
import { collapseCascaderPath } from "./cascader-search.js";
import type { CascaderRuntime } from "./cascader-runtime.js";
import type { CascaderNode } from "./cascader.types.js";
import {
  CASCADER_ACTION_BTN_CLASS,
  cascaderChipVariants,
  cascaderControlVariants,
} from "./cascader.variants.js";

/** 单选回显：完整路径折叠成分段，或仅叶子 */
const SingleValueText = <T,>({ runtime }: { runtime: CascaderRuntime<T> }) => {
  const first = runtime.selectedValues[0];
  if (first == null) {
    return (
      <span className="truncate text-muted-foreground">
        {runtime.props.placeholder ?? runtime.labels.placeholder}
      </span>
    );
  }
  if (runtime.props.display === "leaf") {
    return <span className="truncate font-medium">{runtime.resolveNode(first).label}</span>;
  }
  const chain = runtime.index.byValue.has(first)
    ? getCascaderPath(runtime.index, first)
    : [...(runtime.resolvedChains.get(first) ?? [])];
  const segments = collapseCascaderPath(chain, {
    maxSegments: runtime.props.maxSegments,
    collapse: runtime.props.collapse,
  });
  return (
    <span className="flex min-w-0 items-center gap-1 font-medium">
      {segments.map((segment, index) => (
        <span key={index} className="flex min-w-0 items-center gap-1">
          {index > 0 && (
            <span className="shrink-0 text-muted-foreground/70">
              {runtime.labels.pathSeparator}
            </span>
          )}
          {segment.type === "ellipsis" ? (
            <span className="shrink-0 text-muted-foreground">…</span>
          ) : (
            <span className="truncate">{segment.node.label}</span>
          )}
        </span>
      ))}
    </span>
  );
};

/** 一个可移除的选中芯片；移除键阻止冒泡，避免误触展开。
 *  移除走 commit 的切换路径：cascade 模式下连带子树扫出并调和祖先，
 *  不会在选中集里留下「父选子不选」的矛盾状态 */
const ValueChip = <T,>({
  node,
  runtime,
}: {
  node: CascaderNode<T>;
  runtime: CascaderRuntime<T>;
}) => (
  <span data-slot="cascader-chip" className={cascaderChipVariants()}>
    <span className="truncate">{node.label}</span>
    <button
      type="button"
      aria-label={runtime.labels.removeChip(node.label)}
      onClick={(event) => {
        event.stopPropagation();
        runtime.commit(node);
      }}
      onMouseDown={(event) => {
        event.preventDefault();
        event.stopPropagation();
      }}
      className="inline-flex size-3.5 shrink-0 cursor-pointer items-center justify-center rounded border-0 bg-transparent p-0 text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-ring"
    >
      <X aria-hidden="true" className="size-2.5 stroke-[2.5]" />
    </button>
  </span>
);

/** 芯片组容器：WAI-ARIA group 语义让 chipsLabel 可被暴露；fieldset 在触发器内会引入错误的表单联想 */
const ChipsGroup = ({ label, children }: { label: string; children: React.ReactNode }) => (
  // oxlint-disable-next-line jsx-a11y/prefer-tag-over-role -- group 语义；fieldset 在触发器内引入错误的表单联想与默认样式
  <span role="group" className="flex min-w-0 flex-wrap items-center gap-1" aria-label={label}>
    {children}
  </span>
);

/** 多选回显：芯片、计数或逗号列表 */
const MultiValueContent = <T,>({ runtime }: { runtime: CascaderRuntime<T> }) => {
  const count = runtime.selectedValues.length;
  if (count === 0) {
    return (
      <span className="truncate text-muted-foreground">
        {runtime.props.placeholder ?? runtime.labels.placeholder}
      </span>
    );
  }
  if (runtime.props.display === "count") {
    return <span className="truncate font-medium">{runtime.labels.selectedCount(count)}</span>;
  }
  const nodes = runtime.selectedValues.map((value) => runtime.resolveNode(value));
  if (runtime.props.chips === false) {
    return (
      <span className="truncate font-medium">
        {nodes.map((node) => node.label).join(runtime.labels.listSeparator)}
      </span>
    );
  }
  return (
    <ChipsGroup label={runtime.labels.chipsLabel}>
      {nodes.map((node) => (
        <ValueChip key={node.value} node={node} runtime={runtime} />
      ))}
    </ChipsGroup>
  );
};

/** 清除按钮：清空全部选中并播报；阻止冒泡避免误触展开 */
const ClearButton = <T,>({ runtime }: { runtime: CascaderRuntime<T> }) => {
  if (
    runtime.props.clearable === false ||
    runtime.selectedValues.length === 0 ||
    runtime.props.disabled
  )
    return null;
  return (
    <button
      type="button"
      aria-label={runtime.labels.clearLabel}
      onClick={(event) => {
        event.stopPropagation();
        runtime.setSelectedValues([]);
        runtime.emitSelection([], null, "clear");
      }}
      onMouseDown={(event) => {
        event.preventDefault();
        event.stopPropagation();
      }}
      className={CASCADER_ACTION_BTN_CLASS}
    >
      <X aria-hidden="true" className="size-3.5" />
    </button>
  );
};

/** 触发器表面整体：inline 模式不渲染 */
export const CascaderTriggerSurface = <T,>({ runtime }: { runtime: CascaderRuntime<T> }) => {
  if (runtime.props.inline) return null;
  const { disabled } = runtime.props;

  return (
    <BaseCombobox.Trigger
      render={<div />}
      nativeButton={false}
      tabIndex={disabled ? undefined : 0}
      aria-disabled={disabled || undefined}
      aria-label={runtime.props["aria-label"] ?? runtime.props.label}
      aria-describedby={
        runtime.props.error != null || runtime.props.hint != null ? runtime.feedbackId : undefined
      }
      data-slot="cascader-control"
      data-disabled={disabled || undefined}
      className={cn(
        cascaderControlVariants({
          variant: runtime.props.variant,
          size: runtime.props.size,
          radius: runtime.props.radius,
          invalid: Boolean(runtime.props.error),
        }),
        "cursor-pointer",
        runtime.props.className,
      )}
    >
      <span className="flex min-w-0 flex-1 items-center gap-1">
        {runtime.multiple ? (
          <MultiValueContent runtime={runtime} />
        ) : (
          <SingleValueText runtime={runtime} />
        )}
      </span>
      <span className="flex shrink-0 items-center gap-0.5">
        <ClearButton runtime={runtime} />
        <ChevronDown
          aria-hidden="true"
          className={cn(
            "size-3.5 text-muted-foreground transition-transform duration-(--ui-duration-fast)",
            runtime.open && "rotate-180",
          )}
        />
      </span>
    </BaseCombobox.Trigger>
  );
};
