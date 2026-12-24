import type {
  PlatformNotifications,
  PlatformSidebarLabels,
  PlatformSpaceGradient,
  PlatformSpaceItem,
} from "./platform-sidebar.types.js";

export const PLATFORM_GPU_HIGH_RATIO = 0.9;

export const PLATFORM_GRADIENT_CYCLE: readonly PlatformSpaceGradient[] = [
  "ember",
  "apricot",
  "ocean",
  "iris",
  "lagoon",
];

export const PLATFORM_ASK_MARK: readonly number[] = [1, 0, 1, 0, 1, 0, 1, 1, 1];

export const DEFAULT_PLATFORM_SIDEBAR_LABELS: PlatformSidebarLabels = {
  loading: "正在加载平台导航…",
  empty: "暂无平台导航数据",
  error: "平台导航加载失败",
  retry: "重试",
  sidebarLabel: "平台导航",
  primaryNavLabel: "主业务导航",
  modeSwitchLabel: "工作视图切换",
  workspaceSwitchLabel: "切换工作区",
  notificationsLabel: "消息通知",
  unreadSuffix: "条未读",
  searchLabel: "全局搜索",
  collapseLabel: "收起侧边栏",
  expandLabel: "展开侧边栏",
  spacesGroupLabel: "运行环境",
  addSpaceLabel: "新建运行环境",
  statusLiveLabel: "运行正常",
  statusDeployingLabel: "部署中",
  statusFailedLabel: "部署异常",
  accountMenuLabel: "账户菜单",
};

export const dedupePlatformItems = <T extends { id?: string }>(items: readonly T[]): T[] => {
  const seen = new Set<string>();
  const out: T[] = [];
  for (const item of items) {
    if (!item.id || seen.has(item.id)) continue;
    seen.add(item.id);
    out.push(item);
  }
  return out;
};

export const resolveSpaceGradient = (
  gradient: PlatformSpaceGradient | undefined,
  index: number,
): PlatformSpaceGradient =>
  gradient ?? PLATFORM_GRADIENT_CYCLE[index % PLATFORM_GRADIENT_CYCLE.length] ?? "ember";

export const clampGpuRatio = (value: number): number => {
  if (!Number.isFinite(value)) return 0;
  return Math.min(1, Math.max(0, value));
};

export const hasUnreadNotifications = (notifications?: PlatformNotifications): boolean => {
  if (!notifications || notifications.unread === undefined) return false;
  if (typeof notifications.unread === "boolean") return notifications.unread;
  return notifications.unread > 0;
};

export const buildNotificationsAriaLabel = (
  notifications: PlatformNotifications,
  labels: PlatformSidebarLabels,
): string => {
  if (typeof notifications.unread === "number" && notifications.unread > 0) {
    return `${labels.notificationsLabel}，${notifications.unread} ${labels.unreadSuffix}`;
  }
  if (notifications.unread === true) {
    return `${labels.notificationsLabel}，有未读消息`;
  }
  return labels.notificationsLabel;
};

export const buildPlatformSpaceAriaLabel = (
  space: PlatformSpaceItem,
  labels: PlatformSidebarLabels,
): string => {
  const parts = [space.label];
  if (space.status === "live") parts.push(labels.statusLiveLabel);
  else if (space.status === "deploying") parts.push(labels.statusDeployingLabel);
  else if (space.status === "failed") parts.push(labels.statusFailedLabel);
  if (space.meta) parts.push(space.meta);
  return parts.join("，");
};

export const platformUserInitials = (name: string): string => {
  const trimmed = name.trim();
  if (!trimmed) return "管";
  const parts = trimmed.split(/\s+/);
  const [first, second] = parts;
  if (first && second) return `${first[0] ?? ""}${second[0] ?? ""}`.toUpperCase();
  return trimmed.slice(0, 2);
};
