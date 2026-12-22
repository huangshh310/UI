// 本文件由 scripts/generate-registry.mjs 从组件源码生成，请勿手工修改。
"use client";

/** NavigationMenu：站点级导航，支持普通链接和悬停/点击展开的链接分组。 */

import { cn } from "@/lib/utils";
import { NavigationMenu as BaseNavigationMenu } from "@base-ui/react/navigation-menu";
import { cva } from "class-variance-authority";
import { type CSSProperties, type MouseEvent, type ReactNode } from "react";

export const navigationMenuTriggerVariants = cva(
  "inline-flex h-9 cursor-pointer appearance-none items-center gap-1 rounded-lg border-0 bg-transparent px-3 font-sans text-sm font-medium text-foreground outline-none transition-colors duration-(--ui-duration-fast) hover:bg-accent focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring data-popup-open:bg-accent disabled:cursor-not-allowed disabled:opacity-50",
);

export const navigationMenuLinkVariants = cva(
  "inline-flex h-9 items-center rounded-lg px-3 text-sm font-medium text-foreground no-underline outline-none transition-colors duration-(--ui-duration-fast) hover:bg-accent focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring data-active:bg-accent data-active:font-semibold aria-disabled:pointer-events-none aria-disabled:opacity-50",
);
/** 分组面板内的导航链接 */
export interface NavigationMenuLinkItem {
  id: string;
  label: ReactNode;
  href: string;
  description?: ReactNode;
  /** 是否为当前页面 */
  active?: boolean;
  /** 禁用后不可点击、不触发导航 */
  disabled?: boolean;
}

/** 顶层导航项：提供 links 时渲染为展开分组，否则渲染为普通链接 */
export interface NavigationMenuEntry {
  id: string;
  label: ReactNode;
  href?: string;
  active?: boolean;
  disabled?: boolean;
  links?: NavigationMenuLinkItem[];
}

/** onNavigate 的载荷：被点击的顶层链接或分组内链接 */
export type NavigationMenuNavigateItem = NavigationMenuEntry | NavigationMenuLinkItem;

export interface NavigationMenuProps {
  /** 导航配置 */
  items: NavigationMenuEntry[];
  /** 排布方向 */
  orientation?: "horizontal" | "vertical";
  /** 受控的当前展开分组 id，null 表示全部收起 */
  value?: string | null;
  /** 非受控的初始展开分组 id */
  defaultValue?: string | null;
  /** 展开分组变化时触发 */
  onValueChange?: (value: string | null) => void;
  /**
   * 点击任意导航链接时触发；在回调内调用 event.preventDefault() 可接管跳转（如 SPA 路由）。
   */
  onNavigate?: (item: NavigationMenuNavigateItem, event: MouseEvent<HTMLAnchorElement>) => void;
  /** 导航地标的可访问名称；页面存在多个导航时用于区分 */
  "aria-label"?: string;
  className?: string;
  style?: CSSProperties;
}
const listClass = "m-0 flex list-none items-center gap-1 p-0";
const panelClass =
  "w-80 rounded-xl border border-solid border-border/80 bg-popover p-3 text-popover-foreground shadow-lg outline-none backdrop-blur-xl dark:border-white/10";
const panelLinkClass =
  "block rounded-lg p-2 no-underline outline-none transition-colors duration-(--ui-duration-fast) hover:bg-accent focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring aria-disabled:pointer-events-none aria-disabled:opacity-50";

const SAFE_PROTOCOLS = new Set(["http:", "https:"]);

/** 链接协议白名单：相对地址与 http(s) 放行，javascript:/vbscript:/data: 等一律拦截 */
const toSafeHref = (href: string | undefined): string | undefined => {
  if (!href) return undefined;
  const match = /^([a-z][a-z\d+.-]*):/i.exec(href.trim());
  if (!match) return href;
  return SAFE_PROTOCOLS.has(`${match[1]?.toLowerCase()}:`) ? href : undefined;
};

type NavigateHandler = NavigationMenuProps["onNavigate"];

const createClickHandler =
  (item: NavigationMenuNavigateItem, onNavigate: NavigateHandler) =>
  (event: MouseEvent<HTMLAnchorElement>) => {
    if (item.disabled) {
      event.preventDefault();
      return;
    }
    onNavigate?.(item, event);
  };

const PanelLink = ({
  link,
  onNavigate,
}: {
  link: NavigationMenuLinkItem;
  onNavigate: NavigateHandler;
}) => (
  <BaseNavigationMenu.Link
    href={link.disabled ? undefined : toSafeHref(link.href)}
    active={link.active}
    aria-disabled={link.disabled || undefined}
    closeOnClick
    data-slot="navigation-menu-panel-link"
    onClick={createClickHandler(link, onNavigate)}
    className={panelLinkClass}
  >
    <span className="block text-sm font-medium text-foreground">{link.label}</span>
    {link.description && (
      <span className="mt-0.5 block text-xs text-muted-foreground">{link.description}</span>
    )}
  </BaseNavigationMenu.Link>
);

const NavigationEntry = ({
  item,
  onNavigate,
}: {
  item: NavigationMenuEntry;
  onNavigate: NavigateHandler;
}) => {
  if (!item.links) {
    return (
      <BaseNavigationMenu.Item value={item.id} data-slot="navigation-menu-item">
        <BaseNavigationMenu.Link
          href={item.disabled ? undefined : (toSafeHref(item.href) ?? "#")}
          active={item.active}
          aria-disabled={item.disabled || undefined}
          data-slot="navigation-menu-link"
          onClick={createClickHandler(item, onNavigate)}
          className={navigationMenuLinkVariants()}
        >
          {item.label}
        </BaseNavigationMenu.Link>
      </BaseNavigationMenu.Item>
    );
  }

  return (
    <BaseNavigationMenu.Item value={item.id} data-slot="navigation-menu-item">
      <BaseNavigationMenu.Trigger
        disabled={item.disabled}
        data-slot="navigation-menu-trigger"
        className={navigationMenuTriggerVariants()}
      >
        {item.label}
        <BaseNavigationMenu.Icon aria-hidden="true">⌄</BaseNavigationMenu.Icon>
      </BaseNavigationMenu.Trigger>
      <BaseNavigationMenu.Content
        data-slot="navigation-menu-content"
        className="flex flex-col gap-1"
      >
        {item.links.map((link) => (
          <PanelLink key={link.id} link={link} onNavigate={onNavigate} />
        ))}
      </BaseNavigationMenu.Content>
    </BaseNavigationMenu.Item>
  );
};

export const NavigationMenu = ({
  items,
  orientation = "horizontal",
  value,
  defaultValue,
  onValueChange,
  onNavigate,
  "aria-label": ariaLabel,
  className,
  style,
}: NavigationMenuProps) => (
  <BaseNavigationMenu.Root
    orientation={orientation}
    value={value}
    defaultValue={defaultValue}
    onValueChange={onValueChange ? (next) => onValueChange(next ?? null) : undefined}
    aria-label={ariaLabel}
    data-slot="navigation-menu"
    className={className}
    style={style}
  >
    <BaseNavigationMenu.List
      data-slot="navigation-menu-list"
      className={cn(listClass, orientation === "vertical" && "flex-col items-stretch")}
    >
      {items.map((item) => (
        <NavigationEntry key={item.id} item={item} onNavigate={onNavigate} />
      ))}
    </BaseNavigationMenu.List>
    <BaseNavigationMenu.Portal>
      <BaseNavigationMenu.Positioner
        side="bottom"
        align="start"
        sideOffset={8}
        className="z-(--ui-z-popover)"
      >
        <BaseNavigationMenu.Popup data-slot="navigation-menu-popup" className={panelClass}>
          <BaseNavigationMenu.Viewport />
        </BaseNavigationMenu.Popup>
      </BaseNavigationMenu.Positioner>
    </BaseNavigationMenu.Portal>
  </BaseNavigationMenu.Root>
);
