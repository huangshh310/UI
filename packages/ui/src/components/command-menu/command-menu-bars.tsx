"use client";

import { cn } from "@matt-ui/utils";
import { CommandInput } from "@ui-sdk/react/command";
import { ArrowLeft, Check, CornerDownLeft, Search } from "lucide-react";
import type { CommandMenuSurface } from "./command-menu.types.js";
import { commandMenuKbdVariants } from "./command-menu.variants.js";

export const ShortcutKeys = ({
  shortcut,
  surface = "default",
}: {
  shortcut: string;
  surface?: CommandMenuSurface;
}) => {
  const parts = shortcut.trim().split(/\s+/);
  return (
    <span
      aria-hidden="true"
      className="hidden shrink-0 items-center gap-1 @min-[24rem]/cm:inline-flex"
    >
      {parts.map((part, idx) => (
        <kbd key={`${part}-${idx}`} className={commandMenuKbdVariants({ surface })}>
          {part}
        </kbd>
      ))}
    </span>
  );
};

const SearchRightHint = ({ surface, inline }: { surface: CommandMenuSurface; inline: boolean }) => {
  if (surface === "classic") {
    return (
      <span
        aria-hidden="true"
        className="hidden shrink-0 items-center gap-1 font-mono text-[10.5px] font-medium text-muted-foreground @min-[24rem]/cm:inline-flex"
      >
        <CornerDownLeft className="size-3" />
        <span>ENTER</span>
      </span>
    );
  }
  if (surface === "clean") {
    return (
      <kbd
        aria-hidden="true"
        className={cn(commandMenuKbdVariants({ surface }), "hidden @min-[24rem]/cm:inline-flex")}
      >
        <CornerDownLeft className="size-3" />
      </kbd>
    );
  }
  if (inline) return null;
  return (
    <kbd aria-hidden="true" className={commandMenuKbdVariants({ surface })}>
      ESC
    </kbd>
  );
};

export const CommandSearchBar = ({
  hasBack,
  title,
  placeholder,
  surface,
  inline,
  onBack,
}: {
  hasBack: boolean;
  title: string;
  placeholder: string;
  surface: CommandMenuSurface;
  inline: boolean;
  onBack: () => void;
}) => (
  <div
    className={cn(
      "flex items-center gap-2.5 border-b border-solid border-border/75 dark:border-white/8",
      surface === "classic" ? "h-13 px-4" : surface === "clean" ? "h-12 px-3.5" : "px-3.5 py-3",
    )}
  >
    {hasBack ? (
      <button
        type="button"
        aria-label="返回上一级"
        onClick={onBack}
        className="inline-flex size-6 shrink-0 cursor-pointer items-center justify-center rounded-md border border-solid border-border/80 bg-secondary/80 text-foreground outline-none transition-colors hover:bg-accent focus-visible:ring-2 focus-visible:ring-ring dark:border-white/10 dark:bg-white/8"
      >
        <ArrowLeft aria-hidden="true" className="size-3.5" />
      </button>
    ) : (
      <Search aria-hidden="true" className="size-4 shrink-0 text-muted-foreground" />
    )}
    <CommandInput
      aria-label={title}
      placeholder={placeholder}
      className={cn(
        "h-6 min-w-0 flex-1 border-0 bg-transparent font-sans text-foreground outline-none placeholder:text-muted-foreground",
        surface === "classic" ? "text-[15px]" : "text-sm",
      )}
    />
    <SearchRightHint inline={inline} surface={surface} />
  </div>
);

const StyledFooterBar = ({
  surface,
  shortcutKey,
  lastRunLabel,
}: {
  surface: CommandMenuSurface;
  shortcutKey: string;
  lastRunLabel: string | null;
}) => (
  <div
    aria-live="polite"
    className={cn(
      "flex items-center justify-between gap-3 px-3.5 text-xs text-muted-foreground",
      surface === "classic"
        ? "h-9.5 pt-1"
        : "h-10 border-t border-solid border-border/70 dark:border-white/8",
    )}
    data-slot="command-footer"
  >
    {lastRunLabel ? (
      <span className="inline-flex min-w-0 items-center gap-1.5 font-medium text-foreground">
        <Check aria-hidden="true" className="size-3.5 shrink-0 text-kept" />
        <span className="truncate">{lastRunLabel}</span>
      </span>
    ) : (
      <span className="hidden items-center gap-1.5 @min-[24rem]/cm:inline-flex">
        <kbd className={commandMenuKbdVariants({ surface })}>↑↓</kbd>
        <span>选择</span>
        <kbd className={cn(commandMenuKbdVariants({ surface }), "ml-1.5")}>↵</kbd>
        <span>运行</span>
      </span>
    )}
    <span
      aria-hidden="true"
      className="hidden shrink-0 items-center gap-1 @min-[24rem]/cm:inline-flex"
    >
      <kbd className={commandMenuKbdVariants({ surface })}>⌘</kbd>
      <kbd className={commandMenuKbdVariants({ surface })}>{shortcutKey.toUpperCase()}</kbd>
      <span className="ml-0.5">打开</span>
    </span>
  </div>
);

export const CommandFooterBar = ({
  hasBack,
  surface,
  shortcutKey,
  lastRunLabel,
}: {
  hasBack: boolean;
  surface: CommandMenuSurface;
  shortcutKey: string;
  lastRunLabel: string | null;
}) => {
  if (surface !== "default") {
    return (
      <StyledFooterBar lastRunLabel={lastRunLabel} shortcutKey={shortcutKey} surface={surface} />
    );
  }
  return (
    <div className="flex items-center justify-between gap-3 border-t border-solid border-border/75 bg-secondary/35 px-3.5 py-2 text-[11px] text-muted-foreground dark:border-white/8 dark:bg-white/[0.03]">
      <div className="flex items-center gap-3">
        <span className="inline-flex items-center gap-1.5">
          <kbd className={commandMenuKbdVariants({ surface })}>↑↓</kbd>
          <span>选择</span>
        </span>
        <span className="inline-flex items-center gap-1.5">
          <kbd className={commandMenuKbdVariants({ surface })}>↵</kbd>
          <span>执行</span>
        </span>
        {hasBack ? (
          <span className="inline-flex items-center gap-1.5">
            <kbd className={commandMenuKbdVariants({ surface })}>⌫</kbd>
            <span>返回</span>
          </span>
        ) : null}
      </div>
      <span className="inline-flex items-center gap-1.5">
        <kbd className={commandMenuKbdVariants({ surface })}>ESC</kbd>
        <span>关闭</span>
      </span>
    </div>
  );
};
