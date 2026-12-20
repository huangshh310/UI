"use client";

/** NavigationMenu：站点级导航，支持普通链接和悬停/点击展开的链接分组。 */
import { NavigationMenu as BaseNavigationMenu } from "@base-ui/react/navigation-menu";
import { cn } from "@matt-ui/utils";
import type { MouseEvent } from "react";
import type {
  NavigationMenuEntry,
  NavigationMenuLinkItem,
  NavigationMenuNavigateItem,
  NavigationMenuProps,
} from "./navigation-menu.types.js";
import {
  navigationMenuLinkVariants,
  navigationMenuTriggerVariants,
} from "./navigation-menu.variants.js";

const listClass = "m-0 flex list-none items-center gap-1 p-0";
const panelClass =
  "w-80 rounded-xl border border-solid border-border/80 bg-popover p-3 text-popover-foreground shadow-[0_14px_36px_-12px_rgba(0,0,0,0.18)] outline-none backdrop-blur-xl dark:border-white/10 dark:shadow-[0_20px_44px_-14px_rgba(0,0,0,0.72)]";
const panelLinkClass =
  "block rounded-lg p-2 no-underline outline-none transition-colors duration-(--ui-duration-fast) hover:bg-accent focus-visible:ring-2 focus-visible:ring-ring/50 aria-disabled:pointer-events-none aria-disabled:opacity-50";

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
