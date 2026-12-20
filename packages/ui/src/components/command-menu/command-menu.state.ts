import { useEffect, useRef, useState, type KeyboardEvent } from "react";
import type {
  CommandMenuAssistantFallback,
  CommandMenuGroup,
  CommandMenuItem,
  CommandMenuLabels,
  CommandMenuProps,
  CommandMenuSize,
  CommandMenuSurface,
} from "./command-menu.types.js";

export const useGlobalCommandShortcut = (enabled: boolean, key: string, toggle: () => void) => {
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

export function resolveMenuConfig(props: CommandMenuProps, labels: CommandMenuLabels) {
  return {
    inline: Boolean(props.inline),
    surface: (props.surface ?? "default") as CommandMenuSurface,
    triggerLabel: props.triggerLabel === undefined ? labels.trigger : props.triggerLabel,
    enableGlobalShortcut: Boolean(props.enableGlobalShortcut),
    shortcutKey: props.shortcutKey ?? "k",
    placeholder: props.placeholder ?? labels.placeholder,
    title: props.title ?? labels.title,
    emptyText: props.emptyText ?? labels.empty,
    labels,
    size: (props.size ?? "md") as CommandMenuSize,
    showFooter: props.showFooter ?? true,
    assistantFallback: resolveAssistantConfig(props.assistantFallback),
  };
}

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

function useControlledField<T>(
  controlled: T | undefined,
  initial: T,
  onChange?: (next: T) => void,
) {
  const [inner, setInner] = useState<T>(initial);
  const value = controlled ?? inner;
  const setValue = (next: T) => {
    if (controlled === undefined) setInner(next);
    onChange?.(next);
  };
  return [value, setValue] as const;
}

function useMenuFields(props: CommandMenuProps) {
  const [openState, setOpenState] = useControlledField(
    props.open,
    props.defaultOpen ?? false,
    props.onOpenChange,
  );
  const [pages, setPages] = useControlledField(
    props.pages,
    props.defaultPages ?? [],
    props.onPagesChange,
  );
  const [query, setQuery] = useControlledField(
    props.query,
    props.defaultQuery ?? "",
    props.onQueryChange,
  );
  return { openState, setOpenState, pages, setPages, query, setQuery };
}

export const useCommandMenuState = (props: CommandMenuProps) => {
  const { openState, setOpenState, pages, setPages, query, setQuery } = useMenuFields(props);
  const [lastRunLabel, setLastRunLabel] = useState<string | null>(null);
  const isOpen = props.inline ? true : openState;
  const resetInput = () => {
    setPages([]);
    setQuery("");
  };
  const setOpen = (next: boolean) => {
    if (!next) resetInput();
    setOpenState(next);
  };
  const finishRun = (label: string) => {
    setLastRunLabel(label);
    if (props.inline) resetInput();
    else setOpen(false);
  };
  const handleRun = (item: CommandMenuItem) => {
    if (item.subPage) {
      setPages([...pages, item.id]);
      setQuery("");
      return;
    }
    item.onSelect?.();
    props.onSelect?.(item.id);
    finishRun(item.label);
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
    handleRunFallback: (id: string, q: string, label: string) => {
      props.onSelect?.(id, q);
      finishRun(label);
    },
    handleQuickKey: makeQuickKeyHandler(props.groups, query, () => setQuery(""), handleRun),
  };
};
