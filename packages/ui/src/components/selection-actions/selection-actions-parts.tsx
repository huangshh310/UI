"use client";

/**
 * SelectionActions 内部子部件：行内指令表单、复制反馈钮与分组动作按钮。
 */
import { cn } from "@matt-ui/utils";
import { ArrowUp, Check, Copy, Loader2, Sparkles } from "lucide-react";
import { Fragment, useEffect, useRef, useState, type FormEvent } from "react";
import { SelectionDropdownButton } from "./selection-actions-menu.js";
import type { SelectionActionItem, SelectionActionsSurface } from "./selection-actions.types.js";
import {
  SELECTION_ACTIONS_FOCUS_RING,
  selectionActionsButtonVariants,
  selectionActionsSubmitVariants,
} from "./selection-actions.variants.js";

export const SelectionDivider = ({ surface }: { surface: SelectionActionsSurface }) => (
  <span
    aria-hidden="true"
    className={cn(
      "mx-0.5 h-4 w-px shrink-0",
      surface === "obsidian" ? "bg-white/14" : "bg-border/90 dark:bg-white/12",
    )}
  />
);

const SelectionLeadingIcon = ({
  loading,
  surface,
}: {
  loading: boolean;
  surface: SelectionActionsSurface;
}) => {
  const cls = cn(
    "size-3.5 shrink-0",
    surface === "obsidian" ? "text-zinc-400" : "text-muted-foreground",
  );
  if (loading) return <Loader2 aria-hidden="true" className={cn(cls, "animate-spin")} />;
  return <Sparkles aria-hidden="true" className={cls} />;
};

interface SelectionFormProps {
  value: string;
  placeholder: string;
  submitLabel: string;
  loading: boolean;
  surface: SelectionActionsSurface;
  onChange: (next: string) => void;
  onSubmit: (event: FormEvent) => void;
}

export const SelectionInstructionForm = (p: SelectionFormProps) => {
  const canSubmit = !p.loading && Boolean(p.value.trim());
  const inputTone =
    p.surface === "obsidian"
      ? "text-zinc-100 placeholder:text-zinc-400"
      : "text-foreground placeholder:text-muted-foreground";
  return (
    <form
      data-slot="selection-actions-form"
      onSubmit={p.onSubmit}
      className="flex min-w-0 items-center gap-1.5 pl-0.5"
    >
      <SelectionLeadingIcon loading={p.loading} surface={p.surface} />
      <input
        type="text"
        value={p.value}
        onChange={(e) => p.onChange(e.target.value)}
        disabled={p.loading}
        placeholder={p.placeholder}
        aria-label={p.placeholder}
        className={cn(
          "h-7 w-28 min-w-0 border-0 bg-transparent font-sans text-xs outline-none sm:w-36",
          inputTone,
        )}
      />
      <button
        type="submit"
        disabled={!canSubmit}
        aria-label={p.submitLabel}
        className={cn(
          selectionActionsSubmitVariants({ surface: p.surface }),
          SELECTION_ACTIONS_FOCUS_RING,
        )}
      >
        <ArrowUp aria-hidden="true" className="size-3.5" />
      </button>
    </form>
  );
};

/** 复制成功的短暂反馈：flash 后 1.2s 自动复位，卸载时清理计时器 */
const useCopiedFlash = () => {
  const [copied, setCopied] = useState(false);
  const timerRef = useRef<number | null>(null);
  useEffect(
    () => () => {
      if (timerRef.current !== null) window.clearTimeout(timerRef.current);
    },
    [],
  );
  const flash = () => {
    setCopied(true);
    if (timerRef.current !== null) window.clearTimeout(timerRef.current);
    timerRef.current = window.setTimeout(() => setCopied(false), 1200);
  };
  return [copied, flash] as const;
};

export const SelectionCopyButton = ({
  selectedText,
  disabled,
  surface,
  copyLabel,
  copiedLabel,
  onCopy,
}: {
  selectedText: string;
  disabled: boolean;
  surface: SelectionActionsSurface;
  copyLabel: string;
  copiedLabel: string;
  onCopy?: (selectedText: string) => void;
}) => {
  const [copied, flash] = useCopiedFlash();
  const handleCopy = () => {
    if (disabled) return;
    navigator.clipboard?.writeText(selectedText).catch(() => {});
    onCopy?.(selectedText);
    flash();
  };

  return (
    <button
      type="button"
      disabled={disabled}
      aria-label={copied ? copiedLabel : copyLabel}
      title={copied ? copiedLabel : copyLabel}
      onMouseDown={(e) => e.preventDefault()}
      onClick={handleCopy}
      className={cn(
        selectionActionsButtonVariants({ surface, iconOnly: true }),
        SELECTION_ACTIONS_FOCUS_RING,
      )}
    >
      {copied ? (
        <Check aria-hidden="true" className="size-3.5 text-success" />
      ) : (
        <Copy aria-hidden="true" className="size-3.5 opacity-75" />
      )}
    </button>
  );
};

interface SingleActionProps {
  item: SelectionActionItem;
  loading: boolean;
  selectedText: string;
  surface: SelectionActionsSurface;
  onAction?: (actionId: string, selectedText: string) => void;
}

const ActionLabelContent = ({
  item,
  surface,
}: {
  item: SelectionActionItem;
  surface: SelectionActionsSurface;
}) => {
  if (item.iconOnly) return null;
  const kbdTone = surface === "obsidian" ? "text-zinc-400" : "text-muted-foreground";
  return (
    <>
      <span>{item.label}</span>
      {item.shortcut && (
        <kbd aria-hidden="true" className={cn("hidden font-mono text-[10px] sm:inline", kbdTone)}>
          {item.shortcut}
        </kbd>
      )}
    </>
  );
};

const SingleActionButton = (p: SingleActionProps) => {
  const { item } = p;
  const disabled = p.loading || Boolean(item.disabled);
  if (item.children?.length) {
    return (
      <SelectionDropdownButton
        label={item.label}
        icon={item.icon}
        iconOnly={item.iconOnly}
        options={item.children}
        disabled={disabled}
        selectedText={p.selectedText}
        surface={p.surface}
        onSelect={p.onAction}
      />
    );
  }
  const cls = cn(
    selectionActionsButtonVariants({
      surface: p.surface,
      iconOnly: Boolean(item.iconOnly),
      active: Boolean(item.active),
    }),
    SELECTION_ACTIONS_FOCUS_RING,
  );
  return (
    <button
      type="button"
      disabled={disabled}
      aria-pressed={item.active}
      aria-label={item.iconOnly ? item.label : undefined}
      title={item.iconOnly ? item.label : undefined}
      onMouseDown={(e) => e.preventDefault()}
      onClick={() => p.onAction?.(item.id, p.selectedText)}
      className={cls}
    >
      {item.icon}
      <ActionLabelContent item={item} surface={p.surface} />
    </button>
  );
};

interface ActionGroupProps {
  items: SelectionActionItem[];
  loading: boolean;
  selectedText: string;
  surface: SelectionActionsSurface;
  onAction?: (actionId: string, selectedText: string) => void;
}

export const SelectionActionGroup = (p: ActionGroupProps) => (
  <div className="flex items-center gap-0.5">
    {p.items.map((item) => (
      <Fragment key={item.id}>
        {item.separatorBefore && <SelectionDivider surface={p.surface} />}
        <SingleActionButton
          item={item}
          loading={p.loading}
          selectedText={p.selectedText}
          surface={p.surface}
          onAction={p.onAction}
        />
      </Fragment>
    ))}
  </div>
);
