"use client";

/**
 * SelectionActions：划词选中文本的 AI 浮动微编辑条，
 * 集成自然语言改写输入、格式切换钮、语气/翻译下拉子菜单、一键复制与溢出更多菜单。
 */
import { cn } from "@matt-ui/utils";
import { useMemo, useState, type FormEvent, type KeyboardEvent as ReactKeyboardEvent } from "react";
import { SelectionOverflowMenu } from "./selection-actions-menu.js";
import {
  SelectionActionGroup,
  SelectionCopyButton,
  SelectionDivider,
  SelectionInstructionForm,
} from "./selection-actions-parts.js";
import type {
  SelectionActionItem,
  SelectionActionOption,
  SelectionActionsLabels,
  SelectionActionsProps,
  SelectionActionsSurface,
} from "./selection-actions.types.js";
import {
  DEFAULT_SELECTION_ACTIONS_LABELS,
  SELECTION_ACTIONS_DEFAULT_PLACEHOLDER,
  selectionActionsBarVariants,
} from "./selection-actions.variants.js";

interface UtilityGroupProps {
  showCopy: boolean;
  moreActions?: SelectionActionOption[];
  showDivider: boolean;
  loading: boolean;
  selectedText: string;
  surface: SelectionActionsSurface;
  labels: SelectionActionsLabels;
  onAction?: (actionId: string, selectedText: string) => void;
  onCopy?: (selectedText: string) => void;
}

const SelectionUtilityGroup = (p: UtilityGroupProps) => {
  // 溢出菜单项同样是业务动作：未提供 onAction 时不渲染入口
  const hasMore = Boolean(p.onAction && p.moreActions && p.moreActions.length > 0);
  if (!p.showCopy && !hasMore) return null;
  return (
    <>
      {p.showDivider && <SelectionDivider surface={p.surface} />}
      <div className="flex items-center gap-0.5">
        {p.showCopy && (
          <SelectionCopyButton
            selectedText={p.selectedText}
            disabled={p.loading}
            surface={p.surface}
            copyLabel={p.labels.copy}
            copiedLabel={p.labels.copied}
            onCopy={p.onCopy}
          />
        )}
        {hasMore && (
          <SelectionOverflowMenu
            label={p.labels.more}
            options={p.moreActions!}
            loading={p.loading}
            selectedText={p.selectedText}
            surface={p.surface}
            onAction={p.onAction}
          />
        )}
      </div>
    </>
  );
};

interface ToolbarSectionsProps {
  formatActions?: SelectionActionItem[];
  actions?: SelectionActionItem[];
  moreActions?: SelectionActionOption[];
  showInput: boolean;
  showCopy: boolean;
  loading: boolean;
  selectedText: string;
  surface: SelectionActionsSurface;
  labels: SelectionActionsLabels;
  onAction?: (actionId: string, selectedText: string) => void;
  onCopy?: (selectedText: string) => void;
}

const SelectionActionSection = ({
  items,
  showDivider,
  loading,
  selectedText,
  surface,
  onAction,
}: {
  items?: SelectionActionItem[];
  showDivider: boolean;
  loading: boolean;
  selectedText: string;
  surface: SelectionActionsSurface;
  onAction?: (actionId: string, selectedText: string) => void;
}) => {
  if (!onAction || !items?.length) return null;
  return (
    <>
      {showDivider && <SelectionDivider surface={surface} />}
      <SelectionActionGroup
        items={items}
        loading={loading}
        selectedText={selectedText}
        surface={surface}
        onAction={onAction}
      />
    </>
  );
};

const SelectionToolbarSections = (p: ToolbarSectionsProps) => {
  const hasFormat = Boolean(p.onAction && p.formatActions?.length);
  const hasActions = Boolean(p.onAction && p.actions?.length);
  return (
    <>
      <SelectionActionSection
        items={p.formatActions}
        showDivider={p.showInput}
        loading={p.loading}
        selectedText={p.selectedText}
        surface={p.surface}
        onAction={p.onAction}
      />
      <SelectionActionSection
        items={p.actions}
        showDivider={p.showInput || hasFormat}
        loading={p.loading}
        selectedText={p.selectedText}
        surface={p.surface}
        onAction={p.onAction}
      />
      <SelectionUtilityGroup
        showCopy={p.showCopy}
        moreActions={p.moreActions}
        showDivider={p.showInput || hasFormat || hasActions}
        loading={p.loading}
        selectedText={p.selectedText}
        surface={p.surface}
        labels={p.labels}
        onAction={p.onAction}
        onCopy={p.onCopy}
      />
    </>
  );
};

const extractSelectionOpts = (props: SelectionActionsProps) => {
  const {
    selectedText = "",
    formatActions,
    actions,
    moreActions,
    showInput = true,
    showCopy = false,
    placeholder = SELECTION_ACTIONS_DEFAULT_PLACEHOLDER,
    instruction,
    defaultInstruction = "",
    onInstructionChange,
    surface = "card",
    loading = false,
    onAction,
    onSubmitInstruction,
    onCopy,
    labels,
    className,
    ...rest
  } = props;
  return {
    selectedText,
    formatActions,
    actions,
    moreActions,
    // 行内输入框的提交是业务动作：未提供 onSubmitInstruction 时不渲染
    showInput: showInput && Boolean(onSubmitInstruction),
    showCopy,
    placeholder,
    instruction,
    defaultInstruction,
    onInstructionChange,
    surface,
    loading,
    onAction,
    onSubmitInstruction,
    onCopy,
    labels,
    className,
    rest,
  };
};

const resolveToolbarNext = (key: string, idx: number, len: number): number | null => {
  if (key === "ArrowRight") return (idx + 1) % len;
  if (key === "ArrowLeft") return (idx - 1 + len) % len;
  if (key === "Home") return 0;
  if (key === "End") return len - 1;
  return null;
};

const handleToolbarKeyDown = (event: ReactKeyboardEvent<HTMLDivElement>) => {
  const target = event.target as HTMLElement | null;
  if (!target || target.tagName === "INPUT" || target.tagName === "TEXTAREA") return;
  const items = Array.from(
    event.currentTarget.querySelectorAll<HTMLElement>("button:not(:disabled)"),
  );
  const idx = items.indexOf(target);
  if (idx === -1) return;
  const next = resolveToolbarNext(event.key, idx, items.length);
  if (next === null) return;
  event.preventDefault();
  items[next]?.focus();
};

/** 行内指令输入值：受控时以 instruction 为准，非受控时内部维护 */
const useInstruction = ({
  instruction,
  defaultInstruction,
  onInstructionChange,
}: Pick<SelectionActionsProps, "instruction" | "defaultInstruction" | "onInstructionChange">) => {
  const [internal, setInternal] = useState(defaultInstruction ?? "");
  const controlled = instruction !== undefined;
  const value = instruction ?? internal;
  const setValue = (next: string) => {
    if (!controlled) setInternal(next);
    onInstructionChange?.(next);
  };
  return [value, setValue] as const;
};

export const SelectionActions = (props: SelectionActionsProps) => {
  const o = extractSelectionOpts(props);
  const labels = useMemo(() => ({ ...DEFAULT_SELECTION_ACTIONS_LABELS, ...o.labels }), [o.labels]);
  const [instruction, setInstruction] = useInstruction(o);
  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    const trimmed = instruction.trim();
    if (!trimmed || o.loading) return;
    o.onSubmitInstruction?.(trimmed, o.selectedText);
    setInstruction("");
  };

  return (
    <div
      role="toolbar"
      tabIndex={-1}
      aria-label={labels.toolbar}
      data-slot="selection-actions"
      data-surface={o.surface}
      data-loading={o.loading ? "true" : undefined}
      onKeyDown={(e) => {
        handleToolbarKeyDown(e);
        o.rest.onKeyDown?.(e);
      }}
      className={cn(selectionActionsBarVariants({ surface: o.surface }), o.className)}
      {...o.rest}
    >
      {o.showInput && (
        <SelectionInstructionForm
          value={instruction}
          placeholder={o.placeholder}
          submitLabel={labels.submit}
          loading={o.loading}
          surface={o.surface}
          onChange={setInstruction}
          onSubmit={handleSubmit}
        />
      )}
      <SelectionToolbarSections {...o} labels={labels} />
    </div>
  );
};
