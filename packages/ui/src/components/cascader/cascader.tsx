"use client";

/**
 * Cascader：层级数据的分层选择器。
 * 下钻、多列、原地展开树三种布局；单选路径回显、多选芯片、级联勾选、
 * 异步层级加载、深度搜索、虚拟化长列表与页脚命令区。
 * 交互底座是 Base UI 的 Combobox：焦点永留搜索框，行高亮走 aria-activedescendant。
 */
import { Combobox as BaseCombobox } from "@base-ui/react/combobox";
import { cn } from "@matt-ui/utils";
import { useId, useRef } from "react";
import { buildCascaderActions, useDerivedRows } from "./cascader-actions.js";
import { CascaderColumnsView } from "./cascader-columns.js";
import { CascaderFooter } from "./cascader-footer.js";
import {
  handleCascaderInputChange,
  handleCascaderOpenChange,
  handleCascaderValueChange,
} from "./cascader-handlers.js";
import { CascaderListBox, CascaderPanelBody } from "./cascader-panel.js";
import type { CascaderRuntime } from "./cascader-runtime.js";
import { useCascaderController } from "./cascader-state.js";
import { CascaderTriggerSurface } from "./cascader-trigger.js";
import type { CascaderNode, CascaderProps } from "./cascader.types.js";
import { cascaderInlineVariants, cascaderPopupVariants } from "./cascader.variants.js";

/** 字段标签文本：required 带星号；没有标签不渲染 */
const CascaderLabelText = ({ label, required }: { label?: string; required?: boolean }) =>
  label ? (
    <span
      data-slot="cascader-label"
      className="text-[13px] font-medium tracking-tight text-foreground"
    >
      {label}
      {required && <span className="ml-0.5 text-destructive">*</span>}
    </span>
  ) : null;

/** 标签与帮助/错误文本：与 Combobox 一致的外层 chrome */
const CascaderChrome = ({ id, hint, error }: { id: string; hint?: string; error?: string }) => {
  if (error) {
    return (
      <p id={id} role="alert" className="m-0 text-xs text-destructive">
        {error}
      </p>
    );
  }
  if (hint) {
    return (
      <p id={id} className="m-0 text-xs text-muted-foreground">
        {hint}
      </p>
    );
  }
  return null;
};

/** 弹层或内嵌面板的出口 */
const CascaderSurface = <T,>({ runtime }: { runtime: CascaderRuntime<T> }) => {
  const footer = <CascaderFooter runtime={runtime} />;
  const listContent =
    runtime.mode === "columns" ? (
      <CascaderColumnsView runtime={runtime} />
    ) : (
      <CascaderListBox runtime={runtime} />
    );

  if (runtime.props.inline) {
    return (
      <div
        data-slot="cascader-inline"
        className={cn(cascaderInlineVariants({ radius: runtime.props.radius }), "w-full")}
      >
        <CascaderPanelBody runtime={runtime} footer={footer} listContent={listContent} />
      </div>
    );
  }
  return <CascaderFloatingPanel runtime={runtime} footer={footer} listContent={listContent} />;
};

/** 浮动弹层：磨砂面板 + 定位器 */
const CascaderFloatingPanel = <T,>({
  runtime,
  footer,
  listContent,
}: {
  runtime: CascaderRuntime<T>;
  footer: React.ReactNode;
  listContent: React.ReactNode;
}) => (
  <BaseCombobox.Portal>
    <BaseCombobox.Positioner
      side="bottom"
      align="start"
      sideOffset={6}
      className="z-(--ui-z-popover) outline-none"
    >
      <BaseCombobox.Popup
        data-slot="cascader-popup"
        aria-label={runtime.labels.panelLabel}
        className={cascaderPopupVariants({ radius: runtime.props.radius })}
      >
        <CascaderPanelBody runtime={runtime} footer={footer} listContent={listContent} />
      </BaseCombobox.Popup>
    </BaseCombobox.Positioner>
  </BaseCombobox.Portal>
);

/** 底座的受控值载荷：多选数组或单选节点，选中值始终由我们的状态层驱动 */
const valuePayloadOf = <T,>(
  multiple: boolean,
  selectedValues: readonly string[],
  resolveNode: (value: string) => CascaderNode<T>,
) => {
  if (multiple) return selectedValues.map(resolveNode);
  return selectedValues[0] != null ? resolveNode(selectedValues[0]) : null;
};

/** 交互底座的接线：选中值始终由我们的状态层驱动，底座只管高亮与键盘交互 */
const CascaderComboboxRoot = <T,>({
  props,
  runtime,
  items,
}: {
  props: CascaderProps<T>;
  runtime: CascaderRuntime<T>;
  items: readonly CascaderNode<T>[];
}) => {
  const multiple = props.multiple === true;
  const closeOnSelect = props.closeOnSelect ?? true;
  const revealSelection = props.revealSelection ?? true;
  const searchScope = props.searchScope ?? "level";
  const valuePayload = valuePayloadOf(multiple, runtime.selectedValues, runtime.resolveNode);

  return (
    <BaseCombobox.Root
      multiple={multiple}
      items={items}
      filter={null}
      value={valuePayload as never}
      isItemEqualToValue={(a, b) => a?.value === b?.value}
      itemToStringLabel={(node: CascaderNode<T>) => node.label}
      inputValue={runtime.query}
      open={props.inline ? true : runtime.open}
      inline={props.inline}
      virtualized={props.virtualized}
      name={props.name}
      disabled={props.disabled}
      required={props.required}
      autoHighlight={false}
      onValueChange={(next, details) =>
        handleCascaderValueChange(runtime, closeOnSelect, next as never, details as never)
      }
      onInputValueChange={(value) => handleCascaderInputChange(runtime, searchScope, value)}
      onOpenChange={(nextOpen, details) =>
        handleCascaderOpenChange(runtime, revealSelection, nextOpen, details as never)
      }
      onItemHighlighted={(node) => runtime.setHighlighted(node as CascaderNode<T> | undefined)}
    >
      <CascaderTriggerSurface runtime={runtime} />
      <CascaderSurface runtime={runtime} />
    </BaseCombobox.Root>
  );
};

export const Cascader = <T = unknown,>(props: CascaderProps<T>) => {
  const base = useCascaderController(props);
  const derived = useDerivedRows(base, props);
  const actions = buildCascaderActions(base, derived);
  // 根元素始终在正常 DOM 树里：弹层 portal 脱离树后，书写方向要从这里读
  const rootRef = useRef<HTMLDivElement | null>(null);
  const feedbackId = useId();
  const runtime: CascaderRuntime<T> = {
    ...base,
    ...actions,
    renderLabel: props.renderLabel,
    rootRef,
    feedbackId,
  };

  return (
    <div ref={rootRef} data-slot="cascader" className="flex w-full flex-col gap-1.5 font-sans">
      <CascaderLabelText label={props.label} required={props.required} />
      <CascaderComboboxRoot props={props} runtime={runtime} items={derived.listItems} />
      <CascaderChrome id={feedbackId} hint={props.hint} error={props.error} />
    </div>
  );
};
