// 本文件由 scripts/generate-registry.mjs 从组件源码生成，请勿手工修改。
"use client";

/**
 * SelectionActions：划词选中文本的 AI 浮动微编辑条，
 * 集成自然语言改写输入、格式切换钮、语气/翻译下拉子菜单、一键复制与溢出更多菜单。
 */

import { cn } from "@/lib/utils";
import { Menu as BaseMenu } from "@base-ui/react/menu";
import { cva } from "class-variance-authority";
import { ArrowUp, Check, ChevronDown, Copy, Loader2, MoreHorizontal, Sparkles } from "lucide-react";
import {
  Fragment,
  type ComponentProps,
  type FormEvent,
  type KeyboardEvent as ReactKeyboardEvent,
  type ReactNode,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";

/** SelectionActions 默认文案，可经 labels 覆盖 */
export const DEFAULT_SELECTION_ACTIONS_LABELS: SelectionActionsLabels = {
  toolbar: "选中文本智能操作",
  more: "更多操作",
  submit: "提交修改指令",
  copy: "复制选中文本",
  copied: "已复制选中文本",
};

/** 行内指令输入框的默认占位提示 */
export const SELECTION_ACTIONS_DEFAULT_PLACEHOLDER = "描述修改意图…";

export const SELECTION_ACTIONS_FOCUS_RING =
  "outline-none focus-visible:border-ring focus-visible:outline-2 focus-visible:outline-solid focus-visible:-outline-offset-2 focus-visible:outline-ring";

export const selectionActionsBarVariants = cva(
  "inline-flex max-w-full flex-wrap items-center gap-0.5 rounded-2xl border border-solid p-1 text-xs backdrop-blur-xl transition-[border-color,box-shadow] duration-(--ui-duration-fast) sm:flex-nowrap sm:rounded-full sm:py-1 sm:pr-1.5 sm:pl-2.5",
  {
    variants: {
      surface: {
        card: "border-border/90 bg-card/95 text-foreground shadow-[0_1px_2px_rgba(15,23,42,0.05),0_12px_32px_-12px_rgba(15,23,42,0.2)] focus-within:border-foreground/25 dark:border-white/12 dark:bg-card/95 dark:shadow-[0_14px_36px_-10px_rgba(0,0,0,0.75)] dark:focus-within:border-white/24",
        obsidian:
          "border-white/12 bg-zinc-950/95 text-zinc-100 shadow-[0_14px_38px_-10px_rgba(0,0,0,0.68),inset_0_1px_0_rgba(255,255,255,0.08)] focus-within:border-white/25",
      },
    },
    defaultVariants: {
      surface: "card",
    },
  },
);

export const selectionActionsButtonVariants = cva(
  "inline-flex h-7 shrink-0 cursor-pointer items-center justify-center gap-1.5 rounded-full border border-solid border-transparent font-sans text-xs font-medium transition-[background-color,color,transform] duration-(--ui-duration-fast) active:scale-[0.97] disabled:cursor-not-allowed disabled:opacity-45",
  {
    variants: {
      surface: {
        card: "text-foreground/85 hover:bg-secondary hover:text-foreground dark:hover:bg-white/[0.08]",
        obsidian: "text-zinc-200 hover:bg-white/10 hover:text-white",
      },
      iconOnly: {
        true: "w-7 px-0",
        false: "px-2.5",
      },
      active: {
        true: "",
        false: "",
      },
    },
    compoundVariants: [
      {
        surface: "card",
        active: true,
        className: "bg-foreground text-background hover:bg-foreground/90 hover:text-background",
      },
      {
        surface: "obsidian",
        active: true,
        className: "bg-white text-zinc-950 hover:bg-zinc-200 hover:text-zinc-950",
      },
    ],
    defaultVariants: {
      surface: "card",
      iconOnly: false,
      active: false,
    },
  },
);

export const selectionActionsSubmitVariants = cva(
  "inline-flex size-6 shrink-0 cursor-pointer items-center justify-center rounded-full border border-solid border-transparent transition-[background-color,color,transform,opacity] duration-(--ui-duration-fast) active:scale-[0.94] disabled:cursor-not-allowed",
  {
    variants: {
      surface: {
        card: "bg-foreground text-background hover:bg-foreground/90 disabled:bg-secondary disabled:text-muted-foreground disabled:opacity-65",
        obsidian:
          "bg-white text-zinc-950 hover:bg-zinc-200 disabled:bg-white/10 disabled:text-zinc-500 disabled:opacity-80",
      },
    },
    defaultVariants: {
      surface: "card",
    },
  },
);

export const selectionActionsMenuPopupVariants = cva(
  "min-w-44 overflow-hidden rounded-xl border border-solid p-1 font-sans text-xs backdrop-blur-xl outline-none",
  {
    variants: {
      surface: {
        card: "border-border/90 bg-popover/98 text-popover-foreground shadow-[0_12px_32px_-12px_rgba(15,23,42,0.24)] dark:border-white/12 dark:shadow-[0_16px_38px_-10px_rgba(0,0,0,0.78)]",
        obsidian:
          "border-white/12 bg-zinc-950/96 text-zinc-100 shadow-[0_16px_38px_-10px_rgba(0,0,0,0.82)]",
      },
    },
    defaultVariants: {
      surface: "card",
    },
  },
);

export const selectionActionsMenuItemVariants = cva(
  "flex w-full cursor-pointer items-center justify-between gap-3 rounded-lg px-2.5 py-1.5 text-left text-xs transition-colors outline-none data-[disabled]:cursor-not-allowed data-[disabled]:opacity-40",
  {
    variants: {
      surface: {
        card: "text-foreground data-[highlighted]:bg-secondary data-[highlighted]:text-foreground",
        obsidian: "text-zinc-200 data-[highlighted]:bg-white/10 data-[highlighted]:text-white",
      },
    },
    defaultVariants: {
      surface: "card",
    },
  },
);
export interface SelectionActionOption {
  /** 子指令唯一标识 */
  id: string;
  /** 菜单项文案 */
  label: string;
  /** 可选简短说明 */
  description?: string;
  /** 可选前置图标 */
  icon?: ReactNode;
  /** 可选快捷键提示（例如 "⌘E"） */
  shortcut?: string;
  /** 是否禁用该选项 */
  disabled?: boolean;
}

export interface SelectionActionItem {
  /** 指令唯一标识 */
  id: string;
  /** 按钮文案（iconOnly 模式下仍作为 aria-label 与 title 保留） */
  label: string;
  /** 可选前置图标 */
  icon?: ReactNode;
  /** 可选快捷键提示（例如 "⌘R"） */
  shortcut?: string;
  /** 仅展示图标（适合加粗、斜体、代码等紧凑排版按钮） */
  iconOnly?: boolean;
  /** 切换态激活标记（自动同步 aria-pressed 与高亮底色） */
  active?: boolean;
  /** 是否禁用该按钮 */
  disabled?: boolean;
  /** 在此按钮之前渲染发丝分隔线 */
  separatorBefore?: boolean;
  /** 传入后转为下拉子菜单触发器（如「语气」「翻译」分组） */
  children?: SelectionActionOption[];
}

/** 浮条表面质感：card 跟随主题发丝卡片、obsidian 曜石暗色浮条 */
export type SelectionActionsSurface = "card" | "obsidian";

/** SelectionActions 内部生成的文案 */
export interface SelectionActionsLabels {
  /** 工具条的无障碍名称 */
  toolbar: string;
  /** 溢出菜单按钮的无障碍名称 */
  more: string;
  /** 指令提交按钮的无障碍名称 */
  submit: string;
  /** 复制按钮的无障碍名称 */
  copy: string;
  /** 复制成功后复制按钮的无障碍名称 */
  copied: string;
}

export interface SelectionActionsProps extends Omit<ComponentProps<"div">, "children" | "onCopy"> {
  /** 当前选中的文本内容 */
  selectedText?: string;
  /** 可选紧凑排版切换按钮组（如加粗 / 斜体 / 行内代码） */
  formatActions?: SelectionActionItem[];
  /** 主快捷动作列表，支持普通按钮与带 children 的下拉子菜单；由使用者提供，缺省不渲染 */
  actions?: SelectionActionItem[];
  /** 可选溢出折叠菜单项（渲染为末尾「更多」按钮） */
  moreActions?: SelectionActionOption[];
  /** 是否显示行内自然语言改写输入框，默认 true；需同时提供 onSubmitInstruction */
  showInput?: boolean;
  /** 是否显示内置一键复制选中文本按钮，默认 false */
  showCopy?: boolean;
  /** 行内输入框占位提示（同时作为输入框无障碍名称），默认 "描述修改意图…" */
  placeholder?: string;
  /** 受控的行内指令输入值 */
  instruction?: string;
  /** 非受控的行内指令初始值 */
  defaultInstruction?: string;
  /** 行内指令输入值变化回调（提交后回报空字符串） */
  onInstructionChange?: (instruction: string) => void;
  /** 浮条表面质感，默认 "card" */
  surface?: SelectionActionsSurface;
  /** 是否处于处理中状态 */
  loading?: boolean;
  /** 点击任意快捷动作、格式切换或子菜单项回调；未提供时不渲染动作按钮 */
  onAction?: (actionId: string, selectedText: string) => void;
  /** 提交自定义自然语言指令回调；未提供时不渲染行内输入框 */
  onSubmitInstruction?: (instruction: string, selectedText: string) => void;
  /** 点击内置复制按钮时的回调（组件已写入剪贴板） */
  onCopy?: (selectedText: string) => void;
  /** 覆盖组件内部文案 */
  labels?: Partial<SelectionActionsLabels>;
}
interface SelectionDropdownProps {
  label: string;
  icon?: ReactNode;
  iconOnly?: boolean;
  options: SelectionActionOption[];
  disabled: boolean;
  selectedText: string;
  surface: SelectionActionsSurface;
  align?: "start" | "end";
  onSelect?: (actionId: string, selectedText: string) => void;
}

const DropdownMenuOptions = ({
  options,
  selectedText,
  surface,
  onSelect,
}: {
  options: SelectionActionOption[];
  selectedText: string;
  surface: SelectionActionsSurface;
  onSelect?: (actionId: string, selectedText: string) => void;
}) => {
  const mutedCls = surface === "obsidian" ? "text-zinc-400" : "text-muted-foreground";
  return (
    <>
      {options.map((opt) => (
        <BaseMenu.Item
          key={opt.id}
          disabled={opt.disabled}
          onClick={() => onSelect?.(opt.id, selectedText)}
          className={selectionActionsMenuItemVariants({ surface })}
        >
          <span className="flex min-w-0 items-center gap-2">
            {opt.icon && <span className="shrink-0 opacity-75">{opt.icon}</span>}
            <span className="flex min-w-0 flex-col">
              <span className="truncate font-medium">{opt.label}</span>
              {opt.description && (
                <span className={cn("truncate text-[11px]", mutedCls)}>{opt.description}</span>
              )}
            </span>
          </span>
          {opt.shortcut && (
            <kbd aria-hidden="true" className={cn("shrink-0 font-mono text-[10px]", mutedCls)}>
              {opt.shortcut}
            </kbd>
          )}
        </BaseMenu.Item>
      ))}
    </>
  );
};

const SelectionDropdownButton = (p: SelectionDropdownProps) => (
  <BaseMenu.Root disabled={p.disabled}>
    <BaseMenu.Trigger
      render={
        <button
          type="button"
          disabled={p.disabled}
          aria-label={p.iconOnly ? p.label : undefined}
          title={p.iconOnly ? p.label : undefined}
          onMouseDown={(e) => e.preventDefault()}
          className={cn(
            selectionActionsButtonVariants({ surface: p.surface, iconOnly: Boolean(p.iconOnly) }),
            SELECTION_ACTIONS_FOCUS_RING,
          )}
        >
          {p.icon}
          {!p.iconOnly && (
            <>
              <span>{p.label}</span>
              <ChevronDown aria-hidden="true" className="size-3 opacity-60" />
            </>
          )}
        </button>
      }
    />
    <BaseMenu.Portal>
      <BaseMenu.Positioner
        side="bottom"
        align={p.align ?? "start"}
        sideOffset={8}
        collisionPadding={12}
        className="z-(--ui-z-popover)"
      >
        <BaseMenu.Popup
          data-slot="selection-actions-menu"
          className={selectionActionsMenuPopupVariants({ surface: p.surface })}
        >
          <DropdownMenuOptions
            options={p.options}
            selectedText={p.selectedText}
            surface={p.surface}
            onSelect={p.onSelect}
          />
        </BaseMenu.Popup>
      </BaseMenu.Positioner>
    </BaseMenu.Portal>
  </BaseMenu.Root>
);

const SelectionOverflowMenu = ({
  label,
  options,
  loading,
  selectedText,
  surface,
  onAction,
}: {
  label: string;
  options: SelectionActionOption[];
  loading: boolean;
  selectedText: string;
  surface: SelectionActionsSurface;
  onAction?: (actionId: string, selectedText: string) => void;
}) => (
  <SelectionDropdownButton
    label={label}
    icon={<MoreHorizontal aria-hidden="true" className="size-3.5 opacity-75" />}
    iconOnly
    options={options}
    disabled={loading}
    selectedText={selectedText}
    surface={surface}
    align="end"
    onSelect={onAction}
  />
);
const SelectionDivider = ({ surface }: { surface: SelectionActionsSurface }) => (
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

const SelectionInstructionForm = (p: SelectionFormProps) => {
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

const SelectionCopyButton = ({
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

const SelectionActionGroup = (p: ActionGroupProps) => (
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
interface UtilityGroupProps {
  showCopy: boolean;
  moreActions?: SelectionActionOption[];
  showDivider: boolean;
  loading: boolean;
  selectedText: string;
  surface: SelectionActionsSurface;
  labels: SelectionActionsLabels;
  onAction?: (actionId: string, selectedText: string) => void;
  onCopy?: (selectedText: string) => void;
}

const SelectionUtilityGroup = (p: UtilityGroupProps) => {
  // 溢出菜单项同样是业务动作：未提供 onAction 时不渲染入口
  const hasMore = Boolean(p.onAction && p.moreActions && p.moreActions.length > 0);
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
            copyLabel={p.labels.copy}
            copiedLabel={p.labels.copied}
            onCopy={p.onCopy}
          />
        )}
        {hasMore && (
          <SelectionOverflowMenu
            label={p.labels.more}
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
  actions?: SelectionActionItem[];
  moreActions?: SelectionActionOption[];
  showInput: boolean;
  showCopy: boolean;
  loading: boolean;
  selectedText: string;
  surface: SelectionActionsSurface;
  labels: SelectionActionsLabels;
  onAction?: (actionId: string, selectedText: string) => void;
  onCopy?: (selectedText: string) => void;
}

const SelectionActionSection = ({
  items,
  showDivider,
  loading,
  selectedText,
  surface,
  onAction,
}: {
  items?: SelectionActionItem[];
  showDivider: boolean;
  loading: boolean;
  selectedText: string;
  surface: SelectionActionsSurface;
  onAction?: (actionId: string, selectedText: string) => void;
}) => {
  if (!onAction || !items?.length) return null;
  return (
    <>
      {showDivider && <SelectionDivider surface={surface} />}
      <SelectionActionGroup
        items={items}
        loading={loading}
        selectedText={selectedText}
        surface={surface}
        onAction={onAction}
      />
    </>
  );
};

const SelectionToolbarSections = (p: ToolbarSectionsProps) => {
  const hasFormat = Boolean(p.onAction && p.formatActions?.length);
  const hasActions = Boolean(p.onAction && p.actions?.length);
  return (
    <>
      <SelectionActionSection
        items={p.formatActions}
        showDivider={p.showInput}
        loading={p.loading}
        selectedText={p.selectedText}
        surface={p.surface}
        onAction={p.onAction}
      />
      <SelectionActionSection
        items={p.actions}
        showDivider={p.showInput || hasFormat}
        loading={p.loading}
        selectedText={p.selectedText}
        surface={p.surface}
        onAction={p.onAction}
      />
      <SelectionUtilityGroup
        showCopy={p.showCopy}
        moreActions={p.moreActions}
        showDivider={p.showInput || hasFormat || hasActions}
        loading={p.loading}
        selectedText={p.selectedText}
        surface={p.surface}
        labels={p.labels}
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
    actions,
    moreActions,
    showInput = true,
    showCopy = false,
    placeholder = SELECTION_ACTIONS_DEFAULT_PLACEHOLDER,
    instruction,
    defaultInstruction = "",
    onInstructionChange,
    surface = "card",
    loading = false,
    onAction,
    onSubmitInstruction,
    onCopy,
    labels,
    className,
    ...rest
  } = props;
  return {
    selectedText,
    formatActions,
    actions,
    moreActions,
    // 行内输入框的提交是业务动作：未提供 onSubmitInstruction 时不渲染
    showInput: showInput && Boolean(onSubmitInstruction),
    showCopy,
    placeholder,
    instruction,
    defaultInstruction,
    onInstructionChange,
    surface,
    loading,
    onAction,
    onSubmitInstruction,
    onCopy,
    labels,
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

/** 行内指令输入值：受控时以 instruction 为准，非受控时内部维护 */
const useInstruction = ({
  instruction,
  defaultInstruction,
  onInstructionChange,
}: Pick<SelectionActionsProps, "instruction" | "defaultInstruction" | "onInstructionChange">) => {
  const [internal, setInternal] = useState(defaultInstruction ?? "");
  const controlled = instruction !== undefined;
  const value = instruction ?? internal;
  const setValue = (next: string) => {
    if (!controlled) setInternal(next);
    onInstructionChange?.(next);
  };
  return [value, setValue] as const;
};

export const SelectionActions = (props: SelectionActionsProps) => {
  const o = extractSelectionOpts(props);
  const labels = useMemo(() => ({ ...DEFAULT_SELECTION_ACTIONS_LABELS, ...o.labels }), [o.labels]);
  const [instruction, setInstruction] = useInstruction(o);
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
      aria-label={labels.toolbar}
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
          submitLabel={labels.submit}
          loading={o.loading}
          surface={o.surface}
          onChange={setInstruction}
          onSubmit={handleSubmit}
        />
      )}
      <SelectionToolbarSections {...o} labels={labels} />
    </div>
  );
};
