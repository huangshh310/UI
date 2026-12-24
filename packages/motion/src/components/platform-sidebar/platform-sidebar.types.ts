import type { DataSourceProps, DataStateLabels, DataStatusProps } from "@matt-ui/ui/data-state";
import type { ComponentProps, ReactNode } from "react";

export type PlatformSidebarSurface = "clean" | "classic";

export type PlatformSpaceGradient = "ember" | "apricot" | "ocean" | "iris" | "lagoon";

export type PlatformSpaceStatus = "live" | "deploying" | "failed";

export type PlatformNavIcon =
  "models" | "knowledge" | "deployments" | "agents" | "billing" | "docs" | "support";

export type PlatformSpaceIcon = "rocket" | "flask" | "cloud" | "cube" | "layers";

export interface PlatformWorkspace {
  name: string;
  logo?: ReactNode;
  onSwitch?: () => void;
}

export interface PlatformModeOption {
  id: string;
  label: string;
  agent?: boolean;
}

export interface PlatformNotifications {
  unread?: number | boolean;
  onOpen?: () => void;
}

export interface PlatformNavItem {
  id: string;
  label: string;
  icon?: PlatformNavIcon | ReactNode;
  agent?: boolean;
  meta?: number | string;
  badge?: number | string;
}

export interface PlatformSpaceItem {
  id: string;
  label: string;
  gradient?: PlatformSpaceGradient;
  icon?: PlatformSpaceIcon | ReactNode;
  status?: PlatformSpaceStatus;
  meta?: string;
}

export interface PlatformSpacesGroup {
  label?: string;
  items: readonly PlatformSpaceItem[];
  onAdd?: () => void;
}

export interface PlatformGpuUsage {
  label: string;
  value: number;
  detail?: string;
  onClick?: () => void;
}

export interface PlatformFooterLink {
  id: string;
  label: string;
  icon?: PlatformNavIcon | ReactNode;
  onClick?: () => void;
}

export interface PlatformUser {
  name: string;
  detail?: string;
  avatar?: string;
  onMenu?: () => void;
}

export interface PlatformActiveMeta {
  kind: "nav" | "space" | "link";
  label: string;
}

export interface PlatformSidebarData {
  workspace: PlatformWorkspace;
  modes?: readonly PlatformModeOption[];
  notifications?: PlatformNotifications;
  nav: readonly PlatformNavItem[];
  spaces?: PlatformSpacesGroup;
  usage?: PlatformGpuUsage;
  links?: readonly PlatformFooterLink[];
  user?: PlatformUser;
}

export interface PlatformSidebarLabels extends DataStateLabels {
  sidebarLabel: string;
  primaryNavLabel: string;
  modeSwitchLabel: string;
  workspaceSwitchLabel: string;
  notificationsLabel: string;
  unreadSuffix: string;
  searchLabel: string;
  collapseLabel: string;
  expandLabel: string;
  spacesGroupLabel: string;
  addSpaceLabel: string;
  statusLiveLabel: string;
  statusDeployingLabel: string;
  statusFailedLabel: string;
  accountMenuLabel: string;
}

export interface PlatformSidebarBaseProps
  extends Omit<ComponentProps<"aside">, "onSelect">, DataStatusProps {
  surface?: PlatformSidebarSurface;
  workspace?: PlatformWorkspace;
  modes?: readonly PlatformModeOption[];
  mode?: string;
  defaultMode?: string;
  onModeChange?: (id: string) => void;
  onSearch?: () => void;
  notifications?: PlatformNotifications;
  nav?: readonly PlatformNavItem[];
  spaces?: PlatformSpacesGroup;
  usage?: PlatformGpuUsage;
  links?: readonly PlatformFooterLink[];
  user?: PlatformUser;
  current?: string;
  defaultCurrent?: string;
  onSelect?: (id: string, meta: PlatformActiveMeta) => void;
  collapsed?: boolean;
  defaultCollapsed?: boolean;
  onCollapsedChange?: (collapsed: boolean) => void;
  label?: string;
  labels?: Partial<PlatformSidebarLabels>;
}

export type PlatformSidebarProps<TSource = PlatformSidebarData> = PlatformSidebarBaseProps &
  DataSourceProps<PlatformSidebarData, TSource>;
