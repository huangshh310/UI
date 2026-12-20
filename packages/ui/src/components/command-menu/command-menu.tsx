"use client";

/**
 * CommandMenu：基于 @ui-sdk/react（Dialog + Command）的单底座命令面板，
 * 支持弹窗与内嵌模式、Clean / Classic 双表面、分组检索、匹配高亮、AI 助手兜底与子页面栈。
 */
import { cn } from "@matt-ui/utils";
import { Command, CommandEmpty, CommandList } from "@ui-sdk/react/command";
import {
  Dialog,
  DialogBackdrop,
  DialogContent,
  DialogDescription,
  DialogTitle,
  DialogTrigger,
} from "@ui-sdk/react/dialog";
import { Search } from "lucide-react";
import { useMemo, type ComponentProps, type KeyboardEvent } from "react";
import {
  CommandFooterBar,
  CommandSearchBar,
  DEFAULT_COMMAND_MENU_LABELS,
} from "./command-menu-bars.js";
import { CommandPagesView } from "./command-menu-parts.js";
import {
  resolveMenuConfig,
  useCommandMenuState,
  useGlobalCommandShortcut,
} from "./command-menu.state.js";
import type {
  CommandMenuAssistantFallback,
  CommandMenuGroup,
  CommandMenuItem,
  CommandMenuLabels,
  CommandMenuProps,
  CommandMenuSurface,
} from "./command-menu.types.js";
import {
  commandMenuDialogVariants,
  commandMenuInlineVariants,
  commandMenuKbdVariants,
  commandMenuSurfaceVariants,
  commandMenuTriggerVariants,
} from "./command-menu.variants.js";

function nativeDivProps(props: CommandMenuProps): ComponentProps<"div"> {
  const {
    open: _open,
    defaultOpen: _defaultOpen,
    onOpenChange: _onOpenChange,
    query: _query,
    defaultQuery: _defaultQuery,
    onQueryChange: _onQueryChange,
    pages: _pages,
    defaultPages: _defaultPages,
    onPagesChange: _onPagesChange,
    inline: _inline,
    surface: _surface,
    triggerLabel: _triggerLabel,
    enableGlobalShortcut: _enableGlobalShortcut,
    shortcutKey: _shortcutKey,
    placeholder: _placeholder,
    title: _title,
    groups: _groups,
    emptyText: _emptyText,
    assistantFallback: _assistantFallback,
    size: _size,
    showFooter: _showFooter,
    labels: _labels,
    onSelect: _onSelect,
    className: _className,
    ...rest
  } = props;
  return rest;
}

interface CommandSurfaceBodyProps {
  title: string;
  placeholder: string;
  emptyText: string;
  labels: CommandMenuLabels;
  surface: CommandMenuSurface;
  inline: boolean;
  shortcutKey: string;
  showFooter: boolean;
  groups: CommandMenuGroup[];
  assistantFallback: CommandMenuAssistantFallback | null;
  query: string;
  pages: string[];
  lastRunLabel: string | null;
  onQueryChange: (next: string) => void;
  onPagesChange: (next: string[]) => void;
  onRun: (item: CommandMenuItem) => void;
  onRunFallback: (id: string, q: string, label: string) => void;
  onQuickKey: (e: KeyboardEvent<HTMLDivElement>) => void;
}

const CommandListSection = (p: CommandSurfaceBodyProps) => (
  <>
    <CommandSearchBar
      backLabel={p.labels.back}
      hasBack={p.pages.length > 0}
      inline={p.inline}
      onBack={() => p.onPagesChange(p.pages.slice(0, -1))}
      placeholder={p.placeholder}
      surface={p.surface}
      title={p.title}
    />
    <CommandList data-slot="command-menu-list" className="max-h-80 overflow-y-auto p-1.5">
      <CommandPagesView
        assistantFallback={p.assistantFallback}
        groups={p.groups}
        labels={p.labels}
        onRun={p.onRun}
        onRunFallback={p.onRunFallback}
        query={p.query}
        surface={p.surface}
      />
    </CommandList>
    {!p.assistantFallback || !p.query.trim() ? (
      <CommandEmpty className="py-8 text-center text-xs text-muted-foreground empty:hidden">
        {p.emptyText}
      </CommandEmpty>
    ) : null}
  </>
);

const CommandSurfaceBody = (p: CommandSurfaceBodyProps) => (
  <Command
    autoHighlight
    className="@container/cm flex flex-col"
    loop
    onKeyDown={p.onQuickKey}
    onPagesChange={p.onPagesChange}
    onQueryChange={p.onQueryChange}
    pages={p.pages}
    query={p.query}
  >
    {p.surface === "classic" ? (
      <div className="overflow-hidden rounded-[16px] border border-solid border-border/75 bg-popover shadow-2xs">
        <CommandListSection {...p} />
      </div>
    ) : (
      <CommandListSection {...p} />
    )}
    {p.showFooter ? (
      <CommandFooterBar
        hasBack={p.pages.length > 0}
        labels={p.labels}
        lastRunLabel={p.lastRunLabel}
        shortcutKey={p.shortcutKey}
        surface={p.surface}
      />
    ) : null}
  </Command>
);

const CommandMenuTrigger = ({
  triggerLabel,
  shortcutKey,
  showShortcut,
}: {
  triggerLabel: string | null;
  shortcutKey: string;
  showShortcut: boolean;
}) => {
  if (triggerLabel === null) return null;
  return (
    <DialogTrigger data-slot="command-menu-trigger" className={commandMenuTriggerVariants()}>
      <span className="inline-flex min-w-0 items-center gap-2">
        <Search aria-hidden="true" className="size-3.5 shrink-0 text-muted-foreground" />
        <span className="truncate">{triggerLabel}</span>
      </span>
      {showShortcut ? (
        <kbd className={commandMenuKbdVariants()}>⌘{shortcutKey.toUpperCase()}</kbd>
      ) : null}
    </DialogTrigger>
  );
};

function buildBodyProps(
  cfg: ReturnType<typeof resolveMenuConfig>,
  s: ReturnType<typeof useCommandMenuState>,
  groups: CommandMenuGroup[],
): CommandSurfaceBodyProps {
  return {
    ...cfg,
    groups,
    lastRunLabel: s.lastRunLabel,
    onPagesChange: s.setPages,
    onQueryChange: s.setQuery,
    onQuickKey: s.handleQuickKey,
    onRun: s.handleRun,
    onRunFallback: s.handleRunFallback,
    pages: s.pages,
    query: s.query,
  };
}

export const CommandMenu = (props: CommandMenuProps) => {
  const labels = useMemo(
    () => ({ ...DEFAULT_COMMAND_MENU_LABELS, ...props.labels }),
    [props.labels],
  );
  const cfg = resolveMenuConfig(props, labels);
  const s = useCommandMenuState(props);
  useGlobalCommandShortcut(cfg.enableGlobalShortcut && !cfg.inline, cfg.shortcutKey, () =>
    s.setOpen(!s.isOpen),
  );
  const surfaceCls = commandMenuSurfaceVariants({ surface: cfg.surface });
  const bodyProps = buildBodyProps(cfg, s, props.groups);
  const rootProps = nativeDivProps(props);

  if (cfg.inline) {
    return (
      <div
        {...rootProps}
        className={cn(commandMenuInlineVariants({ size: cfg.size }), surfaceCls, props.className)}
        data-size={cfg.size}
        data-slot="command-menu"
        data-surface={cfg.surface}
      >
        <CommandSurfaceBody {...bodyProps} />
      </div>
    );
  }
  return (
    <Dialog onOpenChange={(next) => s.setOpen(next)} open={s.isOpen}>
      <CommandMenuTrigger
        shortcutKey={cfg.shortcutKey}
        showShortcut={cfg.enableGlobalShortcut}
        triggerLabel={cfg.triggerLabel}
      />
      <DialogBackdrop className="fixed inset-0 z-(--ui-z-overlay) bg-black/25 backdrop-blur-[6px] dark:bg-black/65" />
      <DialogContent
        {...rootProps}
        className={cn(commandMenuDialogVariants({ size: cfg.size }), surfaceCls, props.className)}
        data-size={cfg.size}
        data-slot="command-menu"
        data-surface={cfg.surface}
      >
        <DialogTitle className="sr-only">{cfg.title}</DialogTitle>
        <DialogDescription className="sr-only">{labels.description}</DialogDescription>
        <CommandSurfaceBody {...bodyProps} />
      </DialogContent>
    </Dialog>
  );
};
