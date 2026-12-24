import type { DataSourceProps, DataStateLabels, DataStatusProps } from "@matt-ui/ui/data-state";
import type { ComponentProps, ReactNode } from "react";

export type SupportSidebarSurface = "clean" | "classic";

export type SupportPresence = "online" | "away" | "offline";

export type SupportTileTone = "mail" | "chat" | "crm" | "phone" | "web";

export type SupportNavIcon =
  "inbox" | "user" | "mentions" | "chat" | "open" | "snoozed" | "waiting";

export interface SupportWorkspace {
  name: string;
  logo?: ReactNode;
}

export interface SupportPersonInfo {
  avatar?: string;
  presence?: string;
}

export interface SupportItem {
  id: string;
  label: string;
  icon?: SupportNavIcon | ReactNode;
  tile?: SupportTileTone;
  color?: string;
  person?: SupportPersonInfo;
  agent?: boolean;
  busy?: boolean;
  badge?: number | string;
  meta?: number | string;
  dot?: boolean;
  defaultOpen?: boolean;
  children?: readonly SupportItem[];
}

export interface SupportGroup {
  id: string;
  label: string;
  defaultOpen?: boolean;
  items: readonly SupportItem[];
}

export interface SupportSlaSummary {
  label: string;
  value?: string;
  onTime: number;
  atRisk?: number;
  breached?: number;
  onClick?: () => void;
}

export interface SupportUser {
  name: string;
  detail?: string;
  avatar?: string;
  onSettings?: () => void;
}

export interface SupportActiveMeta {
  kind: "nav" | "group" | "child";
  label: string;
}

export interface SupportSidebarData {
  workspace: SupportWorkspace;
  nav: readonly SupportItem[];
  groups?: readonly SupportGroup[];
  sla?: SupportSlaSummary;
  user?: SupportUser;
}

export interface SupportSidebarLabels extends DataStateLabels {
  sidebarLabel: string;
  primaryNavLabel: string;
  collapseLabel: string;
  expandLabel: string;
  searchLabel: string;
  unreadLabel: string;
  onlineLabel: string;
  awayLabel: string;
  offlineLabel: string;
  atRiskUnit: string;
  breachedUnit: string;
  toggleChildrenLabel: (name: string, open: boolean) => string;
  settingsLabel: string;
}

export interface SupportSidebarBaseProps
  extends Omit<ComponentProps<"aside">, "onSelect">, DataStatusProps {
  surface?: SupportSidebarSurface;
  workspace?: SupportWorkspace;
  onSearch?: () => void;
  nav?: readonly SupportItem[];
  groups?: readonly SupportGroup[];
  sla?: SupportSlaSummary;
  user?: SupportUser;
  current?: string;
  defaultCurrent?: string;
  onSelect?: (id: string, meta: SupportActiveMeta) => void;
  collapsed?: boolean;
  defaultCollapsed?: boolean;
  onCollapsedChange?: (collapsed: boolean) => void;
  label?: string;
  labels?: Partial<SupportSidebarLabels>;
}

export type SupportSidebarProps<TSource = SupportSidebarData> = SupportSidebarBaseProps &
  DataSourceProps<SupportSidebarData, TSource>;
