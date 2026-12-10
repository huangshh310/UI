// 本文件由 scripts/generate-registry.mjs 从组件源码生成，请勿手工修改。
"use client";

/** Menu：由按钮触发的动作菜单，支持子菜单、复选/单选、分组与快捷键提示。 */

import { cn } from "@/lib/utils";
import { Menu as BaseMenu } from "@base-ui/react/menu";
import { cva } from "class-variance-authority";
import { Check, ChevronRight } from "lucide-react";
import { createContext, type ReactElement, type ReactNode, useContext, useState } from "react";

export const menuPopupVariants = cva(
  "min-w-44 rounded-xl border border-solid border-border/80 bg-popover p-1 text-popover-foreground shadow-[0_14px_36px_-12px_rgba(0,0,0,0.18)] outline-none backdrop-blur-xl transition-[opacity,transform] duration-(--ui-duration-fast) data-ending-style:scale-[0.98] data-ending-style:opacity-0 data-starting-style:scale-[0.98] data-starting-style:opacity-0 motion-reduce:transition-none dark:border-white/10 dark:shadow-[0_20px_44px_-14px_rgba(0,0,0,0.72)]",
);

export const menuTriggerVariants = cva(
  "box-border inline-flex h-9 cursor-pointer appearance-none items-center justify-center rounded-lg border-0 bg-transparent px-3 text-sm font-medium text-foreground outline-none transition-colors duration-(--ui-duration-fast) ring-1 ring-border/70 hover:bg-accent focus-visible:ring-2 focus-visible:ring-ring/50 disabled:pointer-events-none disabled:opacity-50",
);

export const menuItemVariants = cva(
  "flex min-h-8 cursor-default items-center gap-2 rounded-lg px-2 py-1.5 text-sm outline-none select-none data-disabled:pointer-events-none data-disabled:opacity-50 data-highlighted:bg-accent",
  {
    variants: {
      destructive: {
        true: "text-destructive data-highlighted:bg-destructive/10",
        false: "text-foreground",
      },
    },
    defaultVariants: { destructive: false },
  },
);

/** 行首 16px 指示槽：勾选/单选指示器与行首图标共用，保证 label 对齐网格 */
export const menuItemSlotVariants = cva(
  "flex size-4 shrink-0 items-center justify-center text-muted-foreground",
);

export const menuItemLabelVariants = cva("flex-1 truncate");

export const menuShortcutVariants = cva("ms-auto ps-3 font-mono text-[11px] text-muted-foreground");

export const menuGroupLabelVariants = cva(
  "px-2 ps-8 py-1.5 font-sans text-xs font-medium text-muted-foreground select-none",
);

export const menuSeparatorVariants = cva("mx-1 my-1 h-px border-0 bg-border");
/** 菜单树允许的最大子菜单嵌套深度：两层（超出降级为普通项并在开发环境告警） */
export const MENU_MAX_DEPTH = 2;

export interface MenuItemBase {
  id: string;
  label: ReactNode;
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
  /** 结构判别：携带 children 即渲染为子菜单 */
  children?: MenuItemNode[];
}

/** 复选项：受控成对 checked/onCheckedChange 或非受控 defaultChecked */
export interface MenuCheckboxItem extends MenuItemBase {
  type: "checkbox";
  checked?: boolean;
  defaultChecked?: boolean;
  onCheckedChange?: (checked: boolean) => void;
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
  items: MenuRadioItem[];
}

/** 分组节点：label 为分组标题，items 为组内叶子项 */
export interface MenuGroupItem {
  type: "group";
  id: string;
  label?: ReactNode;
  items: (MenuActionItem | MenuCheckboxItem | MenuSeparatorItem)[];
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

export interface MenuProps {
  trigger?: ReactElement;
  triggerLabel?: ReactNode;
  items: MenuItemNode[];
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  side?: "top" | "right" | "bottom" | "left";
  align?: "start" | "center" | "end";
  disabled?: boolean;
  className?: string;
}
interface MenuPersistentStore {
  values: Map<string, boolean | string>;
}

const MenuPersistentContext = createContext<MenuPersistentStore | null>(null);

const MenuPersistentProvider = ({ children }: { children: ReactNode }) => {
  // 懒初始化一次，避免在渲染期写 ref
  const [store] = useState<MenuPersistentStore>(() => ({ values: new Map() }));
  return <MenuPersistentContext.Provider value={store}>{children}</MenuPersistentContext.Provider>;
};

/**
 * 复选/单选项的持久非受控状态：受控时返回受控值，否则读写根级状态表。
 * 弹层重挂载后仍保持上次选择。
 */
const usePersistentMenuState = <T extends boolean | string>(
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
const ItemLabel = ({ item }: { item: MenuActionItem | MenuCheckboxItem | MenuSubmenuItem }) => (
  <>
    <span className={menuItemSlotVariants()} aria-hidden={item.icon ? true : undefined}>
      {item.icon}
    </span>
    <span className={menuItemLabelVariants()}>{item.label}</span>
    {item.shortcut && <kbd className={menuShortcutVariants()}>{item.shortcut}</kbd>}
  </>
);

const ActionNode = ({ item }: { item: MenuActionItem }) => (
  <BaseMenu.Item
    disabled={item.disabled}
    onClick={item.onSelect}
    className={menuItemVariants({ destructive: item.destructive })}
  >
    <ItemLabel item={item} />
  </BaseMenu.Item>
);

const CheckboxNode = ({ item }: { item: MenuCheckboxItem }) => {
  // 非受控状态持久化到菜单根，弹层关闭重开后保持勾选
  const [checked, setChecked] = usePersistentMenuState(
    `checkbox:${item.id}`,
    item.checked,
    item.defaultChecked ?? false,
  );

  return (
    <BaseMenu.CheckboxItem
      checked={checked}
      onCheckedChange={(next) => {
        setChecked(next);
        item.onCheckedChange?.(next);
      }}
      disabled={item.disabled}
      className={menuItemVariants({ destructive: item.destructive })}
    >
      <span className={menuItemSlotVariants()}>
        <BaseMenu.CheckboxItemIndicator>
          <Check aria-hidden="true" className="size-3.5 text-primary" strokeWidth={3} />
        </BaseMenu.CheckboxItemIndicator>
      </span>
      <span className={menuItemLabelVariants()}>{item.label}</span>
      {item.shortcut && <kbd className={menuShortcutVariants()}>{item.shortcut}</kbd>}
    </BaseMenu.CheckboxItem>
  );
};

const RadioGroupNode = ({ node }: { node: MenuRadioGroupItem }) => {
  // 非受控单选值持久化到菜单根，弹层关闭重开后保持选择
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
        <BaseMenu.GroupLabel className={menuGroupLabelVariants()}>{node.label}</BaseMenu.GroupLabel>
      )}
      {node.items.map((item) => (
        <BaseMenu.RadioItem
          key={item.id}
          value={item.radioValue}
          disabled={item.disabled}
          className={menuItemVariants({ destructive: item.destructive })}
        >
          <span className={menuItemSlotVariants()}>
            <BaseMenu.RadioItemIndicator>
              <span aria-hidden="true" className="block size-1.5 rounded-full bg-primary" />
            </BaseMenu.RadioItemIndicator>
          </span>
          <span className={menuItemLabelVariants()}>{item.label}</span>
          {item.shortcut && <kbd className={menuShortcutVariants()}>{item.shortcut}</kbd>}
        </BaseMenu.RadioItem>
      ))}
    </BaseMenu.RadioGroup>
  );
};

const GroupNode = ({ node, depth }: { node: MenuGroupItem; depth: number }) => (
  <BaseMenu.Group>
    {node.label && (
      <BaseMenu.GroupLabel className={menuGroupLabelVariants()}>{node.label}</BaseMenu.GroupLabel>
    )}
    <MenuNodes items={node.items} depth={depth} />
  </BaseMenu.Group>
);

const SubmenuNode = ({ item, depth }: { item: MenuSubmenuItem; depth: number }) => {
  if (depth >= MENU_MAX_DEPTH) {
    // 嵌套超深降级渲染为普通项，开发期可从控制台告警发现配置问题
    console.warn(
      `[Menu] 子菜单最多支持 ${MENU_MAX_DEPTH} 层嵌套，「${String(item.label)}」的深层子项已忽略展开。`,
    );
    return (
      <BaseMenu.Item
        disabled={item.disabled}
        className={menuItemVariants({ destructive: item.destructive })}
      >
        <ItemLabel item={item} />
      </BaseMenu.Item>
    );
  }

  return (
    <BaseMenu.SubmenuRoot disabled={item.disabled}>
      <BaseMenu.SubmenuTrigger className={menuItemVariants({ destructive: item.destructive })}>
        <ItemLabel item={item} />
        <ChevronRight aria-hidden="true" className="ms-auto size-3.5 text-muted-foreground" />
      </BaseMenu.SubmenuTrigger>
      <BaseMenu.Portal>
        <BaseMenu.Positioner
          side="right"
          align="start"
          sideOffset={2}
          className="z-(--ui-z-popover)"
        >
          <BaseMenu.Popup data-slot="menu" className={menuPopupVariants()}>
            <MenuNodes items={item.children} depth={depth + 1} />
          </BaseMenu.Popup>
        </BaseMenu.Positioner>
      </BaseMenu.Portal>
    </BaseMenu.SubmenuRoot>
  );
};

const renderNode = (item: MenuItemNode, depth: number): ReactNode => {
  if (item.type === "separator") {
    return <BaseMenu.Separator key={item.id} className={menuSeparatorVariants()} />;
  }
  if (item.type === "group") {
    return <GroupNode key={item.id} node={item} depth={depth} />;
  }
  if (item.type === "radio-group") {
    return <RadioGroupNode key={item.id} node={item} />;
  }
  if (item.type === "checkbox") {
    return <CheckboxNode key={item.id} item={item} />;
  }
  const children = "children" in item ? item.children : undefined;
  if (item.type === "submenu" || (children && children.length > 0)) {
    return (
      <SubmenuNode
        key={item.id}
        item={{ ...item, type: "submenu", children: children ?? [] }}
        depth={depth}
      />
    );
  }
  return <ActionNode key={item.id} item={item} />;
};

export const MenuNodes = ({ items, depth }: { items: MenuItemNode[]; depth: number }) => (
  <>{items.map((item) => renderNode(item, depth))}</>
);

export const MenuActionItems = ({ items }: { items: MenuItemNode[] }) => (
  <MenuNodes items={items} depth={1} />
);

export const Menu = ({
  trigger,
  triggerLabel = "打开菜单",
  items,
  open,
  defaultOpen,
  onOpenChange,
  side = "bottom",
  align = "start",
  disabled,
  className,
}: MenuProps) => {
  const triggerElement = trigger ?? (
    <button type="button" className={menuTriggerVariants()}>
      {triggerLabel}
    </button>
  );

  return (
    <MenuPersistentProvider>
      <BaseMenu.Root
        open={open}
        defaultOpen={defaultOpen}
        onOpenChange={(next) => onOpenChange?.(next)}
        disabled={disabled}
      >
        <BaseMenu.Trigger render={triggerElement} />
        <BaseMenu.Portal>
          <BaseMenu.Positioner
            side={side}
            align={align}
            sideOffset={6}
            className="z-(--ui-z-popover)"
          >
            <BaseMenu.Popup data-slot="menu" className={cn(menuPopupVariants(), className)}>
              <MenuNodes items={items} depth={1} />
            </BaseMenu.Popup>
          </BaseMenu.Positioner>
        </BaseMenu.Portal>
      </BaseMenu.Root>
    </MenuPersistentProvider>
  );
};
