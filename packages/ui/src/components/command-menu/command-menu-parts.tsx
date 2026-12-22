"use client";

/**
 * CommandMenu 的列表与子页面视图：命令条目行（含工具瓷砖、同行 hint）、分组与助手兜底项。
 */
import { cn } from "@matt-ui/utils";
import {
  CommandGroup,
  CommandGroupLabel,
  CommandItem,
  CommandItemText,
  CommandPage,
} from "@ui-sdk/react/command";
import { ChevronRight, Sparkles } from "lucide-react";
import { ShortcutKeys } from "./command-menu-bars.js";
import type {
  CommandMenuAssistantFallback,
  CommandMenuGroup,
  CommandMenuItem,
  CommandMenuLabels,
  CommandMenuSurface,
} from "./command-menu.types.js";
import { commandMenuItemVariants } from "./command-menu.variants.js";

const CommandItemVisual = ({
  item,
  surface,
}: {
  item: CommandMenuItem;
  surface: CommandMenuSurface;
}) => {
  if (!item.icon) return null;
  if (item.tile) {
    return (
      <span
        aria-hidden="true"
        className={cn(
          "inline-flex shrink-0 items-center justify-center border border-solid border-border/75 bg-card shadow-2xs dark:border-white/10 dark:bg-muted/80",
          surface === "classic" ? "size-6.5 rounded-[7px]" : "size-5 rounded-[5px]",
        )}
      >
        {item.icon}
      </span>
    );
  }
  return (
    <span
      aria-hidden="true"
      className="inline-flex size-4 shrink-0 items-center justify-center text-muted-foreground transition-colors group-data-[highlighted]/cmd:text-foreground"
    >
      {item.icon}
    </span>
  );
};

const CommandRowTrailing = ({
  item,
  shortcut,
  surface,
}: {
  item: CommandMenuItem;
  shortcut?: string;
  surface: CommandMenuSurface;
}) => (
  <span className="flex shrink-0 items-center gap-2">
    {item.badge ? (
      <span className="rounded-full bg-secondary/85 px-1.5 py-0.5 font-mono text-[10px] font-medium text-muted-foreground dark:bg-white/8">
        {item.badge}
      </span>
    ) : null}
    {item.subPage ? (
      <ChevronRight aria-hidden="true" className="size-3.5 shrink-0 text-muted-foreground" />
    ) : shortcut ? (
      <ShortcutKeys shortcut={shortcut} surface={surface} />
    ) : null}
  </span>
);

const CommandRow = ({
  item,
  shortcutOverride,
  surface,
  onRun,
}: {
  item: CommandMenuItem;
  shortcutOverride?: string;
  surface: CommandMenuSurface;
  onRun: (item: CommandMenuItem) => void;
}) => (
  <CommandItem
    value={item.id}
    label={item.label}
    keywords={item.hint ? [...(item.keywords ?? []), item.hint] : item.keywords}
    disabled={item.disabled}
    onSelect={() => onRun(item)}
    className={commandMenuItemVariants({ surface })}
  >
    <span className="flex min-w-0 items-center gap-2.5">
      <CommandItemVisual item={item} surface={surface} />
      <span className="flex min-w-0 flex-col">
        <span className="flex min-w-0 items-baseline gap-2">
          <CommandItemText className="truncate font-medium" />
          {item.hint ? (
            <span className="hidden truncate text-xs text-muted-foreground @min-[26rem]/cm:inline">
              {item.hint}
            </span>
          ) : null}
        </span>
        {item.description ? (
          <span className="truncate text-xs text-muted-foreground">{item.description}</span>
        ) : null}
      </span>
    </span>
    <CommandRowTrailing
      item={item}
      shortcut={item.shortcut ?? shortcutOverride}
      surface={surface}
    />
  </CommandItem>
);

const AssistantFallbackGroup = ({
  query,
  config,
  surface,
  labels,
  onRunFallback,
}: {
  query: string;
  config: CommandMenuAssistantFallback;
  surface: CommandMenuSurface;
  labels: CommandMenuLabels;
  onRunFallback: (id: string, query: string, label: string) => void;
}) => {
  const trimmed = query.trim();
  if (!trimmed) return null;
  const id = config.id ?? "ask";
  const label = config.label ? config.label(trimmed) : labels.assistantPrompt(trimmed);
  const item: CommandMenuItem = {
    id,
    label,
    tile: true,
    icon: config.icon ?? <Sparkles className="size-3 text-foreground" />,
  };
  return (
    <CommandGroup className="mb-1.5">
      <CommandGroupLabel className="sr-only">
        {config.heading ?? labels.assistantHeading}
      </CommandGroupLabel>
      <CommandRow item={item} onRun={() => onRunFallback(id, trimmed, label)} surface={surface} />
    </CommandGroup>
  );
};

const GROUP_LABEL_CLS: Record<CommandMenuSurface, string> = {
  clean:
    "px-2 pt-2 pb-1 text-[10px] font-medium tracking-wider uppercase text-muted-foreground first:pt-1",
  classic: "px-2.5 pt-2 pb-1 text-xs font-medium text-muted-foreground first:pt-1",
  default: "px-2.5 py-1.5 text-[11px] font-medium tracking-wide text-muted-foreground",
};

interface CommandPagesViewProps {
  groups: CommandMenuGroup[];
  query: string;
  surface: CommandMenuSurface;
  labels: CommandMenuLabels;
  assistantFallback?: CommandMenuAssistantFallback | null;
  onRun: (item: CommandMenuItem) => void;
  onRunFallback: (id: string, query: string, label: string) => void;
}

export const CommandPagesView = (p: CommandPagesViewProps) => {
  const labelCls = GROUP_LABEL_CLS[p.surface];
  const subPages = p.groups.flatMap((g) =>
    g.items.filter((i) => i.subPage).map((i) => ({ id: i.id, page: i.subPage! })),
  );
  return (
    <>
      <CommandPage>
        {p.assistantFallback ? (
          <AssistantFallbackGroup
            config={p.assistantFallback}
            labels={p.labels}
            onRunFallback={p.onRunFallback}
            query={p.query}
            surface={p.surface}
          />
        ) : null}
        {p.groups.map((group) => (
          <CommandGroup key={group.id ?? group.heading} className="mb-1.5 last:mb-0">
            <CommandGroupLabel className={labelCls}>{group.heading}</CommandGroupLabel>
            {group.items.map((item, idx) => (
              <CommandRow
                item={item}
                key={item.id}
                onRun={p.onRun}
                shortcutOverride={group.quickShortcuts && idx < 5 ? `⌘ ${idx + 1}` : undefined}
                surface={p.surface}
              />
            ))}
          </CommandGroup>
        ))}
      </CommandPage>
      {subPages.map(({ id, page }) => (
        <CommandPage key={id} value={id}>
          <CommandGroup>
            <CommandGroupLabel className={labelCls}>{page.heading}</CommandGroupLabel>
            {page.items.map((child) => (
              <CommandRow item={child} key={child.id} onRun={p.onRun} surface={p.surface} />
            ))}
          </CommandGroup>
        </CommandPage>
      ))}
    </>
  );
};
