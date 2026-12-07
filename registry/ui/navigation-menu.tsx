// 本文件由 scripts/generate-registry.mjs 从组件源码生成，请勿手工修改。
"use client";

/** NavigationMenu：站点级导航，支持普通链接和悬停/点击展开的链接分组。 */

import { cn } from "@/lib/utils";
import { NavigationMenu as BaseNavigationMenu } from "@base-ui/react/navigation-menu";
import { cva } from "class-variance-authority";

export const navigationMenuTriggerVariants = cva(
  "inline-flex h-9 cursor-pointer appearance-none items-center gap-1 rounded-lg border-0 bg-transparent px-3 font-sans text-sm font-medium text-foreground outline-none transition-colors duration-(--ui-duration-fast) hover:bg-accent focus-visible:ring-2 focus-visible:ring-ring/50 data-popup-open:bg-accent",
);

export const navigationMenuLinkVariants = cva(
  "inline-flex h-9 items-center rounded-lg px-3 text-sm font-medium text-foreground no-underline outline-none transition-colors duration-(--ui-duration-fast) hover:bg-accent focus-visible:ring-2 focus-visible:ring-ring/50 data-active:bg-accent data-active:font-semibold",
);
export interface NavigationMenuLinkItem {
  id: string;
  label: string;
  href: string;
  description?: string;
  active?: boolean;
}

export interface NavigationMenuEntry {
  id: string;
  label: string;
  href?: string;
  active?: boolean;
  links?: NavigationMenuLinkItem[];
}

export interface NavigationMenuProps {
  items: NavigationMenuEntry[];
  orientation?: "horizontal" | "vertical";
  className?: string;
}
const listClass = "m-0 flex list-none items-center gap-1 p-0";
const panelClass =
  "w-80 rounded-xl border border-solid border-border/80 bg-popover p-3 text-popover-foreground shadow-[0_14px_36px_-12px_rgba(0,0,0,0.18)] outline-none backdrop-blur-xl dark:border-white/10 dark:shadow-[0_20px_44px_-14px_rgba(0,0,0,0.72)]";
const panelLinkClass =
  "block rounded-lg p-2 no-underline outline-none transition-colors duration-(--ui-duration-fast) hover:bg-accent focus-visible:ring-2 focus-visible:ring-ring/50";

const NavigationEntry = ({ item }: { item: NavigationMenuEntry }) => {
  if (!item.links) {
    return (
      <BaseNavigationMenu.Item value={item.id}>
        <BaseNavigationMenu.Link
          href={item.href ?? "#"}
          active={item.active}
          className={navigationMenuLinkVariants()}
        >
          {item.label}
        </BaseNavigationMenu.Link>
      </BaseNavigationMenu.Item>
    );
  }

  return (
    <BaseNavigationMenu.Item value={item.id}>
      <BaseNavigationMenu.Trigger className={navigationMenuTriggerVariants()}>
        {item.label}
        <BaseNavigationMenu.Icon aria-hidden="true">⌄</BaseNavigationMenu.Icon>
      </BaseNavigationMenu.Trigger>
      <BaseNavigationMenu.Content className="flex flex-col gap-1">
        {item.links.map((link) => (
          <BaseNavigationMenu.Link
            key={link.id}
            href={link.href}
            active={link.active}
            closeOnClick
            className={panelLinkClass}
          >
            <span className="block text-sm font-medium text-foreground">{link.label}</span>
            {link.description && (
              <span className="mt-0.5 block text-xs text-muted-foreground">{link.description}</span>
            )}
          </BaseNavigationMenu.Link>
        ))}
      </BaseNavigationMenu.Content>
    </BaseNavigationMenu.Item>
  );
};

export const NavigationMenu = ({
  items,
  orientation = "horizontal",
  className,
}: NavigationMenuProps) => (
  <BaseNavigationMenu.Root
    orientation={orientation}
    data-slot="navigation-menu"
    className={className}
  >
    <BaseNavigationMenu.List
      className={cn(listClass, orientation === "vertical" && "flex-col items-stretch")}
    >
      {items.map((item) => (
        <NavigationEntry key={item.id} item={item} />
      ))}
    </BaseNavigationMenu.List>
    <BaseNavigationMenu.Portal>
      <BaseNavigationMenu.Positioner
        side="bottom"
        align="start"
        sideOffset={8}
        className="z-(--ui-z-popover)"
      >
        <BaseNavigationMenu.Popup className={panelClass}>
          <BaseNavigationMenu.Viewport />
        </BaseNavigationMenu.Popup>
      </BaseNavigationMenu.Positioner>
    </BaseNavigationMenu.Portal>
  </BaseNavigationMenu.Root>
);
