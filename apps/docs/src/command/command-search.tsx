"use client";

/**
 * 命令面板的搜索区：无框线凹槽搜索栏与结果列表。
 * 索引加载中与加载失败分别给出状态提示，失败时提供重试。
 */
import { Autocomplete } from "@base-ui/react/autocomplete";
import { MagnifyingGlassIcon } from "@phosphor-icons/react/dist/ssr";
import { useState } from "react";
import { matchesCommand, type CommandItem } from "./command-types";
import type { CommandIndexStatus } from "./use-command-index";

interface CommandSearchProps {
  items: CommandItem[];
  status: CommandIndexStatus;
  onRetry: () => void;
  onSelect: (href: string) => void;
}

const IndexStatus = ({ status, onRetry }: Pick<CommandSearchProps, "status" | "onRetry">) =>
  status === "error" ? (
    <div role="alert" className="flex flex-col items-center gap-3 px-4 py-10 text-sm">
      <p className="m-0 text-muted-foreground">检索索引加载失败</p>
      <button
        type="button"
        onClick={onRetry}
        className="cursor-pointer rounded-full bg-secondary px-3.5 py-1.5 text-xs font-medium text-foreground outline-none hover:bg-accent focus-visible:ring-2 focus-visible:ring-ring"
      >
        重试
      </button>
    </div>
  ) : (
    <output className="block px-4 py-10 text-center text-sm text-muted-foreground">
      正在加载检索索引…
    </output>
  );

export const CommandSearch = ({ items, status, onRetry, onSelect }: CommandSearchProps) => {
  const [query, setQuery] = useState("");

  return (
    <Autocomplete.Root
      inline
      open
      items={items}
      value={query}
      onValueChange={setQuery}
      autoHighlight="always"
      keepHighlight
      itemToStringValue={(item: CommandItem) => item.label}
      filter={(item: CommandItem, value: string) => matchesCommand(item, value)}
    >
      <div className="flex items-center gap-3 rounded-2xl bg-secondary px-4">
        <MagnifyingGlassIcon className="size-4 text-muted-foreground" aria-hidden="true" />
        <Autocomplete.Input
          aria-label="搜索"
          placeholder="搜索组件、区块、模板与页面"
          className="h-11 w-full bg-transparent text-sm outline-none placeholder:text-muted-foreground"
        />
        <kbd className="rounded-md bg-card px-1.5 py-0.5 font-mono text-[10px] text-muted-foreground shadow-2xs">
          ESC
        </kbd>
      </div>
      {status === "ready" ? (
        <Autocomplete.Empty className="px-4 py-10 text-center text-sm text-muted-foreground empty:hidden">
          没有匹配的结果
        </Autocomplete.Empty>
      ) : (
        <IndexStatus status={status} onRetry={onRetry} />
      )}
      <Autocomplete.List className="mt-1.5 max-h-80 overflow-y-auto empty:hidden">
        {(item: CommandItem) => (
          <Autocomplete.Item
            key={item.id}
            value={item}
            onClick={() => onSelect(item.href)}
            className="flex cursor-pointer items-center justify-between rounded-xl px-3.5 py-2.5 text-sm data-highlighted:bg-accent"
          >
            {item.label}
            <span className="font-mono text-xs text-muted-foreground">{item.group}</span>
          </Autocomplete.Item>
        )}
      </Autocomplete.List>
    </Autocomplete.Root>
  );
};
