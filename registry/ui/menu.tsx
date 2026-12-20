// 本文件由 scripts/generate-registry.mjs 从组件源码生成，请勿手工修改。
"use client";

/** Menu：由按钮触发的动作菜单，支持子菜单、复选/单选、分组、双表面、标题栏与自定义头部。 */

import { cn } from "@/lib/utils";
import { Menu as BaseMenu } from "@base-ui/react/menu";
import { cva } from "class-variance-authority";
import { Check, ChevronRight } from "lucide-react";
import {
  createContext,
  type CSSProperties,
  type ReactElement,
  type ReactNode,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";

/** Menu 的默认文案 */
export const DEFAULT_MENU_LABELS: MenuLabels = {
  trigger: "打开菜单",
};

export const menuPopupVariants = cva(
  "border border-solid bg-popover text-popover-foreground outline-none transition-[opacity,transform] duration-(--ui-duration-fast) data-ending-style:scale-[0.98] data-ending-style:opacity-0 data-starting-style:scale-[0.98] data-starting-style:opacity-0 motion-reduce:transition-none",
  {
    variants: {
      surface: {
        default:
          "min-w-44 rounded-xl border-border/80 p-1 shadow-[0_14px_36px_-12px_rgba(0,0,0,0.18)] backdrop-blur-xl dark:border-white/10 dark:shadow-[0_20px_44px_-14px_rgba(0,0,0,0.72)]",
        clean:
          "min-w-[10.5rem] rounded-xl border-border/80 p-1 shadow-[0_12px_32px_-8px_rgba(0,0,0,0.14),0_2px_6px_-1px_rgba(0,0,0,0.06)] dark:border-white/10 dark:shadow-[0_18px_40px_-10px_rgba(0,0,0,0.65)]",
        classic:
          "min-w-[11.25rem] rounded-[14px] border-border p-1.5 shadow-[0_18px_42px_-12px_rgba(0,0,0,0.2),0_4px_12px_-2px_rgba(0,0,0,0.08)] dark:border-white/12 dark:shadow-[0_24px_48px_-12px_rgba(0,0,0,0.78)]",
      },
    },
    defaultVariants: { surface: "default" },
  },
);

export const menuTriggerVariants = cva(
  "box-border inline-flex h-9 cursor-pointer appearance-none items-center justify-center rounded-lg border-0 bg-transparent px-3 text-sm font-medium text-foreground outline-none transition-colors duration-(--ui-duration-fast) ring-1 ring-border/70 hover:bg-accent focus-visible:ring-2 focus-visible:ring-ring/50 disabled:pointer-events-none disabled:opacity-50",
);

export const menuItemVariants = cva(
  "flex cursor-default outline-none select-none data-disabled:pointer-events-none data-disabled:opacity-50",
  {
    variants: {
      surface: {
        default:
          "min-h-8 items-center gap-2 rounded-lg px-2 py-1.5 text-sm data-highlighted:bg-accent",
        clean:
          "min-h-8 items-center gap-2 rounded-lg px-2 py-1.5 text-[13px] leading-[1.35] data-highlighted:bg-accent/80",
        classic:
          "min-h-[34px] items-center gap-2.5 rounded-[9px] px-2.5 py-1.5 text-[13.5px] leading-[1.35] data-highlighted:bg-accent",
      },
      destructive: {
        true: "text-destructive data-highlighted:bg-destructive/10",
        false: "text-foreground",
      },
      rich: {
        true: "min-h-11 items-start py-2",
        false: "",
      },
    },
    defaultVariants: { surface: "default", destructive: false, rich: false },
  },
);

/** 行首 16px 指示槽：勾选/单选指示器与行首图标共用，保证 label 对齐网格 */
export const menuItemSlotVariants = cva("flex size-4 shrink-0 items-center justify-center", {
  variants: {
    destructive: {
      true: "text-destructive",
      false: "text-muted-foreground",
    },
    rich: {
      true: "mt-0.5",
      false: "",
    },
  },
  defaultVariants: { destructive: false, rich: false },
});

export const menuItemLabelVariants = cva("min-w-0 flex-1 truncate");

export const menuItemDescriptionVariants = cva(
  "block truncate text-xs leading-[1.35] text-muted-foreground",
);

export const menuShortcutVariants = cva("ms-auto ps-3 text-muted-foreground tabular-nums", {
  variants: {
    surface: {
      default: "font-mono text-[11px]",
      clean: "font-sans text-[11.5px] tracking-[0.02em]",
      classic: "font-sans text-xs tracking-[0.02em]",
    },
  },
  defaultVariants: { surface: "default" },
});

export const menuTitleVariants = cva(
  "select-none font-medium tracking-[0.02em] text-muted-foreground",
  {
    variants: {
      surface: {
        default: "px-2 py-1.5 text-xs",
        clean: "px-2 pt-1.5 pb-1 text-[11px]",
        classic: "px-2.5 pt-1.5 pb-1 text-[11.5px]",
      },
    },
    defaultVariants: { surface: "default" },
  },
);

export const menuHeaderVariants = cva("mb-1 border-b border-border/70 px-2.5 py-2");

export const menuEmptyVariants = cva("px-2.5 py-3 text-center text-xs text-muted-foreground");

export const menuGroupLabelVariants = cva(
  "font-sans text-xs font-medium text-muted-foreground select-none",
  {
    variants: {
      surface: {
        default: "px-2 ps-8 py-1.5",
        clean: "px-2 pt-1.5 pb-1 text-[11px]",
        classic: "px-2.5 pt-1.5 pb-1 text-[11.5px]",
      },
    },
    defaultVariants: { surface: "default" },
  },
);

export const menuSeparatorVariants = cva("h-px border-0 bg-border", {
  variants: {
    surface: {
      default: "mx-1 my-1",
      clean: "mx-1.5 my-1 bg-border/80",
      classic: "mx-1.5 my-1.5",
    },
  },
  defaultVariants: { surface: "default" },
});
/** 菜单树允许的最大子菜单嵌套深度：两层（超出降级为普通项并在开发环境告警） */
export const MENU_MAX_DEPTH = 2;

export type MenuSurface = "default" | "clean" | "classic";

export interface MenuItemBase {
  id: string;
  label: ReactNode;
  /** 可选副文案，提供后自动切换为双行富内容菜单项 */
  description?: ReactNode;
  /** 行首 16px 图标槽内的自定义图标 */
  icon?: ReactNode;
  /** 右端快捷键提示，纯展示 */
  shortcut?: string;
  disabled?: boolean;
  destructive?: boolean;
}

/** 动作项（默认类型，无 type 字段的 legacy 配置按此处理） */
export interface MenuActionItem extends MenuItemBase {
  type?: "action";
  onSelect?: () => void;
  /** 选中后保持菜单展开 */
  keepOpen?: boolean;
  /** 结构判别：携带 children 即渲染为子菜单 */
  children?: MenuItemNode[];
}

/** 复选项：受控成对 checked/onCheckedChange 或非受控 defaultChecked */
export interface MenuCheckboxItem extends MenuItemBase {
  type: "checkbox";
  checked?: boolean;
  defaultChecked?: boolean;
  onCheckedChange?: (checked: boolean) => void;
  /** 默认 true（保持展开），设为 false 时切换后关闭菜单 */
  keepOpen?: boolean;
}

/** 单选组中的选项，radioValue 为选中时写入组值的值 */
export interface MenuRadioItem extends MenuItemBase {
  type?: "radio";
  radioValue: string;
}

/** 单选组节点：组级 value/onValueChange 或 defaultValue */
export interface MenuRadioGroupItem {
  type: "radio-group";
  id: string;
  label?: ReactNode;
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  /** 默认 false（与 Base UI 一致），设为 true 时选择后关闭菜单 */
  closeOnClick?: boolean;
  items: MenuRadioItem[];
}

/** 分组节点：label 为分组标题，items 为组内叶子项 */
export interface MenuGroupItem {
  type: "group";
  id: string;
  label?: ReactNode;
  items: (
    MenuActionItem | MenuCheckboxItem | MenuRadioGroupItem | MenuSeparatorItem | MenuSubmenuItem
  )[];
}

export interface MenuSeparatorItem {
  type: "separator";
  id: string;
}

/** 显式子菜单节点；与 MenuActionItem.children 结构判别等价 */
export interface MenuSubmenuItem extends MenuItemBase {
  type: "submenu";
  children: MenuItemNode[];
}

export type MenuItemNode =
  | MenuActionItem
  | MenuCheckboxItem
  | MenuRadioGroupItem
  | MenuGroupItem
  | MenuSeparatorItem
  | MenuSubmenuItem;

/** Menu 内部生成的文案 */
export interface MenuLabels {
  /** 未提供 trigger 时默认触发按钮的文字 */
  trigger: string;
}

export interface MenuProps {
  /** 自定义触发元素；省略时渲染默认按钮，文字取 labels.trigger */
  trigger?: ReactElement;
  /** 覆盖组件内部文案 */
  labels?: Partial<MenuLabels>;
  items: MenuItemNode[];
  /** 视觉表面：default 保持原有默认样式，clean 为轻量化紧凑风格，classic 为高层次双阴影风格 */
  surface?: MenuSurface;
  /** 菜单顶部标题栏文案 */
  title?: ReactNode;
  /** 菜单顶部自定义头部区域（如账号概览） */
  header?: ReactNode;
  /** 菜单项为空时的占位内容 */
  empty?: ReactNode;
  /** 受控开合状态 */
  open?: boolean;
  /** 非受控初始开合状态 */
  defaultOpen?: boolean;
  /** 开合变化时触发 */
  onOpenChange?: (open: boolean) => void;
  side?: "top" | "right" | "bottom" | "left";
  align?: "start" | "center" | "end";
  sideOffset?: number;
  alignOffset?: number;
  disabled?: boolean;
  /** 弹层追加类名 */
  className?: string;
  /** 弹层内联样式 */
  style?: CSSProperties;
}
interface MenuPersistentStore {
  values: Map<string, boolean | string>;
}

const MenuPersistentContext = createContext<MenuPersistentStore | null>(null);

export const MenuPersistentProvider = ({ children }: { children: ReactNode }) => {
  // 懒初始化一次，避免在渲染期写 ref
  const [store] = useState<MenuPersistentStore>(() => ({ values: new Map() }));
  return <MenuPersistentContext.Provider value={store}>{children}</MenuPersistentContext.Provider>;
};

/**
 * 复选/单选项的持久非受控状态：受控时返回受控值，否则读写根级状态表。
 * 弹层重挂载后仍保持上次选择。
 */
export const usePersistentMenuState = <T extends boolean | string>(
  key: string,
  controlled: T | undefined,
  defaultValue: T,
): readonly [T, (next: T) => void] => {
  const store = useContext(MenuPersistentContext);
  const [, forceRender] = useState(0);

  if (controlled !== undefined) {
    return [controlled, () => undefined] as const;
  }

  return [
    (store?.values.get(key) as T | undefined) ?? defaultValue,
    (next: T) => {
      store?.values.set(key, next);
      forceRender((n) => n + 1);
    },
  ] as const;
};
const isTrailingIndicatorSurface = (surface: MenuSurface): boolean =>
  surface === "clean" || surface === "classic";

const MenuItemBody = ({ item, surface }: { item: MenuItemBase; surface: MenuSurface }) => {
  const hasDescription = Boolean(item.description);
  const showLeadingSlot = surface === "default" || Boolean(item.icon);

  return (
    <>
      {showLeadingSlot && (
        <span
          className={menuItemSlotVariants({ destructive: item.destructive, rich: hasDescription })}
          aria-hidden={item.icon ? true : undefined}
        >
          {item.icon}
        </span>
      )}
      {hasDescription ? (
        <span className="min-w-0 flex-1">
          <span className="block truncate font-medium">{item.label}</span>
          <span className={menuItemDescriptionVariants()}>{item.description}</span>
        </span>
      ) : (
        <span className={menuItemLabelVariants()}>{item.label}</span>
      )}
      {item.shortcut && <kbd className={menuShortcutVariants({ surface })}>{item.shortcut}</kbd>}
    </>
  );
};

const ActionNode = ({ item, surface }: { item: MenuActionItem; surface: MenuSurface }) => (
  <BaseMenu.Item
    disabled={item.disabled}
    closeOnClick={item.keepOpen ? false : undefined}
    onClick={item.onSelect}
    className={menuItemVariants({
      surface,
      destructive: item.destructive,
      rich: Boolean(item.description),
    })}
  >
    <MenuItemBody item={item} surface={surface} />
  </BaseMenu.Item>
);

const CheckboxIndicatorBody = ({
  item,
  surface,
}: {
  item: MenuCheckboxItem;
  surface: MenuSurface;
}) => {
  if (isTrailingIndicatorSurface(surface)) {
    return (
      <>
        <MenuItemBody item={item} surface={surface} />
        <span className="ms-auto flex size-4 shrink-0 items-center justify-center ps-2">
          <BaseMenu.CheckboxItemIndicator>
            <Check aria-hidden="true" className="size-3.5 text-foreground" strokeWidth={2.5} />
          </BaseMenu.CheckboxItemIndicator>
        </span>
      </>
    );
  }
  return (
    <>
      <span className={menuItemSlotVariants({ rich: Boolean(item.description) })}>
        <BaseMenu.CheckboxItemIndicator>
          <Check aria-hidden="true" className="size-3.5 text-primary" strokeWidth={3} />
        </BaseMenu.CheckboxItemIndicator>
      </span>
      <span className={menuItemLabelVariants()}>{item.label}</span>
      {item.shortcut && <kbd className={menuShortcutVariants({ surface })}>{item.shortcut}</kbd>}
    </>
  );
};

const CheckboxNode = ({ item, surface }: { item: MenuCheckboxItem; surface: MenuSurface }) => {
  const [checked, setChecked] = usePersistentMenuState(
    `checkbox:${item.id}`,
    item.checked,
    item.defaultChecked ?? false,
  );
  return (
    <BaseMenu.CheckboxItem
      checked={checked}
      closeOnClick={item.keepOpen === false}
      onCheckedChange={(next) => {
        setChecked(next);
        item.onCheckedChange?.(next);
      }}
      disabled={item.disabled}
      className={menuItemVariants({
        surface,
        destructive: item.destructive,
        rich: Boolean(item.description),
      })}
    >
      <CheckboxIndicatorBody item={item} surface={surface} />
    </BaseMenu.CheckboxItem>
  );
};

const RadioIndicatorBody = ({ item, surface }: { item: MenuRadioItem; surface: MenuSurface }) => {
  if (isTrailingIndicatorSurface(surface)) {
    return (
      <>
        <MenuItemBody item={item} surface={surface} />
        <span className="ms-auto flex size-4 shrink-0 items-center justify-center ps-2">
          <BaseMenu.RadioItemIndicator>
            <Check aria-hidden="true" className="size-3.5 text-foreground" strokeWidth={2.5} />
          </BaseMenu.RadioItemIndicator>
        </span>
      </>
    );
  }
  return (
    <>
      <span className={menuItemSlotVariants({ rich: Boolean(item.description) })}>
        <BaseMenu.RadioItemIndicator>
          <span aria-hidden="true" className="block size-1.5 rounded-full bg-primary" />
        </BaseMenu.RadioItemIndicator>
      </span>
      <span className={menuItemLabelVariants()}>{item.label}</span>
      {item.shortcut && <kbd className={menuShortcutVariants({ surface })}>{item.shortcut}</kbd>}
    </>
  );
};

const RadioGroupNode = ({ node, surface }: { node: MenuRadioGroupItem; surface: MenuSurface }) => {
  const [value, setValue] = usePersistentMenuState(
    `radio:${node.id}`,
    node.value,
    node.defaultValue ?? "",
  );
  return (
    <BaseMenu.RadioGroup
      value={value}
      onValueChange={(next) => {
        setValue(next as string);
        node.onValueChange?.(next as string);
      }}
    >
      {node.label && (
        <BaseMenu.GroupLabel className={menuGroupLabelVariants({ surface })}>
          {node.label}
        </BaseMenu.GroupLabel>
      )}
      {node.items.map((item) => (
        <BaseMenu.RadioItem
          key={item.id}
          value={item.radioValue}
          closeOnClick={node.closeOnClick}
          disabled={item.disabled}
          className={menuItemVariants({
            surface,
            destructive: item.destructive,
            rich: Boolean(item.description),
          })}
        >
          <RadioIndicatorBody item={item} surface={surface} />
        </BaseMenu.RadioItem>
      ))}
    </BaseMenu.RadioGroup>
  );
};
const GroupNode = ({
  node,
  depth,
  surface,
}: {
  node: MenuGroupItem;
  depth: number;
  surface: MenuSurface;
}) => (
  <BaseMenu.Group>
    {node.label && (
      <BaseMenu.GroupLabel className={menuGroupLabelVariants({ surface })}>
        {node.label}
      </BaseMenu.GroupLabel>
    )}
    <MenuNodes items={node.items} depth={depth} surface={surface} />
  </BaseMenu.Group>
);

const SubmenuPopup = ({
  items,
  depth,
  surface,
}: {
  items: MenuItemNode[];
  depth: number;
  surface: MenuSurface;
}) => {
  const trailing = isTrailingIndicatorSurface(surface);
  return (
    <BaseMenu.Portal>
      <BaseMenu.Positioner
        side="right"
        align="start"
        sideOffset={trailing ? 4 : 2}
        alignOffset={trailing ? -4 : 0}
        className="z-(--ui-z-popover)"
      >
        <BaseMenu.Popup
          data-slot="menu"
          data-surface={surface}
          className={menuPopupVariants({ surface })}
        >
          <MenuNodes items={items} depth={depth} surface={surface} />
        </BaseMenu.Popup>
      </BaseMenu.Positioner>
    </BaseMenu.Portal>
  );
};

const SubmenuNode = ({
  item,
  depth,
  surface,
}: {
  item: MenuSubmenuItem;
  depth: number;
  surface: MenuSurface;
}) => {
  const overflow = depth >= MENU_MAX_DEPTH;
  // 告警放在副作用中，避免每次渲染重复输出
  useEffect(() => {
    if (!overflow) return;
    console.warn(
      `[Menu] Submenus support at most ${MENU_MAX_DEPTH} levels; children of item "${item.id}" are not expanded.`,
    );
  }, [overflow, item.id]);
  if (overflow) {
    return (
      <BaseMenu.Item
        disabled={item.disabled}
        className={menuItemVariants({ surface, destructive: item.destructive })}
      >
        <MenuItemBody item={item} surface={surface} />
      </BaseMenu.Item>
    );
  }
  return (
    <BaseMenu.SubmenuRoot disabled={item.disabled}>
      <BaseMenu.SubmenuTrigger
        className={menuItemVariants({
          surface,
          destructive: item.destructive,
          rich: Boolean(item.description),
        })}
      >
        <MenuItemBody item={item} surface={surface} />
        <ChevronRight aria-hidden="true" className="ms-auto size-3.5 text-muted-foreground" />
      </BaseMenu.SubmenuTrigger>
      <SubmenuPopup items={item.children} depth={depth + 1} surface={surface} />
    </BaseMenu.SubmenuRoot>
  );
};

const renderMenuNode = (item: MenuItemNode, depth: number, surface: MenuSurface): ReactNode => {
  if (item.type === "separator") {
    return <BaseMenu.Separator key={item.id} className={menuSeparatorVariants({ surface })} />;
  }
  if (item.type === "group")
    return <GroupNode key={item.id} node={item} depth={depth} surface={surface} />;
  if (item.type === "radio-group")
    return <RadioGroupNode key={item.id} node={item} surface={surface} />;
  if (item.type === "checkbox") return <CheckboxNode key={item.id} item={item} surface={surface} />;
  const children = "children" in item ? item.children : undefined;
  if (item.type === "submenu" || (children && children.length > 0)) {
    return (
      <SubmenuNode
        key={item.id}
        item={{ ...item, type: "submenu", children: children ?? [] }}
        depth={depth}
        surface={surface}
      />
    );
  }
  return <ActionNode key={item.id} item={item} surface={surface} />;
};

export const MenuNodes = ({
  items,
  depth,
  surface = "default",
}: {
  items: MenuItemNode[];
  depth: number;
  surface?: MenuSurface;
}) => <>{items.map((item) => renderMenuNode(item, depth, surface))}</>;

export const MenuActionItems = ({
  items,
  surface = "default",
}: {
  items: MenuItemNode[];
  surface?: MenuSurface;
}) => <MenuNodes items={items} depth={1} surface={surface} />;
const MenuPopupContent = ({
  header,
  title,
  empty,
  items,
  surface,
}: {
  header?: ReactNode;
  title?: ReactNode;
  empty?: ReactNode;
  items: MenuItemNode[];
  surface: MenuSurface;
}) => (
  <>
    {header && (
      <div data-slot="menu-header" className={menuHeaderVariants()}>
        {header}
      </div>
    )}
    {title && (
      <div data-slot="menu-title" className={menuTitleVariants({ surface })}>
        {title}
      </div>
    )}
    {items.length > 0 ? (
      <MenuNodes items={items} depth={1} surface={surface} />
    ) : (
      empty && (
        <div data-slot="menu-empty" className={menuEmptyVariants()}>
          {empty}
        </div>
      )
    )}
  </>
);

export const Menu = (props: MenuProps) => {
  const surface = props.surface ?? "default";
  const labels = useMemo(() => ({ ...DEFAULT_MENU_LABELS, ...props.labels }), [props.labels]);
  const triggerElement = props.trigger ?? (
    <button type="button" data-slot="menu-trigger" className={menuTriggerVariants()}>
      {labels.trigger}
    </button>
  );

  return (
    <MenuPersistentProvider>
      <BaseMenu.Root
        open={props.open}
        defaultOpen={props.defaultOpen}
        onOpenChange={(next) => props.onOpenChange?.(next)}
        disabled={props.disabled}
      >
        <BaseMenu.Trigger render={triggerElement} />
        <BaseMenu.Portal>
          <BaseMenu.Positioner
            side={props.side ?? "bottom"}
            align={props.align ?? "start"}
            sideOffset={props.sideOffset ?? 6}
            alignOffset={props.alignOffset ?? 0}
            className="z-(--ui-z-popover)"
          >
            <BaseMenu.Popup
              data-slot="menu"
              data-surface={surface}
              className={cn(menuPopupVariants({ surface }), props.className)}
              style={props.style}
            >
              <MenuPopupContent
                header={props.header}
                title={props.title}
                empty={props.empty}
                items={props.items}
                surface={surface}
              />
            </BaseMenu.Popup>
          </BaseMenu.Positioner>
        </BaseMenu.Portal>
      </BaseMenu.Root>
    </MenuPersistentProvider>
  );
};
