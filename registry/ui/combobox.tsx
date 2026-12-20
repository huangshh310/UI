// 本文件由 scripts/generate-registry.mjs 从组件源码生成，请勿手工修改。
"use client";

/**
 * Combobox：支持关键词过滤、分组、头像/色点、动态创建、命中高亮、清空与多选可移除芯片的组合选择器。
 * 内置实时过滤、方向键高亮、多重选择芯片与完整的无障碍组合框语义。
 */

import { cn } from "@/lib/utils";
import { Combobox as BaseCombobox } from "@base-ui/react/combobox";
import { cva, type VariantProps } from "class-variance-authority";
import { Check, ChevronDown, LoaderCircle, Plus, Search, X } from "lucide-react";
import {
  type CSSProperties,
  type KeyboardEvent,
  type ReactNode,
  useId,
  useMemo,
  useState,
} from "react";

export const comboboxGroupVariants = cva(
  "group relative flex w-full items-center gap-1.5 border border-solid font-sans transition-[border-color,box-shadow,background-color] duration-(--ui-duration-fast) focus-within:border-ring focus-within:ring-1 focus-within:ring-ring focus-within:ring-inset data-disabled:pointer-events-none data-disabled:opacity-50",
  {
    variants: {
      variant: {
        default:
          "border-input bg-card shadow-2xs hover:border-foreground/22 dark:hover:border-white/22",
        filled:
          "border-transparent bg-secondary/75 hover:bg-secondary focus-within:bg-card dark:bg-white/7 dark:hover:bg-white/11",
        elevated:
          "border-border/85 bg-card shadow-[0_2px_8px_-2px_rgba(0,0,0,0.06),0_1px_2px_rgba(0,0,0,0.04)] hover:border-foreground/20 dark:border-white/12 dark:shadow-[0_4px_16px_-4px_rgba(0,0,0,0.5)]",
      },
      size: {
        sm: "min-h-8 px-2.5 py-1 text-xs",
        md: "min-h-9.5 px-3 py-1.5 text-sm",
        lg: "min-h-11 px-3.5 py-2 text-sm",
      },
      radius: {
        md: "rounded-lg",
        lg: "rounded-xl",
        pill: "rounded-full",
      },
      invalid: {
        true: "border-destructive hover:border-destructive focus-within:border-destructive focus-within:ring-destructive dark:border-destructive dark:hover:border-destructive",
        false: "",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "md",
      radius: "md",
      invalid: false,
    },
  },
);

export const comboboxPopupVariants = cva(
  "@container/cbx min-w-(--anchor-width) origin-(--transform-origin) overflow-hidden border border-solid text-popover-foreground outline-none transition-[transform,opacity] duration-(--ui-duration-normal) ease-[cubic-bezier(0.34,1.56,0.64,1)] data-starting-style:-translate-y-1 data-starting-style:scale-[0.97] data-starting-style:opacity-0 data-ending-style:-translate-y-0.5 data-ending-style:scale-[0.98] data-ending-style:opacity-0",
  {
    variants: {
      surface: {
        default:
          "border-border/80 bg-popover/96 backdrop-blur-xl shadow-[0_10px_30px_-8px_rgba(0,0,0,0.12),0_2px_6px_-1px_rgba(0,0,0,0.04)] dark:border-white/10 dark:bg-popover/95 dark:shadow-[0_18px_40px_-10px_rgba(0,0,0,0.65)]",
        clean:
          "border-border/85 bg-popover shadow-[0_12px_28px_-10px_rgba(0,0,0,0.16),0_1px_2px_0_rgba(0,0,0,0.05)] dark:border-white/12 dark:shadow-[0_18px_40px_-10px_rgba(0,0,0,0.65)]",
        classic:
          "border-border/85 bg-muted/95 p-1 shadow-[0_14px_34px_-10px_rgba(0,0,0,0.16),0_2px_6px_-1px_rgba(0,0,0,0.05)] dark:border-white/12 dark:shadow-[0_20px_44px_-10px_rgba(0,0,0,0.7)]",
      },
      radius: {
        md: "rounded-xl",
        lg: "rounded-2xl",
        pill: "rounded-2xl",
      },
    },
    compoundVariants: [
      {
        surface: "classic",
        className: "rounded-[18px]",
      },
    ],
    defaultVariants: {
      surface: "default",
      radius: "md",
    },
  },
);

export const comboboxItemVariants = cva(
  "group/item flex cursor-pointer items-center justify-between gap-2.5 font-sans text-foreground outline-none select-none transition-colors duration-(--ui-duration-instant) data-highlighted:bg-accent data-highlighted:text-accent-foreground data-disabled:pointer-events-none data-disabled:opacity-45",
  {
    variants: {
      surface: {
        default: "rounded-lg px-2.5 py-1.5 text-sm",
        clean: "min-h-8 rounded-md px-2 py-1 text-[13px]",
        classic: "min-h-9 rounded-[9px] px-2.5 py-1.5 text-[13px]",
      },
    },
    defaultVariants: {
      surface: "default",
    },
  },
);

export const comboboxDotVariants = cva("size-1.5 shrink-0 rounded-full", {
  variants: {
    dot: {
      signal: "bg-signal",
      success: "bg-emerald-500",
      warning: "bg-amber-500",
      destructive: "bg-destructive",
      muted: "bg-muted-foreground/55",
    },
  },
});
export type ComboboxVariant = NonNullable<VariantProps<typeof comboboxGroupVariants>["variant"]>;
export type ComboboxSize = NonNullable<VariantProps<typeof comboboxGroupVariants>["size"]>;
export type ComboboxRadius = NonNullable<VariantProps<typeof comboboxGroupVariants>["radius"]>;
export type ComboboxDot = NonNullable<VariantProps<typeof comboboxDotVariants>["dot"]>;
export type ComboboxSurface = "default" | "clean" | "classic";

export interface ComboboxOption {
  value: string;
  label: string;
  /** 选项同行辅助说明（例如角色或副标题） */
  hint?: string;
  /** 选项下方补充说明 */
  description?: string;
  /** 选项左侧图标或自定义微件 */
  icon?: ReactNode;
  /** 选项头像：图片地址或传 true 自动生成首字母头像 */
  avatar?: string | true;
  /** 选项左侧自定义颜色圆点（支持 --ui-* 变量或 CSS 色值） */
  color?: string;
  /** 选项右侧紧凑附加文本（例如版本号或角色） */
  badge?: string;
  /** 选项左侧状态圆点颜色 */
  dot?: ComboboxDot;
  /** 所属分组标题；相同 group 的选项自动归入同一分组 */
  group?: string;
  /** 额外参与搜索过滤的关键词 */
  keywords?: readonly string[];
  disabled?: boolean;
}

/** 组件内部生成的全部文案；含变量的文案为函数 */
export interface ComboboxLabels {
  /** 未提供 placeholder 时的输入框占位文本 */
  placeholder: string;
  /** 无匹配结果时的提示 */
  empty: string;
  /** 远程检索中的状态提示 */
  loading: string;
  /** 创建新选项行的文案 */
  create: (text: string) => string;
  /** 清除按钮的无障碍名称 */
  clear: string;
  /** 展开按钮的无障碍名称 */
  toggle: string;
  /** 多选芯片移除按钮的无障碍名称 */
  removeTag: (label: string) => string;
  /** 折叠芯片计数徽章的提示 */
  hiddenTags: (count: number) => string;
  /** 页脚已选计数 */
  selectedCount: (count: number) => string;
  /** 页脚键盘提示：方向键 */
  navigateHint: string;
  /** 页脚键盘提示：单选回车 */
  selectHint: string;
  /** 页脚键盘提示：多选回车 */
  toggleHint: string;
}

interface ComboboxBaseProps {
  /** 候选项列表 */
  options: ComboboxOption[];
  /** 标签文本，自动关联到搜索输入框 */
  label?: string;
  /** 输入框占位文本 */
  placeholder?: string;
  /** 视觉风格：标准描边、柔灰填充或轻浮雕 */
  variant?: ComboboxVariant;
  /** 视觉表面：default（经典基础）、clean（极简单层卡片）或 classic（外层灰托盘嵌卡） */
  surface?: ComboboxSurface;
  /** 触发器高度尺寸 */
  size?: ComboboxSize;
  /** 圆角风格 */
  radius?: ComboboxRadius;
  /** 输入框前置装饰图标（不传时可通过 showSearchIcon 显示默认搜索图标） */
  prefix?: ReactNode;
  /** 是否显示前置搜索图标，默认否 */
  showSearchIcon?: boolean;
  /** 搜索关键词变化时调用（可用于异步远程检索） */
  onInputValueChange?: (query: string) => void;
  /** 是否处于远程检索中 */
  loading?: boolean;
  /** 是否允许点击清除按钮清空选中值（default 表面默认是，clean/classic 默认否） */
  clearable?: boolean;
  /** 当输入关键词无精确匹配时，是否显示创建新选项行 */
  creatable?: boolean;
  /** 自定义创建新项对象，不传时默认生成 { value, label } */
  onCreate?: (text: string) => ComboboxOption | void;
  /** 多选模式下最多展示的芯片数量，超出部分折叠为 +N 计数徽章 */
  maxVisibleTags?: number;
  /** 是否在下拉面板底部显示已选计数与键盘提示栏 */
  showFooter?: boolean;
  /** 受控的下拉面板展开状态 */
  open?: boolean;
  /** 非受控的初始展开状态 */
  defaultOpen?: boolean;
  /** 下拉面板展开状态变化时触发 */
  onOpenChange?: (open: boolean) => void;
  /** 下方辅助提示文案 */
  hint?: string;
  /** 错误校验文案（传入时触发错误边框与 aria-invalid） */
  error?: string;
  name?: string;
  disabled?: boolean;
  /** 只读：可聚焦与浏览但不可修改选中值 */
  readOnly?: boolean;
  required?: boolean;
  /** 覆盖组件内部文案 */
  labels?: Partial<ComboboxLabels>;
  className?: string;
  style?: CSSProperties;
  "aria-label"?: string;
}

export interface ComboboxSingleProps extends ComboboxBaseProps {
  /** 单选模式（默认） */
  multiple?: false;
  /** 受控选中值；null 表示未选 */
  value?: string | null;
  /** 非受控初始选中值 */
  defaultValue?: string | null;
  /** 选中值变化时调用 */
  onValueChange?: (value: string | null) => void;
}

export interface ComboboxMultipleProps extends ComboboxBaseProps {
  /** 开启多选可移除芯片模式 */
  multiple: true;
  /** 受控选中值数组 */
  value?: string[];
  /** 非受控初始选中值数组 */
  defaultValue?: string[];
  /** 选中值数组变化时调用 */
  onValueChange?: (value: string[]) => void;
}

export type ComboboxProps = ComboboxSingleProps | ComboboxMultipleProps;
const ACTION_BTN_CLASSES =
  "inline-flex size-5.5 shrink-0 cursor-pointer items-center justify-center rounded-md border-0 bg-transparent text-muted-foreground outline-none transition-colors duration-(--ui-duration-fast) hover:bg-accent hover:text-foreground focus-visible:outline-2 focus-visible:outline-ring";

const ComboboxLabel = ({ htmlFor, label }: { htmlFor: string; label?: string }) =>
  label ? (
    <label htmlFor={htmlFor} className="text-[13px] font-medium tracking-tight text-foreground">
      {label}
    </label>
  ) : null;

const ComboboxFeedback = ({ id, hint, error }: { id: string; hint?: string; error?: string }) => {
  if (error) {
    return (
      <p id={id} role="alert" className="m-0 text-xs text-destructive">
        {error}
      </p>
    );
  }
  if (hint) {
    return (
      <p id={id} className="m-0 text-xs text-muted-foreground">
        {hint}
      </p>
    );
  }
  return null;
};

const LeadingIcon = ({
  prefix,
  showSearchIcon,
}: {
  prefix?: ReactNode;
  showSearchIcon: boolean;
}) => {
  if (prefix) {
    return (
      <span aria-hidden="true" className="inline-flex shrink-0 text-muted-foreground">
        {prefix}
      </span>
    );
  }
  if (showSearchIcon) {
    return <Search aria-hidden="true" className="size-3.5 shrink-0 text-muted-foreground" />;
  }
  return null;
};

interface ControlCommonProps {
  id: string;
  ariaLabel?: string;
  describedBy?: string;
  placeholder: string;
  groupClassName: string;
  prefix?: ReactNode;
  showSearchIcon: boolean;
  clearable: boolean;
  invalid: boolean;
  labels: ComboboxLabels;
  onKeyDown?: (e: KeyboardEvent<HTMLInputElement>) => void;
}

const SingleControl = ({ labels, ...p }: ControlCommonProps) => (
  <BaseCombobox.InputGroup className={p.groupClassName}>
    <LeadingIcon prefix={p.prefix} showSearchIcon={p.showSearchIcon} />
    <BaseCombobox.Input
      id={p.id}
      aria-label={p.ariaLabel}
      aria-describedby={p.describedBy}
      aria-invalid={p.invalid ? true : undefined}
      onKeyDown={p.onKeyDown}
      placeholder={p.placeholder}
      className="h-full w-full min-w-0 appearance-none border-0 bg-transparent p-0 text-sm text-foreground outline-none placeholder:text-muted-foreground"
    />
    {p.clearable ? (
      <BaseCombobox.Clear aria-label={labels.clear} className={ACTION_BTN_CLASSES}>
        <X aria-hidden="true" className="size-3.5" />
      </BaseCombobox.Clear>
    ) : null}
    <BaseCombobox.Trigger aria-label={labels.toggle} className={ACTION_BTN_CLASSES}>
      <ChevronDown
        aria-hidden="true"
        className="size-3.5 transition-transform duration-(--ui-duration-normal) ease-[cubic-bezier(0.34,1.56,0.64,1)] group-data-popup-open:rotate-180"
      />
    </BaseCombobox.Trigger>
  </BaseCombobox.InputGroup>
);

const SelectedChip = ({
  item,
  surface,
  labels,
}: {
  item: ComboboxOption;
  surface: ComboboxSurface;
  labels: ComboboxLabels;
}) => (
  <BaseCombobox.Chip
    className={cn(
      "inline-flex max-w-40 min-w-0 items-center gap-1.5 text-xs font-medium text-foreground",
      surface === "classic"
        ? "h-7 rounded-lg border border-solid border-border bg-card py-0.5 pr-1.5 pl-1.5 shadow-2xs"
        : surface === "clean"
          ? "h-6 rounded-md border-0 bg-muted/80 py-0.5 pr-1 pl-1.5"
          : "rounded-md border border-solid border-border/80 bg-secondary/75 py-0.5 pr-1 pl-1.5 leading-4 dark:border-white/10 dark:bg-white/8",
    )}
  >
    {item.avatar ? (
      <ComboboxAvatar avatar={item.avatar} label={item.label} sizeClass="size-4 text-[8.5px]" />
    ) : (
      <ComboboxDotIndicator color={item.color} dot={item.dot} />
    )}
    <span className="truncate">{item.label}</span>
    <BaseCombobox.ChipRemove
      aria-label={labels.removeTag(item.label)}
      className="inline-flex size-3.5 shrink-0 cursor-pointer items-center justify-center rounded border-0 bg-transparent p-0 text-muted-foreground transition-colors hover:bg-accent hover:text-foreground"
    >
      <X aria-hidden="true" className="size-2.5" />
    </BaseCombobox.ChipRemove>
  </BaseCombobox.Chip>
);

interface MultiChipsControlProps extends ControlCommonProps {
  surface: ComboboxSurface;
  maxVisibleTags?: number;
  onAnchorMount: (el: HTMLDivElement | null) => void;
}

const ChipsValueList = ({
  selected,
  surface,
  maxVisibleTags,
  labels,
  inputProps,
}: {
  selected: ComboboxOption[];
  surface: ComboboxSurface;
  maxVisibleTags?: number;
  labels: ComboboxLabels;
  inputProps: {
    id: string;
    ariaLabel?: string;
    describedBy?: string;
    invalid: boolean;
    placeholder: string;
    onKeyDown?: (e: KeyboardEvent<HTMLInputElement>) => void;
  };
}) => {
  const limit = maxVisibleTags ?? selected.length;
  const visible = selected.slice(0, limit);
  const hiddenCount = Math.max(0, selected.length - visible.length);
  return (
    <>
      {visible.map((item) => (
        <SelectedChip item={item} key={item.value} surface={surface} labels={labels} />
      ))}
      {hiddenCount > 0 ? (
        <span
          className="inline-flex h-6 shrink-0 items-center rounded-md bg-muted px-1.5 text-xs font-medium tabular-nums text-muted-foreground"
          title={labels.hiddenTags(hiddenCount)}
        >
          +{hiddenCount}
        </span>
      ) : null}
      <BaseCombobox.Input
        id={inputProps.id}
        aria-label={inputProps.ariaLabel}
        aria-describedby={inputProps.describedBy}
        aria-invalid={inputProps.invalid ? true : undefined}
        onKeyDown={inputProps.onKeyDown}
        placeholder={selected.length === 0 ? inputProps.placeholder : ""}
        size={1}
        className="min-w-10 flex-1 appearance-none border-0 bg-transparent p-0 text-sm text-foreground outline-none placeholder:text-muted-foreground"
      />
    </>
  );
};

const MultiChipsControl = ({
  id,
  ariaLabel,
  describedBy,
  placeholder,
  groupClassName,
  prefix,
  showSearchIcon,
  clearable,
  invalid,
  surface,
  maxVisibleTags,
  labels,
  onKeyDown,
  onAnchorMount,
}: MultiChipsControlProps) => (
  <BaseCombobox.Chips
    ref={onAnchorMount}
    className={cn(
      groupClassName,
      surface === "clean" ? "flex-wrap @min-[24rem]/cbx-field:flex-nowrap" : "flex-wrap",
    )}
  >
    <LeadingIcon prefix={prefix} showSearchIcon={showSearchIcon} />
    <BaseCombobox.Value>
      {(selected: ComboboxOption[]) => (
        <ChipsValueList
          inputProps={{ id, ariaLabel, describedBy, invalid, placeholder, onKeyDown }}
          maxVisibleTags={maxVisibleTags}
          labels={labels}
          selected={selected}
          surface={surface}
        />
      )}
    </BaseCombobox.Value>
    {clearable ? (
      <BaseCombobox.Clear aria-label={labels.clear} className={ACTION_BTN_CLASSES}>
        <X aria-hidden="true" className="size-3.5" />
      </BaseCombobox.Clear>
    ) : null}
    <BaseCombobox.Trigger aria-label={labels.toggle} className={ACTION_BTN_CLASSES}>
      <ChevronDown
        aria-hidden="true"
        className="size-3.5 transition-transform duration-(--ui-duration-normal) ease-[cubic-bezier(0.34,1.56,0.64,1)] group-data-popup-open:rotate-180"
      />
    </BaseCombobox.Trigger>
  </BaseCombobox.Chips>
);
const ComboboxDotIndicator = ({ dot, color }: { dot?: ComboboxDot; color?: string }) => {
  if (color) {
    return (
      <span
        aria-hidden="true"
        className="size-2 shrink-0 rounded-full"
        style={{ backgroundColor: color }}
      />
    );
  }
  if (!dot) return null;
  return <span aria-hidden="true" className={comboboxDotVariants({ dot })} />;
};

const ComboboxAvatar = ({
  avatar,
  label,
  sizeClass = "size-5 text-[10px]",
}: {
  avatar: string | true;
  label: string;
  sizeClass?: string;
}) => {
  if (typeof avatar === "string") {
    return (
      <img alt="" className={cn("shrink-0 rounded-full object-cover", sizeClass)} src={avatar} />
    );
  }
  return (
    <span
      aria-hidden="true"
      className={cn(
        "inline-flex shrink-0 items-center justify-center rounded-full bg-muted font-medium text-muted-foreground",
        sizeClass,
      )}
    >
      {getComboboxInitials(label)}
    </span>
  );
};

/** 高亮选项文本中与输入关键字匹配的子串 */
const HighlightMatch = ({ text, query }: { text: string; query: string }) => {
  const needle = query.trim();
  if (!needle) return <>{text}</>;
  const index = text.toLowerCase().indexOf(needle.toLowerCase());
  if (index === -1) return <>{text}</>;

  return (
    <>
      {text.slice(0, index)}
      <mark className="rounded bg-signal/15 px-0.5 font-medium text-foreground dark:bg-signal/25 dark:text-info">
        {text.slice(index, index + needle.length)}
      </mark>
      {text.slice(index + needle.length)}
    </>
  );
};

const OptionLeading = ({
  item,
  multiple,
  surface,
}: {
  item: ComboboxOption;
  multiple: boolean;
  surface: ComboboxSurface;
}) => {
  const avatarCls = surface === "classic" ? "size-6 text-[10.5px]" : "size-5 text-[9.5px]";
  return (
    <>
      {multiple && surface === "default" ? (
        <span
          aria-hidden="true"
          className="inline-flex size-4 shrink-0 items-center justify-center rounded-[5px] border border-solid border-input bg-transparent transition-colors duration-(--ui-duration-instant) group-data-selected/item:border-signal group-data-selected/item:bg-signal group-data-selected/item:text-signal-foreground"
        >
          <BaseCombobox.ItemIndicator className="inline-flex items-center justify-center">
            <Check aria-hidden="true" className="size-2.5 stroke-[2.75]" />
          </BaseCombobox.ItemIndicator>
        </span>
      ) : null}
      {item.avatar ? (
        <ComboboxAvatar avatar={item.avatar} label={item.label} sizeClass={avatarCls} />
      ) : item.icon ? (
        <span
          aria-hidden="true"
          className="inline-flex size-4 shrink-0 items-center justify-center text-muted-foreground group-data-highlighted/item:text-foreground"
        >
          {item.icon}
        </span>
      ) : (
        <ComboboxDotIndicator color={item.color} dot={item.dot} />
      )}
    </>
  );
};

const OptionTrailing = ({
  item,
  multiple,
  surface,
}: {
  item: ComboboxOption;
  multiple: boolean;
  surface: ComboboxSurface;
}) => {
  const showRightCheck = !multiple || surface !== "default";
  const checkColor = surface === "classic" ? "text-foreground dark:text-info" : "text-info";
  return (
    <span className="flex shrink-0 items-center gap-2">
      {item.badge ? (
        <span className="font-mono text-[11px] text-muted-foreground tabular-nums">
          {item.badge}
        </span>
      ) : null}
      {showRightCheck ? (
        <BaseCombobox.ItemIndicator className={cn("inline-flex shrink-0", checkColor)}>
          <Check aria-hidden="true" className="size-3.5 stroke-[2.25]" />
        </BaseCombobox.ItemIndicator>
      ) : null}
    </span>
  );
};

const ComboboxOptionItem = ({
  item,
  query,
  multiple,
  surface,
}: {
  item: ComboboxOption;
  query: string;
  multiple: boolean;
  surface: ComboboxSurface;
}) => (
  <BaseCombobox.Item
    value={item}
    disabled={item.disabled}
    className={comboboxItemVariants({ surface })}
  >
    <span className="flex min-w-0 flex-1 items-center gap-2">
      <OptionLeading item={item} multiple={multiple} surface={surface} />
      <span className="flex min-w-0 flex-col">
        <span className="flex min-w-0 items-baseline gap-2">
          <span className="truncate font-medium">
            <HighlightMatch text={item.label} query={query} />
          </span>
          {item.hint ? (
            <span className="truncate text-xs text-muted-foreground">
              <HighlightMatch text={item.hint} query={query} />
            </span>
          ) : null}
        </span>
        {item.description ? (
          <span className="truncate text-xs text-muted-foreground">{item.description}</span>
        ) : null}
      </span>
    </span>
    <OptionTrailing item={item} multiple={multiple} surface={surface} />
  </BaseCombobox.Item>
);
const CreateOptionButton = ({
  label,
  surface,
  onCreate,
}: {
  label: string;
  surface: ComboboxSurface;
  onCreate: () => void;
}) => (
  <div className="border-t border-border/60 p-1">
    <button
      className={cn(
        "m-0 flex w-full cursor-pointer appearance-none items-center gap-2 border-0 bg-transparent text-left font-sans text-[13px] font-medium text-foreground transition-colors hover:bg-accent focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring",
        surface === "classic"
          ? "min-h-9 rounded-[9px] px-2.5 py-1.5"
          : "min-h-8 rounded-md px-2 py-1",
      )}
      onClick={onCreate}
      onMouseDown={(e) => e.preventDefault()}
      type="button"
    >
      <span
        aria-hidden="true"
        className={cn(
          "inline-flex shrink-0 items-center justify-center border border-border/80 bg-muted/70 text-muted-foreground",
          surface === "classic" ? "size-6 rounded-full" : "size-5 rounded-md",
        )}
      >
        <Plus className="size-3" />
      </span>
      <span className="truncate">{label}</span>
    </button>
  </div>
);

const PopupFooterBar = ({
  selectedCount,
  multiple,
  surface,
  labels,
}: {
  selectedCount: number;
  multiple: boolean;
  surface: ComboboxSurface;
  labels: ComboboxLabels;
}) => (
  <div
    className={cn(
      "flex items-center justify-between gap-2 px-3 py-1.5 text-[11px] text-muted-foreground",
      surface === "classic" ? "pt-2 pb-1" : "border-t border-border/65",
    )}
  >
    <span className="tabular-nums">{labels.selectedCount(selectedCount)}</span>
    <span className="hidden items-center gap-2 @min-[21rem]/cbx:inline-flex">
      <span className="inline-flex items-center gap-1">
        <kbd className="inline-flex h-4 min-w-4 items-center justify-center rounded border border-border/80 bg-card px-1 font-sans text-[10px]">
          ↑
        </kbd>
        <kbd className="inline-flex h-4 min-w-4 items-center justify-center rounded border border-border/80 bg-card px-1 font-sans text-[10px]">
          ↓
        </kbd>
        <span>{labels.navigateHint}</span>
      </span>
      <span className="inline-flex items-center gap-1">
        <kbd className="inline-flex h-4 min-w-4 items-center justify-center rounded border border-border/80 bg-card px-1 font-sans text-[10px]">
          ↵
        </kbd>
        <span>{multiple ? labels.toggleHint : labels.selectHint}</span>
      </span>
    </span>
  </div>
);

interface ListContentProps {
  grouped: boolean;
  query: string;
  multiple: boolean;
  surface: ComboboxSurface;
}

const GroupedList = ({ query, multiple, surface }: Omit<ListContentProps, "grouped">) => {
  const groupLabelCls =
    surface === "classic"
      ? "px-2.5 pt-2 pb-1 text-[11px] font-medium text-muted-foreground first:pt-1"
      : "px-2 pt-2 pb-1 text-[10px] font-medium tracking-wider uppercase text-muted-foreground first:pt-1";

  return (
    <BaseCombobox.List className="max-h-68 overflow-y-auto p-1 outline-none empty:hidden">
      {(group: ComboboxOptionGroup) => (
        <BaseCombobox.Group items={group.items} key={group.value || "__ungrouped__"}>
          {group.value ? (
            <BaseCombobox.GroupLabel className={groupLabelCls}>
              {group.value}
            </BaseCombobox.GroupLabel>
          ) : null}
          <BaseCombobox.Collection>
            {(item: ComboboxOption) => (
              <ComboboxOptionItem
                item={item}
                key={item.value}
                multiple={multiple}
                query={query}
                surface={surface}
              />
            )}
          </BaseCombobox.Collection>
        </BaseCombobox.Group>
      )}
    </BaseCombobox.List>
  );
};

const FlatList = ({ query, multiple, surface }: Omit<ListContentProps, "grouped">) => (
  <BaseCombobox.List className="max-h-68 overflow-y-auto p-1 outline-none empty:hidden">
    {(item: ComboboxOption) => (
      <ComboboxOptionItem
        item={item}
        key={item.value}
        multiple={multiple}
        query={query}
        surface={surface}
      />
    )}
  </BaseCombobox.List>
);

interface ComboboxPopupProps {
  query: string;
  labels: ComboboxLabels;
  loading: boolean;
  radius: ComboboxRadius;
  surface: ComboboxSurface;
  multiple: boolean;
  grouped: boolean;
  selectedCount: number;
  showFooter: boolean;
  createActionLabel?: string | null;
  onCreateAction?: () => void;
  anchorEl?: HTMLDivElement | null;
}

const PopupBody = (p: ComboboxPopupProps) => (
  <>
    {p.loading ? (
      <BaseCombobox.Status className="flex items-center gap-2 px-3 py-2.5 text-xs text-muted-foreground">
        <LoaderCircle
          aria-hidden="true"
          className="size-3.5 animate-spin motion-reduce:animate-none"
        />
        {p.labels.loading}
      </BaseCombobox.Status>
    ) : null}
    <BaseCombobox.Empty className="px-3 py-5 text-center text-xs text-muted-foreground empty:hidden">
      {p.labels.empty}
    </BaseCombobox.Empty>
    {p.grouped ? (
      <GroupedList multiple={p.multiple} query={p.query} surface={p.surface} />
    ) : (
      <FlatList multiple={p.multiple} query={p.query} surface={p.surface} />
    )}
    {p.createActionLabel && p.onCreateAction ? (
      <CreateOptionButton
        label={p.createActionLabel}
        onCreate={p.onCreateAction}
        surface={p.surface}
      />
    ) : null}
  </>
);

const ComboboxPopup = (p: ComboboxPopupProps) => (
  <BaseCombobox.Portal>
    <BaseCombobox.Positioner
      anchor={p.anchorEl ?? undefined}
      side="bottom"
      align="start"
      sideOffset={6}
      className="z-(--ui-z-popover) outline-none"
    >
      <BaseCombobox.Popup
        className={comboboxPopupVariants({ radius: p.radius, surface: p.surface })}
      >
        {p.surface === "classic" ? (
          <div className="overflow-hidden rounded-[14px] border border-solid border-border/75 bg-popover">
            <PopupBody {...p} />
          </div>
        ) : (
          <PopupBody {...p} />
        )}
        {p.showFooter ? (
          <PopupFooterBar
            multiple={p.multiple}
            selectedCount={p.selectedCount}
            surface={p.surface}
            labels={p.labels}
          />
        ) : null}
      </BaseCombobox.Popup>
    </BaseCombobox.Positioner>
  </BaseCombobox.Portal>
);
interface ComboboxOptionGroup {
  value: string;
  items: ComboboxOption[];
}

function getComboboxInitials(label: string): string {
  const parts = label.trim().split(/\s+/).filter(Boolean);
  const first = parts[0];
  if (!first) return "?";
  if (parts.length === 1) return first.slice(0, 2).toUpperCase();
  const last = parts[parts.length - 1] ?? "";
  return `${first[0] ?? ""}${last[0] ?? ""}`.toUpperCase();
}

function matchComboboxOption(item: ComboboxOption, query: string): boolean {
  const needle = query.trim().toLowerCase();
  if (!needle) return true;
  if (item.label.toLowerCase().includes(needle)) return true;
  if (item.hint?.toLowerCase().includes(needle)) return true;
  if (item.description?.toLowerCase().includes(needle)) return true;
  if (item.group?.toLowerCase().includes(needle)) return true;
  return Boolean(item.keywords?.some((kw) => kw.toLowerCase().includes(needle)));
}

function hasExactComboboxMatch(options: readonly ComboboxOption[], query: string): boolean {
  const needle = query.trim().toLowerCase();
  if (!needle) return true;
  return options.some(
    (item) => item.label.trim().toLowerCase() === needle || item.value.toLowerCase() === needle,
  );
}

function groupComboboxOptions(options: readonly ComboboxOption[]): {
  grouped: boolean;
  groups: ComboboxOptionGroup[];
} {
  const grouped = options.some((item) => Boolean(item.group));
  if (!grouped) return { grouped: false, groups: [] };

  const order: string[] = [];
  const buckets = new Map<string, ComboboxOption[]>();
  for (const item of options) {
    const key = item.group ?? "";
    const list = buckets.get(key);
    if (list) {
      list.push(item);
    } else {
      order.push(key);
      buckets.set(key, [item]);
    }
  }
  return {
    grouped: true,
    groups: order.map((value) => ({ value, items: buckets.get(value) ?? [] })),
  };
}

function buildCreatedOption(
  rawQuery: string,
  onCreate?: (text: string) => ComboboxOption | void,
): ComboboxOption {
  const text = rawQuery.trim();
  const custom = onCreate?.(text);
  if (custom) return custom;
  return { value: text, label: text };
}
export const DEFAULT_COMBOBOX_LABELS: ComboboxLabels = {
  placeholder: "输入关键词搜索…",
  empty: "没有匹配项",
  loading: "正在搜索…",
  create: (text) => `创建 “${text}”`,
  clear: "清除选项",
  toggle: "展开选项",
  removeTag: (label) => `移除 ${label}`,
  hiddenTags: (count) => `另有 ${count} 项已选`,
  selectedCount: (count) => `${count} 项已选`,
  navigateHint: "移动",
  selectHint: "选择",
  toggleHint: "切换",
};

const SURFACE_DEFAULTS = {
  default: { size: "md" as const, radius: "md" as const, clearable: true, showFooter: false },
  clean: { size: "sm" as const, radius: "md" as const, clearable: false, showFooter: true },
  classic: { size: "md" as const, radius: "lg" as const, clearable: false, showFooter: true },
};

/** 合并表面预设、显式属性与文案，得到渲染所需的完整配置 */
const normalizeComboboxConfig = (props: ComboboxProps, labels: ComboboxLabels) => {
  const surface: ComboboxSurface = props.surface ?? "default";
  const preset = SURFACE_DEFAULTS[surface];
  return {
    surface,
    labels,
    placeholder: props.placeholder ?? labels.placeholder,
    variant: props.variant ?? "default",
    size: props.size ?? preset.size,
    radius: props.radius ?? preset.radius,
    showSearchIcon: Boolean(props.showSearchIcon),
    loading: Boolean(props.loading),
    clearable: (props.clearable ?? preset.clearable) && !props.readOnly,
    showFooter: props.showFooter ?? preset.showFooter,
    invalid: Boolean(props.error),
  };
};
const findOption = (options: readonly ComboboxOption[], val: string | null | undefined) =>
  val != null ? (options.find((item) => item.value === val) ?? null) : null;

const findOptions = (options: readonly ComboboxOption[], vals: readonly string[] | undefined) =>
  vals
    ? vals
        .map((val) => options.find((item) => item.value === val))
        .filter((item): item is ComboboxOption => Boolean(item))
    : [];

function useComboboxOptionsModel(
  baseOptions: readonly ComboboxOption[],
  query: string,
  creatable: boolean | undefined,
  createLabel: ComboboxLabels["create"],
) {
  const [createdOptions, setCreatedOptions] = useState<ComboboxOption[]>([]);
  const allOptions = useMemo(
    () => [...baseOptions, ...createdOptions],
    [baseOptions, createdOptions],
  );
  const { grouped, groups } = useMemo(() => groupComboboxOptions(allOptions), [allOptions]);
  const trimmed = query.trim();
  const canCreate = Boolean(creatable && trimmed && !hasExactComboboxMatch(allOptions, trimmed));
  const hasMatches = useMemo(
    () => allOptions.some((opt) => matchComboboxOption(opt, query)),
    [allOptions, query],
  );
  return {
    allOptions,
    grouped,
    rootItems: grouped ? groups : allOptions,
    canCreate,
    hasMatches,
    createActionLabel: canCreate ? createLabel(trimmed) : null,
    appendCreated: (opt: ComboboxOption) => setCreatedOptions((prev) => [...prev, opt]),
  };
}

function makeCreateKeyHandler(
  canCreate: boolean,
  hasMatches: boolean,
  onCreate: () => void,
): (e: KeyboardEvent<HTMLInputElement>) => void {
  return (e) => {
    if (e.key === "Enter" && canCreate && !hasMatches) {
      e.preventDefault();
      onCreate();
    }
  };
}

type RootExtras = { describedBy?: string; text: ComboboxLabels };

const sharedRootProps = (props: ComboboxSingleProps | ComboboxMultipleProps) => ({
  open: props.open,
  defaultOpen: props.defaultOpen,
  onOpenChange: (next: boolean) => props.onOpenChange?.(next),
  disabled: props.disabled,
  readOnly: props.readOnly,
  filter: matchComboboxOption,
  isItemEqualToValue: (a: ComboboxOption | null, b: ComboboxOption | null) => a?.value === b?.value,
  name: props.name,
  required: props.required,
});

function useSingleComboboxState(props: ComboboxSingleProps & RootExtras) {
  const [query, setQuery] = useState("");
  const [innerValue, setInnerValue] = useState<string | null>(props.defaultValue ?? null);
  const config = normalizeComboboxConfig(props, props.text);
  const model = useComboboxOptionsModel(props.options, query, props.creatable, props.text.create);
  const selectedOpt = findOption(
    model.allOptions,
    props.value !== undefined ? props.value : innerValue,
  );
  const commit = (nextVal: string | null) => {
    if (props.value === undefined) setInnerValue(nextVal);
    props.onValueChange?.(nextVal);
  };
  const handleCreate = () => {
    const created = buildCreatedOption(query, props.onCreate);
    model.appendCreated(created);
    commit(created.value);
    setQuery(created.label);
  };
  return { query, setQuery, config, model, selectedOpt, commit, handleCreate };
}

const SingleComboboxRoot = (props: ComboboxSingleProps & RootExtras) => {
  const inputId = useId();
  const s = useSingleComboboxState(props);
  return (
    <BaseCombobox.Root
      {...sharedRootProps(props)}
      items={s.model.rootItems}
      onInputValueChange={(next) => {
        s.setQuery(next);
        props.onInputValueChange?.(next);
      }}
      onValueChange={(next) => s.commit(next?.value ?? null)}
      value={s.selectedOpt}
    >
      <ComboboxLabel htmlFor={inputId} label={props.label} />
      <SingleControl
        ariaLabel={props.label ? undefined : props["aria-label"]}
        clearable={s.config.clearable}
        describedBy={props.describedBy}
        groupClassName={comboboxGroupVariants(s.config)}
        id={inputId}
        invalid={s.config.invalid}
        labels={s.config.labels}
        onKeyDown={makeCreateKeyHandler(s.model.canCreate, s.model.hasMatches, s.handleCreate)}
        placeholder={s.config.placeholder}
        prefix={props.prefix}
        showSearchIcon={s.config.showSearchIcon}
      />
      <ComboboxPopup
        createActionLabel={s.model.createActionLabel}
        labels={s.config.labels}
        grouped={s.model.grouped}
        loading={s.config.loading}
        multiple={false}
        onCreateAction={s.handleCreate}
        query={s.query}
        radius={s.config.radius}
        selectedCount={s.selectedOpt ? 1 : 0}
        showFooter={s.config.showFooter}
        surface={s.config.surface}
      />
    </BaseCombobox.Root>
  );
};

function useMultipleComboboxState(props: ComboboxMultipleProps & RootExtras) {
  const [anchorEl, setAnchorEl] = useState<HTMLDivElement | null>(null);
  const [query, setQuery] = useState("");
  const [innerValues, setInnerValues] = useState<string[]>(props.defaultValue ?? []);
  const config = normalizeComboboxConfig(props, props.text);
  const model = useComboboxOptionsModel(props.options, query, props.creatable, props.text.create);
  const currentVals = props.value !== undefined ? props.value : innerValues;
  const selectedOpts = findOptions(model.allOptions, currentVals);
  const commit = (nextVals: string[]) => {
    if (props.value === undefined) setInnerValues(nextVals);
    props.onValueChange?.(nextVals);
  };
  const handleCreate = () => {
    const created = buildCreatedOption(query, props.onCreate);
    model.appendCreated(created);
    commit([...currentVals, created.value]);
    setQuery("");
  };
  return {
    anchorEl,
    setAnchorEl,
    query,
    setQuery,
    config,
    model,
    selectedOpts,
    commit,
    handleCreate,
  };
}

const MultipleComboboxRoot = (props: ComboboxMultipleProps & RootExtras) => {
  const inputId = useId();
  const s = useMultipleComboboxState(props);
  const onKeyDown = makeCreateKeyHandler(s.model.canCreate, s.model.hasMatches, s.handleCreate);
  const handleInput = (next: string) => {
    s.setQuery(next);
    props.onInputValueChange?.(next);
  };
  return (
    <BaseCombobox.Root
      multiple
      {...sharedRootProps(props)}
      inputValue={s.query}
      items={s.model.rootItems}
      onInputValueChange={handleInput}
      onValueChange={(next) => s.commit(next.map((item) => item.value))}
      value={s.selectedOpts}
    >
      <ComboboxLabel htmlFor={inputId} label={props.label} />
      <MultiChipsControl
        {...s.config}
        ariaLabel={props.label ? undefined : props["aria-label"]}
        describedBy={props.describedBy}
        groupClassName={comboboxGroupVariants(s.config)}
        id={inputId}
        maxVisibleTags={props.maxVisibleTags}
        onAnchorMount={s.setAnchorEl}
        onKeyDown={onKeyDown}
        prefix={props.prefix}
      />
      <ComboboxPopup
        {...s.config}
        anchorEl={s.anchorEl}
        createActionLabel={s.model.createActionLabel}
        grouped={s.model.grouped}
        multiple
        onCreateAction={s.handleCreate}
        query={s.query}
        selectedCount={s.selectedOpts.length}
      />
    </BaseCombobox.Root>
  );
};

export const Combobox = (props: ComboboxProps) => {
  const messageId = useId();
  const describedBy = props.error || props.hint ? messageId : undefined;
  const text = useMemo(() => ({ ...DEFAULT_COMBOBOX_LABELS, ...props.labels }), [props.labels]);
  return (
    <div
      data-slot="combobox"
      data-surface={props.surface ?? "default"}
      data-readonly={props.readOnly ? "" : undefined}
      style={props.style}
      className={cn(
        "@container/cbx-field flex w-full max-w-xs flex-col gap-1.5 font-sans",
        props.className,
      )}
    >
      {props.multiple ? (
        <MultipleComboboxRoot {...props} describedBy={describedBy} text={text} />
      ) : (
        <SingleComboboxRoot {...props} describedBy={describedBy} text={text} />
      )}
      <ComboboxFeedback id={messageId} hint={props.hint} error={props.error} />
    </div>
  );
};
