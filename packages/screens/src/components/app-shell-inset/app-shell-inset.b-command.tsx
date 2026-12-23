"use client";

/**
 * AppShell 命令面板浮层：轻遮罩居中浮卡、分组清单、键帽提示与实时关键词过滤。
 */
import { CornerDownLeft, Search, Sparkles } from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";
import { filterShellCommands, groupShellCommands } from "./app-shell-inset.a-model.js";
import type { AppShellCommandItem, AppShellLabels } from "./app-shell-inset.types.js";

interface AppShellCommandDialogProps {
  open: boolean;
  commands: readonly AppShellCommandItem[];
  labels: AppShellLabels;
  onClose: () => void;
  onSelect?: (commandId: string, query?: string) => void;
}

const KeycapBadge = ({ shortcut }: { shortcut: string }) => {
  const tokens =
    shortcut.length === 2 && shortcut.startsWith("⌘") ? ["⌘", shortcut.slice(1)] : [shortcut];
  return (
    <span className="inline-flex shrink-0 items-center gap-1">
      {tokens.map((tok) => (
        <kbd
          key={tok}
          className="inline-flex min-w-5 items-center justify-center rounded-[5px] bg-secondary px-1.5 py-0.5 font-mono text-[10px] leading-none text-muted-foreground shadow-[inset_0_0_0_0.5px_var(--ui-border)]"
        >
          {tok}
        </kbd>
      ))}
    </span>
  );
};

const CommandRow = ({
  item,
  onPick,
}: {
  item: AppShellCommandItem;
  onPick: (id: string) => void;
}) => (
  <button
    type="button"
    onClick={() => onPick(item.id)}
    className="box-border flex h-9 w-full cursor-pointer appearance-none items-center justify-between gap-3 rounded-lg border-0 bg-transparent px-2.5 text-left text-[13px] text-foreground transition-colors duration-(--ui-duration-fast) outline-none hover:bg-accent focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-1 focus-visible:outline-ring"
  >
    <span className="flex min-w-0 items-center gap-2.5">
      {item.icon && (
        <span className="inline-flex size-5 shrink-0 items-center justify-center rounded-[6px] bg-secondary text-muted-foreground">
          {item.icon}
        </span>
      )}
      <span className="truncate font-medium">{item.label}</span>
      {item.description && (
        <span className="truncate text-xs text-muted-foreground">{item.description}</span>
      )}
    </span>
    {item.shortcut && <KeycapBadge shortcut={item.shortcut} />}
  </button>
);

const CommandGroupList = ({
  groups,
  query,
  labels,
  onPick,
}: {
  groups: readonly { group: string; items: readonly AppShellCommandItem[] }[];
  query: string;
  labels: AppShellLabels;
  onPick: (id: string, customQuery?: string) => void;
}) => {
  const trimmed = query.trim();
  if (groups.length === 0 && !trimmed) {
    return (
      <p className="m-0 py-10 text-center text-xs text-muted-foreground">{labels.commandEmpty}</p>
    );
  }
  return (
    <div className="space-y-3 p-2">
      {trimmed && (
        <button
          type="button"
          onClick={() => onPick("__ask__", trimmed)}
          className="box-border flex h-9 w-full cursor-pointer appearance-none items-center gap-2.5 rounded-lg border-0 bg-secondary px-2.5 text-left text-[13px] font-medium text-foreground transition-colors duration-(--ui-duration-fast) outline-none hover:bg-accent focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-1 focus-visible:outline-ring"
        >
          <Sparkles className="size-3.5 shrink-0 text-info" aria-hidden="true" />
          <span className="truncate">{labels.commandAskQuery(trimmed)}</span>
        </button>
      )}
      {groups.map(({ group, items }) => (
        <div key={group} className="space-y-0.5">
          <p className="m-0 px-2.5 py-1 text-[11px] font-medium text-muted-foreground">{group}</p>
          {items.map((item) => (
            <CommandRow key={item.id} item={item} onPick={(id) => onPick(id)} />
          ))}
        </div>
      ))}
    </div>
  );
};

const CommandSearchBar = ({
  inputRef,
  query,
  placeholder,
  onChange,
}: {
  inputRef: React.RefObject<HTMLInputElement | null>;
  query: string;
  placeholder: string;
  onChange: (value: string) => void;
}) => (
  <div className="flex h-12 items-center gap-2.5 border-b border-border px-3.5">
    <Search className="size-4 shrink-0 text-muted-foreground" aria-hidden="true" />
    <input
      ref={inputRef}
      type="search"
      value={query}
      onChange={(event) => onChange(event.target.value)}
      placeholder={placeholder}
      aria-label={placeholder}
      className="min-w-0 flex-1 border-0 bg-transparent text-[13.5px] text-foreground outline-none placeholder:text-muted-foreground"
    />
    <span className="inline-flex size-6 shrink-0 items-center justify-center rounded-[6px] bg-secondary text-muted-foreground shadow-[inset_0_0_0_0.5px_var(--ui-border)]">
      <CornerDownLeft className="size-3" aria-hidden="true" />
    </span>
  </div>
);

const CommandDialogBody = ({
  commands,
  labels,
  onClose,
  onSelect,
}: Omit<AppShellCommandDialogProps, "open">) => {
  const [query, setQuery] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    inputRef.current?.focus();
    const handleKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    document.addEventListener("keydown", handleKey);
    return () => document.removeEventListener("keydown", handleKey);
  }, [onClose]);

  const groups = useMemo(
    () => groupShellCommands(filterShellCommands(commands, query)),
    [commands, query],
  );
  const handlePick = (id: string, customQuery?: string) => {
    onSelect?.(id, customQuery);
    onClose();
  };

  return (
    <dialog
      open
      aria-label={labels.commandDialogLabel}
      data-slot="app-shell-command-dialog"
      className="relative z-(--ui-z-modal) m-0 box-border flex max-h-[420px] w-full max-w-[540px] flex-col overflow-hidden rounded-2xl border-0 bg-popover p-0 text-popover-foreground shadow-xl"
    >
      <CommandSearchBar
        inputRef={inputRef}
        query={query}
        placeholder={labels.commandPlaceholder}
        onChange={setQuery}
      />
      <div
        // oxlint-disable-next-line jsx-a11y/no-noninteractive-tabindex
        tabIndex={0}
        className="min-h-0 flex-1 overflow-y-auto outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:-outline-offset-2 focus-visible:outline-ring"
      >
        <CommandGroupList groups={groups} query={query} labels={labels} onPick={handlePick} />
      </div>
      <div className="flex items-center justify-between border-t border-border bg-secondary/45 px-3.5 py-2 text-[11px] text-muted-foreground">
        <span>{labels.commandFooterHint}</span>
        <KeycapBadge shortcut="⌘K" />
      </div>
    </dialog>
  );
};

export const AppShellCommandDialog = ({
  open,
  commands,
  labels,
  onClose,
  onSelect,
}: AppShellCommandDialogProps) => {
  if (!open) return null;
  return (
    <div
      data-slot="app-shell-command-backdrop"
      className="absolute inset-0 z-(--ui-z-modal) flex items-start justify-center p-4 pt-12"
    >
      <button
        type="button"
        aria-label={labels.closeSidebar}
        onClick={onClose}
        className="absolute inset-0 cursor-default appearance-none border-0 bg-black/12 p-0 dark:bg-black/45"
      />
      <CommandDialogBody
        commands={commands}
        labels={labels}
        onClose={onClose}
        onSelect={onSelect}
      />
    </div>
  );
};
