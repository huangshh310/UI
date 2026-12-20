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
import { useEffect, useRef, useState, type KeyboardEvent } from "react";
import { CommandFooterBar, CommandSearchBar } from "./command-menu-bars.js";
import { CommandPagesView } from "./command-menu-parts.js";
import type {
  CommandMenuAssistantFallback,
  CommandMenuGroup,
  CommandMenuItem,
  CommandMenuProps,
  CommandMenuSize,
  CommandMenuSurface,
} from "./command-menu.types.js";
import {
  commandMenuDialogVariants,
  commandMenuInlineVariants,
  commandMenuKbdVariants,
  commandMenuSurfaceVariants,
  commandMenuTriggerVariants,
} from "./command-menu.variants.js";

const useGlobalCommandShortcut = (enabled: boolean, key: string, toggle: () => void) => {
  const toggleRef = useRef(toggle);
  useEffect(() => {
    toggleRef.current = toggle;
  }, [toggle]);

  useEffect(() => {
    if (!enabled) return;
    const onKeyDown = (event: KeyboardEvent | globalThis.KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === key.toLowerCase()) {
        event.preventDefault();
        toggleRef.current();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [enabled, key]);
};

function resolveAssistantConfig(
  raw?: boolean | CommandMenuAssistantFallback,
): CommandMenuAssistantFallback | null {
  if (!raw) return null;
  return raw === true ? {} : raw;
}

interface CommandSurfaceBodyProps {
  title: string;
  placeholder: string;
  emptyText: string;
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
      hasBack={p.pages.length > 0}
      inline={p.inline}
      onBack={() => p.onPagesChange(p.pages.slice(0, -1))}
      placeholder={p.placeholder}
      surface={p.surface}
      title={p.title}
    />
    <CommandList className="max-h-80 overflow-y-auto p-1.5">
      <CommandPagesView
        assistantFallback={p.assistantFallback}
        groups={p.groups}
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
        lastRunLabel={p.lastRunLabel}
        shortcutKey={p.shortcutKey}
        surface={p.surface}
      />
    ) : null}
  </Command>
);

function makeQuickKeyHandler(
  groups: readonly CommandMenuGroup[],
  query: string,
  clearQuery: () => void,
  onRun: (item: CommandMenuItem) => void,
) {
  return (e: KeyboardEvent<HTMLDivElement>) => {
    if (e.key === "Escape" && query.trim()) {
      e.stopPropagation();
      clearQuery();
      return;
    }
    if ((e.metaKey || e.ctrlKey) && /^[1-5]$/.test(e.key)) {
      const target = groups.find((g) => g.quickShortcuts)?.items[Number(e.key) - 1];
      if (target && !target.disabled) {
        e.preventDefault();
        onRun(target);
      }
    }
  };
}

const useCommandMenuState = (props: CommandMenuProps) => {
  const [innerOpen, setInnerOpen] = useState(props.defaultOpen ?? false);
  const [pages, setPages] = useState<string[]>([]);
  const [query, setQuery] = useState("");
  const [lastRunLabel, setLastRunLabel] = useState<string | null>(null);
  const isOpen = props.inline ? true : (props.open ?? innerOpen);

  const setOpen = (next: boolean) => {
    if (props.open === undefined) setInnerOpen(next);
    if (!next) {
      setPages([]);
      setQuery("");
    }
    props.onOpenChange?.(next);
  };
  const finishRun = (label: string) => {
    setLastRunLabel(label);
    if (props.inline) {
      setQuery("");
      setPages([]);
    } else setOpen(false);
  };
  const handleRun = (item: CommandMenuItem) => {
    if (item.subPage) {
      setPages((prev) => [...prev, item.id]);
      setQuery("");
      return;
    }
    item.onSelect?.();
    props.onSelect?.(item.id);
    finishRun(item.label);
  };
  const handleRunFallback = (id: string, q: string, label: string) => {
    props.onSelect?.(id, q);
    finishRun(label);
  };
  return {
    isOpen,
    setOpen,
    pages: isOpen ? pages : [],
    setPages,
    query: isOpen ? query : "",
    setQuery,
    lastRunLabel,
    handleRun,
    handleRunFallback,
    handleQuickKey: makeQuickKeyHandler(props.groups, query, () => setQuery(""), handleRun),
  };
};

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
    <DialogTrigger className={commandMenuTriggerVariants()}>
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

function resolveMenuConfig(props: CommandMenuProps) {
  return {
    inline: Boolean(props.inline),
    surface: (props.surface ?? "default") as CommandMenuSurface,
    triggerLabel: props.triggerLabel === undefined ? "搜索命令…" : props.triggerLabel,
    enableGlobalShortcut: Boolean(props.enableGlobalShortcut),
    shortcutKey: props.shortcutKey ?? "k",
    placeholder: props.placeholder ?? "输入命令或关键词…",
    title: props.title ?? "命令面板",
    emptyText: props.emptyText ?? "没有匹配的命令",
    size: (props.size ?? "md") as CommandMenuSize,
    showFooter: props.showFooter ?? true,
    assistantFallback: resolveAssistantConfig(props.assistantFallback),
  };
}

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
  const cfg = resolveMenuConfig(props);
  const s = useCommandMenuState(props);
  useGlobalCommandShortcut(cfg.enableGlobalShortcut && !cfg.inline, cfg.shortcutKey, () =>
    s.setOpen(!s.isOpen),
  );
  const surfaceCls = commandMenuSurfaceVariants({ surface: cfg.surface });
  const bodyProps = buildBodyProps(cfg, s, props.groups);

  if (cfg.inline) {
    return (
      <div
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
        className={cn(commandMenuDialogVariants({ size: cfg.size }), surfaceCls, props.className)}
        data-size={cfg.size}
        data-slot="command-menu"
        data-surface={cfg.surface}
      >
        <DialogTitle className="sr-only">{cfg.title}</DialogTitle>
        <DialogDescription className="sr-only">输入关键字过滤并按回车执行命令</DialogDescription>
        <CommandSurfaceBody {...bodyProps} />
      </DialogContent>
    </Dialog>
  );
};
