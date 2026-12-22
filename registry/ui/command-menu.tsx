// 本文件由 scripts/generate-registry.mjs 从组件源码生成，请勿手工修改。
"use client";

/**
 * CommandMenu：基于 @ui-sdk/react（Dialog + Command）的单底座命令面板，
 * 支持弹窗与内嵌模式、Clean / Classic 双表面、分组检索、匹配高亮、AI 助手兜底与子页面栈。
 */

import { cn } from "@/lib/utils";
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandGroupLabel,
  CommandInput,
  CommandItem,
  CommandItemText,
  CommandList,
  CommandPage,
} from "@ui-sdk/react/command";
import {
  Dialog,
  DialogBackdrop,
  DialogContent,
  DialogDescription,
  DialogTitle,
  DialogTrigger,
} from "@ui-sdk/react/dialog";
import { cva } from "class-variance-authority";
import { ArrowLeft, Check, ChevronRight, CornerDownLeft, Search, Sparkles } from "lucide-react";
import {
  type ComponentProps,
  type KeyboardEvent,
  type ReactNode,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";

export const commandMenuTriggerVariants = cva([
  "inline-flex h-9 w-full max-w-xs cursor-pointer items-center justify-between gap-3 rounded-xl border border-solid border-border/85 bg-background px-3 font-sans text-sm text-muted-foreground outline-none",
  "shadow-xs transition-[border-color,background-color,color,box-shadow] duration-(--ui-duration-fast)",
  "hover:border-foreground/22 hover:bg-card hover:text-foreground",
  "focus-visible:border-ring focus-visible:outline-2 focus-visible:outline-solid focus-visible:-outline-offset-2 focus-visible:outline-ring",
  "dark:border-white/12 dark:bg-card/90 dark:hover:border-white/22 dark:hover:bg-card",
]);

export const commandMenuSurfaceVariants = cva(
  "overflow-hidden text-popover-foreground outline-none",
  {
    variants: {
      surface: {
        default: [
          "rounded-2xl border border-solid border-border/80 bg-popover/96 backdrop-blur-xl",
          "shadow-[0_24px_64px_-12px_rgba(0,0,0,0.18),0_4px_16px_-4px_rgba(0,0,0,0.06)]",
          "dark:border-white/10 dark:bg-popover/95 dark:shadow-[0_28px_72px_-12px_rgba(0,0,0,0.78)]",
        ],
        clean: [
          "rounded-xl border border-solid border-border/80 bg-popover",
          "shadow-[0_12px_28px_-10px_rgba(0,0,0,0.16),0_1px_2px_0_rgba(0,0,0,0.05)]",
          "dark:border-white/12 dark:shadow-[0_20px_48px_-12px_rgba(0,0,0,0.7)]",
        ],
        classic: [
          "rounded-[20px] border border-solid border-border/85 bg-muted/90 p-1",
          "shadow-[0_14px_34px_-10px_rgba(0,0,0,0.14),0_2px_6px_-1px_rgba(0,0,0,0.04)]",
          "dark:border-white/12 dark:shadow-[0_22px_52px_-12px_rgba(0,0,0,0.72)]",
        ],
      },
    },
    defaultVariants: {
      surface: "default",
    },
  },
);

export const commandMenuInlineVariants = cva("w-full", {
  variants: {
    size: {
      sm: "max-w-md",
      md: "max-w-[37.5rem]",
      lg: "max-w-xl",
    },
  },
  defaultVariants: {
    size: "md",
  },
});

export const commandMenuDialogVariants = cva(
  "fixed top-[15vh] right-auto bottom-auto left-1/2 z-(--ui-z-modal) m-0 w-[calc(100vw-2rem)] -translate-x-1/2 p-0",
  {
    variants: {
      size: {
        sm: "max-w-md",
        md: "max-w-lg",
        lg: "max-w-xl",
      },
    },
    defaultVariants: {
      size: "md",
    },
  },
);

export const commandMenuItemVariants = cva(
  [
    "group/cmd flex cursor-pointer items-center justify-between gap-3 outline-none select-none",
    "transition-[background-color,color,transform] duration-(--ui-duration-instant) active:scale-[0.99]",
    "data-[highlighted]:bg-accent/90 data-[highlighted]:text-accent-foreground dark:data-[highlighted]:bg-white/10",
    "data-[disabled]:pointer-events-none data-[disabled]:opacity-45",
    "[&_mark]:rounded [&_mark]:bg-secondary [&_mark]:px-0.5 [&_mark]:font-semibold [&_mark]:text-foreground [&_mark]:dark:bg-accent",
  ],
  {
    variants: {
      surface: {
        default: "rounded-lg px-2.5 py-2 text-sm text-foreground",
        clean: "min-h-9 rounded-md px-2 py-1.5 text-[13px] text-foreground",
        classic: "min-h-10 rounded-[10px] px-2.5 py-1.5 text-[13.5px] text-foreground",
      },
    },
    defaultVariants: {
      surface: "default",
    },
  },
);

export const commandMenuKbdVariants = cva(
  "inline-flex h-5 min-w-5 shrink-0 items-center justify-center rounded-md border border-solid px-1.5 font-mono text-[10px] font-medium leading-none text-muted-foreground",
  {
    variants: {
      surface: {
        default:
          "border-border/85 bg-secondary/75 shadow-[0_1px_0_rgba(0,0,0,0.05)] dark:border-white/12 dark:bg-white/7 dark:shadow-[0_1px_0_rgba(0,0,0,0.35)]",
        clean: "rounded-[5px] border-border/80 bg-transparent dark:border-white/14",
        classic:
          "border-border/85 bg-card shadow-[0_1px_0_rgba(0,0,0,0.08)] dark:border-white/14 dark:bg-muted dark:shadow-[0_1px_0_rgba(0,0,0,0.4)]",
      },
    },
    defaultVariants: {
      surface: "default",
    },
  },
);
export type CommandMenuSize = "sm" | "md" | "lg";
export type CommandMenuSurface = "default" | "clean" | "classic";

export interface CommandMenuSubPage {
  heading: string;
  items: Omit<CommandMenuItem, "subPage">[];
}

export interface CommandMenuItem {
  id: string;
  label: string;
  /** 选项同行辅助说明（例如所属工具或通道名） */
  hint?: string;
  description?: string;
  keywords?: string[];
  badge?: string;
  shortcut?: string;
  icon?: ReactNode;
  /** 是否将 icon 包裹在带描边的方形工具瓷砖内 */
  tile?: boolean;
  disabled?: boolean;
  onSelect?: () => void;
  /** 点击后进入二级子命令页面栈 */
  subPage?: CommandMenuSubPage;
}

export interface CommandMenuGroup {
  id?: string;
  heading: string;
  /** 为该分组前 5 项自动分配 ⌘1–⌘5 快捷键并支持快捷执行 */
  quickShortcuts?: boolean;
  items: CommandMenuItem[];
}

export interface CommandMenuAssistantFallback {
  id?: string;
  heading?: string;
  label?: (query: string) => string;
  icon?: ReactNode;
}

/** CommandMenu 内部生成的全部用户可见与无障碍文案；含变量的文案为函数 */
export interface CommandMenuLabels {
  trigger: string;
  placeholder: string;
  title: string;
  description: string;
  empty: string;
  back: string;
  selectHint: string;
  runHint: string;
  executeHint: string;
  backHint: string;
  closeHint: string;
  openHint: string;
  assistantHeading: string;
  assistantPrompt: (query: string) => string;
}

export interface CommandMenuProps extends Omit<
  ComponentProps<"div">,
  "children" | "onSelect" | "title"
> {
  /** 受控打开状态 */
  open?: boolean;
  /** 非受控初始打开状态 */
  defaultOpen?: boolean;
  /** 开关状态回调 */
  onOpenChange?: (open: boolean) => void;
  /** 受控搜索词 */
  query?: string;
  /** 非受控初始搜索词 */
  defaultQuery?: string;
  /** 搜索词变化回调 */
  onQueryChange?: (query: string) => void;
  /** 受控子页面栈 */
  pages?: string[];
  /** 非受控初始子页面栈 */
  defaultPages?: string[];
  /** 子页面栈变化回调 */
  onPagesChange?: (pages: string[]) => void;
  /** 直接内嵌渲染命令面板（不包裹模态对话框与触发器） */
  inline?: boolean;
  /** 视觉表面：default（磨砂弹窗）、clean（极简单层卡）或 classic（外层灰托盘嵌卡） */
  surface?: CommandMenuSurface;
  /** 默认触发按钮文案；传 null 时不渲染触发按钮 */
  triggerLabel?: string | null;
  /** 是否注册全局 ⌘K / Ctrl+K 快捷键（默认 false，避免多实例冲突） */
  enableGlobalShortcut?: boolean;
  /** 全局快捷键字母，默认 k */
  shortcutKey?: string;
  /** 搜索输入框占位符 */
  placeholder?: string;
  /** 弹窗无障碍标题 */
  title?: string;
  /** 分组命令列表 */
  groups: CommandMenuGroup[];
  /** 无匹配结果时的提示 */
  emptyText?: string;
  /** 输入非空关键词时在顶部注入 AI 助手兜底命令项 */
  assistantFallback?: boolean | CommandMenuAssistantFallback;
  /** 弹窗最大宽度预设 */
  size?: CommandMenuSize;
  /** 是否在面板底部显示键盘操作提示栏 */
  showFooter?: boolean;
  /** 覆盖组件内部默认文案 */
  labels?: Partial<CommandMenuLabels>;
  /** 选中叶子命令后的回调；助手兜底项同时传递当前输入 query */
  onSelect?: (id: string, query?: string) => void;
}
const DEFAULT_COMMAND_MENU_LABELS: CommandMenuLabels = {
  trigger: "搜索命令…",
  placeholder: "输入命令或关键词…",
  title: "命令面板",
  description: "输入关键字过滤并按回车执行命令",
  empty: "没有匹配的命令",
  back: "返回上一级",
  selectHint: "选择",
  runHint: "运行",
  executeHint: "执行",
  backHint: "返回",
  closeHint: "关闭",
  openHint: "打开",
  assistantHeading: "智能助手",
  assistantPrompt: (query) => `询问助手关于 “${query}”`,
};

const ShortcutKeys = ({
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

const CommandSearchBar = ({
  hasBack,
  title,
  placeholder,
  backLabel,
  surface,
  inline,
  onBack,
}: {
  hasBack: boolean;
  title: string;
  placeholder: string;
  backLabel: string;
  surface: CommandMenuSurface;
  inline: boolean;
  onBack: () => void;
}) => (
  <div
    data-slot="command-menu-search"
    className={cn(
      "flex items-center gap-2.5 border-b border-solid border-border/75 dark:border-white/8",
      surface === "classic" ? "h-13 px-4" : surface === "clean" ? "h-12 px-3.5" : "px-3.5 py-3",
    )}
  >
    {hasBack ? (
      <button
        type="button"
        aria-label={backLabel}
        onClick={onBack}
        className="inline-flex size-6 shrink-0 cursor-pointer items-center justify-center rounded-md border border-solid border-border/80 bg-secondary/80 text-foreground transition-colors outline-none hover:bg-accent focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring dark:border-white/10 dark:bg-white/8"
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
  labels,
}: {
  surface: CommandMenuSurface;
  shortcutKey: string;
  lastRunLabel: string | null;
  labels: CommandMenuLabels;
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
        <span>{labels.selectHint}</span>
        <kbd className={cn(commandMenuKbdVariants({ surface }), "ml-1.5")}>↵</kbd>
        <span>{labels.runHint}</span>
      </span>
    )}
    <span
      aria-hidden="true"
      className="hidden shrink-0 items-center gap-1 @min-[24rem]/cm:inline-flex"
    >
      <kbd className={commandMenuKbdVariants({ surface })}>⌘</kbd>
      <kbd className={commandMenuKbdVariants({ surface })}>{shortcutKey.toUpperCase()}</kbd>
      <span className="ml-0.5">{labels.openHint}</span>
    </span>
  </div>
);

const DefaultFooterBar = ({
  hasBack,
  surface,
  labels,
}: {
  hasBack: boolean;
  surface: CommandMenuSurface;
  labels: CommandMenuLabels;
}) => (
  <div
    data-slot="command-footer"
    className="flex items-center justify-between gap-3 border-t border-solid border-border/75 bg-secondary/35 px-3.5 py-2 text-[11px] text-muted-foreground dark:border-white/8 dark:bg-white/[0.03]"
  >
    <div className="flex items-center gap-3">
      <span className="inline-flex items-center gap-1.5">
        <kbd className={commandMenuKbdVariants({ surface })}>↑↓</kbd>
        <span>{labels.selectHint}</span>
      </span>
      <span className="inline-flex items-center gap-1.5">
        <kbd className={commandMenuKbdVariants({ surface })}>↵</kbd>
        <span>{labels.executeHint}</span>
      </span>
      {hasBack ? (
        <span className="inline-flex items-center gap-1.5">
          <kbd className={commandMenuKbdVariants({ surface })}>⌫</kbd>
          <span>{labels.backHint}</span>
        </span>
      ) : null}
    </div>
    <span className="inline-flex items-center gap-1.5">
      <kbd className={commandMenuKbdVariants({ surface })}>ESC</kbd>
      <span>{labels.closeHint}</span>
    </span>
  </div>
);

const CommandFooterBar = ({
  hasBack,
  surface,
  shortcutKey,
  lastRunLabel,
  labels,
}: {
  hasBack: boolean;
  surface: CommandMenuSurface;
  shortcutKey: string;
  lastRunLabel: string | null;
  labels: CommandMenuLabels;
}) => {
  if (surface !== "default") {
    return (
      <StyledFooterBar
        lastRunLabel={lastRunLabel}
        shortcutKey={shortcutKey}
        surface={surface}
        labels={labels}
      />
    );
  }
  return <DefaultFooterBar hasBack={hasBack} surface={surface} labels={labels} />;
};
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

const CommandPagesView = (p: CommandPagesViewProps) => {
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

function resolveMenuConfig(props: CommandMenuProps, labels: CommandMenuLabels) {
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

const useCommandMenuState = (props: CommandMenuProps) => {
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
