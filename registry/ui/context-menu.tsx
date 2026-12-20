// 本文件由 scripts/generate-registry.mjs 从组件源码生成，请勿手工修改。
"use client";

/** ContextMenu：由右键或长按区域触发的上下文动作菜单，支持动态目标解析、子菜单、复选/单选与双表面。 */

import {
  MENU_MAX_DEPTH,
  MenuPersistentProvider,
  menuEmptyVariants,
  menuGroupLabelVariants,
  menuHeaderVariants,
  menuItemDescriptionVariants,
  menuItemLabelVariants,
  menuItemSlotVariants,
  menuItemVariants,
  menuPopupVariants,
  menuSeparatorVariants,
  menuShortcutVariants,
  menuTitleVariants,
  type MenuSurface,
  usePersistentMenuState,
} from "@/components/ui/menu";
import { cn } from "@/lib/utils";
import { ContextMenu as BaseContextMenu } from "@base-ui/react/context-menu";
import { Check, ChevronRight } from "lucide-react";
import {
  Fragment,
  type ComponentProps,
  type KeyboardEvent,
  type MouseEvent,
  type ReactNode,
  useMemo,
  useState,
} from "react";

export const CONTEXT_MENU_POSITIONER_CLASS = "z-(--ui-z-popover)";
export const CONTEXT_MENU_SHORTCUT_CLASS = "font-mono text-[11px] text-muted-foreground";
export interface ContextMenuItemBase {
  id: string;
  label: ReactNode;
  description?: ReactNode;
  icon?: ReactNode;
  shortcut?: string;
  disabled?: boolean;
  destructive?: boolean;
}

export interface ContextMenuActionItem extends ContextMenuItemBase {
  type?: "action";
  /** 兼容旧版 action 勾选态；新场景推荐使用 type: "checkbox" */
  checked?: boolean;
  /** 兼容旧版分隔线标记；新场景推荐使用 type: "separator" 节点 */
  dividerBefore?: boolean;
  keepOpen?: boolean;
  onSelect?: () => void;
  /** 结构判别：携带 children 即渲染为子菜单 */
  children?: ContextMenuItemNode[];
}

export interface ContextMenuCheckboxItem extends ContextMenuItemBase {
  type: "checkbox";
  checked?: boolean;
  defaultChecked?: boolean;
  onCheckedChange?: (checked: boolean) => void;
  /** 默认 true（保持展开），设为 false 时切换后关闭菜单 */
  keepOpen?: boolean;
}

export interface ContextMenuRadioItem extends ContextMenuItemBase {
  type?: "radio";
  radioValue: string;
}

export interface ContextMenuRadioGroupItem {
  type: "radio-group";
  id: string;
  label?: ReactNode;
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  /** 默认 false，设为 true 时选择后关闭菜单 */
  closeOnClick?: boolean;
  items: ContextMenuRadioItem[];
}

export interface ContextMenuGroupItem {
  type: "group";
  id: string;
  label?: ReactNode;
  items: (
    | ContextMenuActionItem
    | ContextMenuCheckboxItem
    | ContextMenuRadioGroupItem
    | ContextMenuSeparatorItem
    | ContextMenuSubmenuItem
  )[];
}

export interface ContextMenuSeparatorItem {
  type: "separator";
  id: string;
}

export interface ContextMenuSubmenuItem extends ContextMenuItemBase {
  type: "submenu";
  children: ContextMenuItemNode[];
}

export type ContextMenuItemNode =
  | ContextMenuActionItem
  | ContextMenuCheckboxItem
  | ContextMenuRadioGroupItem
  | ContextMenuGroupItem
  | ContextMenuSeparatorItem
  | ContextMenuSubmenuItem;

export type ContextMenuItemsResolver = (target: HTMLElement | null) => ContextMenuItemNode[];

/** ContextMenu 内部生成的全部文案 */
export interface ContextMenuLabels {
  /** 菜单弹层的默认无障碍名称 */
  menuAriaLabel: string;
  /** 菜单项为空时的默认提示文案 */
  empty: string;
}

export interface ContextMenuProps extends Omit<ComponentProps<"div">, "children" | "title"> {
  children: ReactNode;
  /** 静态菜单项树，或根据右键命中元素动态返回菜单项树的函数 */
  items: ContextMenuItemNode[] | ContextMenuItemsResolver;
  /** 视觉表面：default 保持原有样式，clean 为轻量化紧凑风格，classic 为双阴影层次风格 */
  surface?: MenuSurface;
  /** 菜单顶部标题，支持随命中目标动态生成 */
  title?: ReactNode | ((target: HTMLElement | null) => ReactNode);
  /** 菜单顶部自定义头部区域 */
  header?: ReactNode;
  /** 菜单项为空时的自定义占位内容，省略时使用 labels.empty */
  empty?: ReactNode;
  /** 覆盖组件内部默认文案 */
  labels?: Partial<ContextMenuLabels>;
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  disabled?: boolean;
}
const isContextTrailingSurface = (surface: MenuSurface): boolean =>
  surface === "clean" || surface === "classic";

const shortcutClassFor = (surface: MenuSurface): string =>
  surface === "default" ? CONTEXT_MENU_SHORTCUT_CLASS : menuShortcutVariants({ surface });

const ContextItemBody = ({
  item,
  surface,
}: {
  item: ContextMenuItemBase;
  surface: MenuSurface;
}) => {
  const hasDescription = Boolean(item.description);
  return (
    <>
      {item.icon && (
        <span
          className={menuItemSlotVariants({ destructive: item.destructive, rich: hasDescription })}
          aria-hidden="true"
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
      {item.shortcut && <kbd className={shortcutClassFor(surface)}>{item.shortcut}</kbd>}
    </>
  );
};

const LegacyCheckedActionNode = ({
  item,
  surface,
}: {
  item: ContextMenuActionItem;
  surface: MenuSurface;
}) => (
  <Fragment>
    {item.dividerBefore && (
      <BaseContextMenu.Separator
        data-slot="context-menu-separator"
        className={menuSeparatorVariants({ surface })}
      />
    )}
    <BaseContextMenu.Item
      data-slot="context-menu-item"
      disabled={item.disabled}
      closeOnClick={item.keepOpen ? false : undefined}
      data-checked={String(item.checked)}
      onClick={item.onSelect}
      className={menuItemVariants({
        surface,
        destructive: item.destructive,
        rich: Boolean(item.description),
      })}
    >
      <span className="inline-flex min-w-0 flex-1 items-center gap-2">
        <span
          aria-hidden="true"
          className="inline-flex size-3.5 shrink-0 items-center justify-center"
        >
          {item.checked && <Check className="size-3.5 text-info" />}
        </span>
        <span className="truncate">{item.label}</span>
      </span>
      {item.shortcut && <kbd className={shortcutClassFor(surface)}>{item.shortcut}</kbd>}
    </BaseContextMenu.Item>
  </Fragment>
);

const ContextActionNode = ({
  item,
  surface,
}: {
  item: ContextMenuActionItem;
  surface: MenuSurface;
}) => {
  if (item.checked !== undefined) {
    return <LegacyCheckedActionNode item={item} surface={surface} />;
  }
  return (
    <Fragment>
      {item.dividerBefore && (
        <BaseContextMenu.Separator
          data-slot="context-menu-separator"
          className={menuSeparatorVariants({ surface })}
        />
      )}
      <BaseContextMenu.Item
        data-slot="context-menu-item"
        disabled={item.disabled}
        closeOnClick={item.keepOpen ? false : undefined}
        onClick={item.onSelect}
        className={menuItemVariants({
          surface,
          destructive: item.destructive,
          rich: Boolean(item.description),
        })}
      >
        <ContextItemBody item={item} surface={surface} />
      </BaseContextMenu.Item>
    </Fragment>
  );
};

const ContextCheckboxBody = ({
  item,
  surface,
}: {
  item: ContextMenuCheckboxItem;
  surface: MenuSurface;
}) => {
  if (isContextTrailingSurface(surface)) {
    return (
      <>
        <ContextItemBody item={item} surface={surface} />
        <span className="ms-auto flex size-4 shrink-0 items-center justify-center ps-2">
          <BaseContextMenu.CheckboxItemIndicator>
            <Check aria-hidden="true" className="size-3.5 text-foreground" strokeWidth={2.5} />
          </BaseContextMenu.CheckboxItemIndicator>
        </span>
      </>
    );
  }
  return (
    <>
      <span className={menuItemSlotVariants({ rich: Boolean(item.description) })}>
        <BaseContextMenu.CheckboxItemIndicator>
          <Check aria-hidden="true" className="size-3.5 text-primary" strokeWidth={3} />
        </BaseContextMenu.CheckboxItemIndicator>
      </span>
      <span className={menuItemLabelVariants()}>{item.label}</span>
      {item.shortcut && <kbd className={menuShortcutVariants({ surface })}>{item.shortcut}</kbd>}
    </>
  );
};

const ContextCheckboxNode = ({
  item,
  surface,
}: {
  item: ContextMenuCheckboxItem;
  surface: MenuSurface;
}) => {
  const [checked, setChecked] = usePersistentMenuState(
    `ctx-checkbox:${item.id}`,
    item.checked,
    item.defaultChecked ?? false,
  );
  return (
    <BaseContextMenu.CheckboxItem
      data-slot="context-menu-checkbox-item"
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
      <ContextCheckboxBody item={item} surface={surface} />
    </BaseContextMenu.CheckboxItem>
  );
};

const ContextRadioBody = ({
  item,
  surface,
}: {
  item: ContextMenuRadioItem;
  surface: MenuSurface;
}) => {
  if (isContextTrailingSurface(surface)) {
    return (
      <>
        <ContextItemBody item={item} surface={surface} />
        <span className="ms-auto flex size-4 shrink-0 items-center justify-center ps-2">
          <BaseContextMenu.RadioItemIndicator>
            <Check aria-hidden="true" className="size-3.5 text-foreground" strokeWidth={2.5} />
          </BaseContextMenu.RadioItemIndicator>
        </span>
      </>
    );
  }
  return (
    <>
      <span className={menuItemSlotVariants({ rich: Boolean(item.description) })}>
        <BaseContextMenu.RadioItemIndicator>
          <span aria-hidden="true" className="block size-1.5 rounded-full bg-primary" />
        </BaseContextMenu.RadioItemIndicator>
      </span>
      <span className={menuItemLabelVariants()}>{item.label}</span>
      {item.shortcut && <kbd className={menuShortcutVariants({ surface })}>{item.shortcut}</kbd>}
    </>
  );
};

const ContextRadioGroupNode = ({
  node,
  surface,
}: {
  node: ContextMenuRadioGroupItem;
  surface: MenuSurface;
}) => {
  const [value, setValue] = usePersistentMenuState(
    `ctx-radio:${node.id}`,
    node.value,
    node.defaultValue ?? "",
  );
  return (
    <BaseContextMenu.RadioGroup
      data-slot="context-menu-radio-group"
      value={value}
      onValueChange={(next) => {
        setValue(next as string);
        node.onValueChange?.(next as string);
      }}
    >
      {node.label && (
        <BaseContextMenu.GroupLabel
          data-slot="context-menu-group-label"
          className={menuGroupLabelVariants({ surface })}
        >
          {node.label}
        </BaseContextMenu.GroupLabel>
      )}
      {node.items.map((item) => (
        <BaseContextMenu.RadioItem
          key={item.id}
          data-slot="context-menu-radio-item"
          value={item.radioValue}
          closeOnClick={node.closeOnClick}
          disabled={item.disabled}
          className={menuItemVariants({
            surface,
            destructive: item.destructive,
            rich: Boolean(item.description),
          })}
        >
          <ContextRadioBody item={item} surface={surface} />
        </BaseContextMenu.RadioItem>
      ))}
    </BaseContextMenu.RadioGroup>
  );
};
const ContextGroupNode = ({
  node,
  depth,
  surface,
}: {
  node: ContextMenuGroupItem;
  depth: number;
  surface: MenuSurface;
}) => (
  <BaseContextMenu.Group data-slot="context-menu-group">
    {node.label && (
      <BaseContextMenu.GroupLabel
        data-slot="context-menu-group-label"
        className={menuGroupLabelVariants({ surface })}
      >
        {node.label}
      </BaseContextMenu.GroupLabel>
    )}
    <ContextMenuNodes items={node.items} depth={depth} surface={surface} />
  </BaseContextMenu.Group>
);

const ContextSubmenuFallback = ({
  item,
  surface,
}: {
  item: ContextMenuSubmenuItem;
  surface: MenuSurface;
}) => (
  <BaseContextMenu.Item
    data-slot="context-menu-item"
    disabled={item.disabled}
    className={menuItemVariants({ surface, destructive: item.destructive })}
  >
    <ContextItemBody item={item} surface={surface} />
  </BaseContextMenu.Item>
);

const ContextSubmenuNode = ({
  item,
  depth,
  surface,
}: {
  item: ContextMenuSubmenuItem;
  depth: number;
  surface: MenuSurface;
}) => {
  if (depth >= MENU_MAX_DEPTH) {
    console.warn(
      `[ContextMenu] 子菜单最多支持 ${MENU_MAX_DEPTH} 层嵌套，「${String(item.label)}」的深层子项已忽略展开。`,
    );
    return <ContextSubmenuFallback item={item} surface={surface} />;
  }
  const trailing = isContextTrailingSurface(surface);
  const triggerClass = menuItemVariants({
    surface,
    destructive: item.destructive,
    rich: Boolean(item.description),
  });
  return (
    <BaseContextMenu.SubmenuRoot disabled={item.disabled}>
      <BaseContextMenu.SubmenuTrigger
        data-slot="context-menu-submenu-trigger"
        className={triggerClass}
      >
        <ContextItemBody item={item} surface={surface} />
        <ChevronRight aria-hidden="true" className="ms-auto size-3.5 text-muted-foreground" />
      </BaseContextMenu.SubmenuTrigger>
      <BaseContextMenu.Portal>
        <BaseContextMenu.Positioner
          side="right"
          align="start"
          sideOffset={trailing ? 4 : 2}
          alignOffset={trailing ? -4 : 0}
          className={CONTEXT_MENU_POSITIONER_CLASS}
        >
          <BaseContextMenu.Popup
            data-slot="context-menu-submenu"
            data-surface={surface}
            className={menuPopupVariants({ surface })}
          >
            <ContextMenuNodes items={item.children} depth={depth + 1} surface={surface} />
          </BaseContextMenu.Popup>
        </BaseContextMenu.Positioner>
      </BaseContextMenu.Portal>
    </BaseContextMenu.SubmenuRoot>
  );
};

const renderContextNode = (
  item: ContextMenuItemNode,
  depth: number,
  surface: MenuSurface,
): ReactNode => {
  if (item.type === "separator") {
    return (
      <BaseContextMenu.Separator
        key={item.id}
        data-slot="context-menu-separator"
        className={menuSeparatorVariants({ surface })}
      />
    );
  }
  if (item.type === "group") {
    return <ContextGroupNode key={item.id} node={item} depth={depth} surface={surface} />;
  }
  if (item.type === "radio-group") {
    return <ContextRadioGroupNode key={item.id} node={item} surface={surface} />;
  }
  if (item.type === "checkbox") {
    return <ContextCheckboxNode key={item.id} item={item} surface={surface} />;
  }
  const children = "children" in item ? item.children : undefined;
  if (item.type === "submenu" || (children && children.length > 0)) {
    return (
      <ContextSubmenuNode
        key={item.id}
        item={{ ...item, type: "submenu", children: children ?? [] }}
        depth={depth}
        surface={surface}
      />
    );
  }
  return <ContextActionNode key={item.id} item={item} surface={surface} />;
};

const ContextMenuNodes = ({
  items,
  depth,
  surface = "default",
}: {
  items: ContextMenuItemNode[];
  depth: number;
  surface?: MenuSurface;
}) => <>{items.map((item) => renderContextNode(item, depth, surface))}</>;
export const DEFAULT_CONTEXT_MENU_LABELS: ContextMenuLabels = {
  menuAriaLabel: "上下文菜单",
  empty: "暂无可用操作",
};

const isContextMenuKey = (event: KeyboardEvent): boolean =>
  event.key === "ContextMenu" || (event.shiftKey && event.key === "F10");

function nativePopupProps(props: ContextMenuProps) {
  const {
    children: _children,
    items: _items,
    surface: _surface,
    title: _title,
    header: _header,
    empty: _empty,
    labels: _labels,
    open: _open,
    defaultOpen: _defaultOpen,
    onOpenChange: _onOpenChange,
    disabled: _disabled,
    className: _className,
    "aria-label": _ariaLabel,
    ...rest
  } = props;
  return rest;
}

function useActiveTarget() {
  const [activeTarget, setActiveTarget] = useState<HTMLElement | null>(null);
  const onContextMenuCapture = (event: MouseEvent) => {
    setActiveTarget(event.target instanceof HTMLElement ? event.target : null);
  };
  const onKeyDownCapture = (event: KeyboardEvent) => {
    if (!isContextMenuKey(event)) return;
    setActiveTarget(event.target instanceof HTMLElement ? event.target : null);
  };
  return { activeTarget, onContextMenuCapture, onKeyDownCapture };
}

const ContextPopupContent = ({
  header,
  title,
  empty,
  items,
  surface,
}: {
  header?: ReactNode;
  title?: ReactNode;
  empty: ReactNode;
  items: ContextMenuItemNode[];
  surface: MenuSurface;
}) => (
  <>
    {header && (
      <div data-slot="context-menu-header" className={menuHeaderVariants()}>
        {header}
      </div>
    )}
    {title && (
      <div data-slot="context-menu-title" className={menuTitleVariants({ surface })}>
        {title}
      </div>
    )}
    {items.length > 0 ? (
      <ContextMenuNodes items={items} depth={1} surface={surface} />
    ) : (
      <div data-slot="context-menu-empty" className={menuEmptyVariants()}>
        {empty}
      </div>
    )}
  </>
);

export const ContextMenu = (props: ContextMenuProps) => {
  const surface = props.surface ?? "default";
  const { activeTarget, onContextMenuCapture, onKeyDownCapture } = useActiveTarget();
  const mergedLabels = useMemo(
    () => ({ ...DEFAULT_CONTEXT_MENU_LABELS, ...props.labels }),
    [props.labels],
  );
  const resolvedItems = typeof props.items === "function" ? props.items(activeTarget) : props.items;
  const resolvedTitle = typeof props.title === "function" ? props.title(activeTarget) : props.title;

  return (
    <MenuPersistentProvider>
      <BaseContextMenu.Root
        open={props.open}
        defaultOpen={props.defaultOpen}
        onOpenChange={(next) => props.onOpenChange?.(next)}
        disabled={props.disabled}
      >
        <BaseContextMenu.Trigger
          data-slot="context-menu-trigger"
          onContextMenuCapture={onContextMenuCapture}
          onKeyDownCapture={onKeyDownCapture}
        >
          {props.children}
        </BaseContextMenu.Trigger>
        <BaseContextMenu.Portal>
          <BaseContextMenu.Positioner className={CONTEXT_MENU_POSITIONER_CLASS}>
            <BaseContextMenu.Popup
              {...nativePopupProps(props)}
              aria-label={props["aria-label"] ?? mergedLabels.menuAriaLabel}
              data-slot="context-menu"
              data-surface={surface}
              className={cn(menuPopupVariants({ surface }), props.className)}
            >
              <ContextPopupContent
                header={props.header}
                title={resolvedTitle}
                empty={props.empty ?? mergedLabels.empty}
                items={resolvedItems}
                surface={surface}
              />
            </BaseContextMenu.Popup>
          </BaseContextMenu.Positioner>
        </BaseContextMenu.Portal>
      </BaseContextMenu.Root>
    </MenuPersistentProvider>
  );
};
