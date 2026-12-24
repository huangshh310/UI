import type {
  SupportGroup,
  SupportItem,
  SupportPresence,
  SupportSidebarLabels,
  SupportSlaSummary,
} from "./support-sidebar.types.js";

export const SPS_AGENT_MARK: readonly number[] = [1, 0, 1, 0, 1, 0, 1, 1, 1];

export const DEFAULT_SUPPORT_SIDEBAR_LABELS: SupportSidebarLabels = {
  loading: "正在加载客服收件箱导航…",
  empty: "暂无客服队列数据",
  error: "客服导航加载失败",
  retry: "重试",
  sidebarLabel: "客服收件箱导航",
  primaryNavLabel: "核心队列",
  collapseLabel: "收起侧边栏",
  expandLabel: "展开侧边栏",
  searchLabel: "搜索工单与会话",
  unreadLabel: "有未读消息",
  onlineLabel: "在线",
  awayLabel: "离开",
  offlineLabel: "离线",
  atRiskUnit: "即将超时",
  breachedUnit: "已超时",
  toggleChildrenLabel: (name, open) => (open ? `收起${name}` : `展开${name}`),
  settingsLabel: "客服个人设置",
};

const VALID_PRESENCE = new Set<string>(["online", "away", "offline"]);

export const parseSupportPresence = (value?: string): SupportPresence | null =>
  value && VALID_PRESENCE.has(value) ? (value as SupportPresence) : null;

const filterItems = (items: readonly SupportItem[], seen: Set<string>): SupportItem[] => {
  const out: SupportItem[] = [];
  for (const item of items) {
    if (!item.id || seen.has(item.id)) continue;
    seen.add(item.id);
    const children = item.children ? filterItems(item.children, seen) : undefined;
    out.push(children ? { ...item, children } : item);
  }
  return out;
};

export const dedupeSupportMenu = (nav: readonly SupportItem[], groups: readonly SupportGroup[]) => {
  const itemSeen = new Set<string>();
  const groupSeen = new Set<string>();
  const cleanNav = filterItems(nav, itemSeen);
  const cleanGroups: SupportGroup[] = [];
  for (const group of groups) {
    if (!group.id || groupSeen.has(group.id)) continue;
    groupSeen.add(group.id);
    cleanGroups.push({ ...group, items: filterItems(group.items, itemSeen) });
  }
  return { navItems: cleanNav, groups: cleanGroups };
};

export const clampSlaCount = (n?: number): number =>
  typeof n === "number" && Number.isFinite(n) && n > 0 ? Math.round(n) : 0;

export const computeSlaSegments = (sla: SupportSlaSummary) => {
  const onTime = clampSlaCount(sla.onTime);
  const atRisk = clampSlaCount(sla.atRisk);
  const breached = clampSlaCount(sla.breached);
  const total = Math.max(1, onTime + atRisk + breached);
  return {
    onTime,
    atRisk,
    breached,
    onTimePct: (onTime / total) * 100,
    atRiskPct: (atRisk / total) * 100,
    breachedPct: (breached / total) * 100,
  };
};

export const buildSupportItemAriaLabel = (
  item: SupportItem,
  labels: SupportSidebarLabels,
): string => {
  const parts = [item.label];
  const presence = parseSupportPresence(item.person?.presence);
  if (presence === "online") parts.push(labels.onlineLabel);
  else if (presence === "away") parts.push(labels.awayLabel);
  else if (presence === "offline") parts.push(labels.offlineLabel);
  if (item.dot) parts.push(labels.unreadLabel);
  if (item.badge !== undefined) parts.push(String(item.badge));
  else if (item.meta !== undefined) parts.push(String(item.meta));
  return parts.join("，");
};

export const supportInitials = (name: string): string => {
  const trimmed = name.trim();
  if (!trimmed) return "客";
  const parts = trimmed.split(/\s+/);
  const [first, second] = parts;
  if (first && second) return `${first[0] ?? ""}${second[0] ?? ""}`.toUpperCase();
  return trimmed.slice(0, 2);
};
