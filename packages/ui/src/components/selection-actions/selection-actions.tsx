"use client";

/**
 * SelectionActions：划词选中文本的 AI 浮动微编辑条，
 * 集成自然语言改写输入、格式切换钮、语气/翻译下拉子菜单、一键复制与溢出更多菜单。
 */
import { cn } from "@matt-ui/utils";
import { BookOpen, Wand2 } from "lucide-react";
import { useState, type FormEvent, type KeyboardEvent as ReactKeyboardEvent } from "react";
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
  SelectionActionsProps,
  SelectionActionsSurface,
} from "./selection-actions.types.js";
import { selectionActionsBarVariants } from "./selection-actions.variants.js";

const DEFAULT_ACTIONS: SelectionActionItem[] = [
  {
    id: "explain",
    label: "解释",
    icon: <BookOpen aria-hidden="true" className="size-3.5 opacity-70" />,
  },
  {
    id: "improve",
    label: "润色",
    icon: <Wand2 aria-hidden="true" className="size-3.5 opacity-70" />,
  },
];

interface UtilityGroupProps {
  showCopy: boolean;
  moreActions?: SelectionActionOption[];
  showDivider: boolean;
  loading: boolean;
  selectedText: string;
  surface: SelectionActionsSurface;
  onAction?: (actionId: string, selectedText: string) => void;
  onCopy?: (selectedText: string) => void;
}

const SelectionUtilityGroup = (p: UtilityGroupProps) => {
  const hasMore = Boolean(p.moreActions && p.moreActions.length > 0);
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
            onCopy={p.onCopy}
          />
        )}
        {hasMore && (
          <SelectionOverflowMenu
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
  actions: SelectionActionItem[];
  moreActions?: SelectionActionOption[];
  showInput: boolean;
  showCopy: boolean;
  loading: boolean;
  selectedText: string;
  surface: SelectionActionsSurface;
  onAction?: (actionId: string, selectedText: string) => void;
  onCopy?: (selectedText: string) => void;
}

const SelectionToolbarSections = (p: ToolbarSectionsProps) => {
  const hasFormat = Boolean(p.formatActions && p.formatActions.length > 0);
  const hasActions = p.actions.length > 0;
  return (
    <>
      {hasFormat && (
        <>
          {p.showInput && <SelectionDivider surface={p.surface} />}
          <SelectionActionGroup
            items={p.formatActions!}
            loading={p.loading}
            selectedText={p.selectedText}
            surface={p.surface}
            onAction={p.onAction}
          />
        </>
      )}
      {hasActions && (
        <>
          {(p.showInput || hasFormat) && <SelectionDivider surface={p.surface} />}
          <SelectionActionGroup
            items={p.actions}
            loading={p.loading}
            selectedText={p.selectedText}
            surface={p.surface}
            onAction={p.onAction}
          />
        </>
      )}
      <SelectionUtilityGroup
        showCopy={p.showCopy}
        moreActions={p.moreActions}
        showDivider={p.showInput || hasFormat || hasActions}
        loading={p.loading}
        selectedText={p.selectedText}
        surface={p.surface}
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
    actions = DEFAULT_ACTIONS,
    moreActions,
    showInput = true,
    showCopy = false,
    placeholder = "描述修改意图…",
    surface = "card",
    loading = false,
    onAction,
    onSubmitInstruction,
    onCopy,
    className,
    ...rest
  } = props;
  return {
    selectedText,
    formatActions,
    actions,
    moreActions,
    showInput,
    showCopy,
    placeholder,
    surface,
    loading,
    onAction,
    onSubmitInstruction,
    onCopy,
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

export const SelectionActions = (props: SelectionActionsProps) => {
  const o = extractSelectionOpts(props);
  const [instruction, setInstruction] = useState("");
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
      aria-label="选中文本智能操作"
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
          loading={o.loading}
          surface={o.surface}
          onChange={setInstruction}
          onSubmit={handleSubmit}
        />
      )}
      <SelectionToolbarSections {...o} />
    </div>
  );
};
