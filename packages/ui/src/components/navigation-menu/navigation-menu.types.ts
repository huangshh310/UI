/** NavigationMenu 的公开类型定义。 */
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
