import { useCallback, useState } from "react";
import { DEFAULT_DATA_STATE_LABELS } from "@matt-ui/ui/data-state";
import type {
  SettingsNotificationChannel,
  SettingsNotificationsDigestConfig,
  SettingsNotificationsNavSection,
  SettingsNotificationsQuietHoursConfig,
  SettingsNotificationsScreenBaseProps,
  SettingsNotificationsScreenData,
  SettingsNotificationsScreenLabels,
} from "./settings-notifications-screen.types.js";

export const SETTINGS_NOTIFICATION_CHANNELS: readonly SettingsNotificationChannel[] = [
  "email",
  "mobile",
  "both",
  "inbox",
];

export const DEFAULT_DIGEST_TIME_OPTIONS: readonly string[] = [
  "07:00",
  "08:00",
  "09:00",
  "12:00",
  "18:00",
  "21:00",
];

export const DEFAULT_QUIET_TIME_OPTIONS: readonly string[] = [
  "00:00",
  "06:00",
  "07:00",
  "08:00",
  "09:00",
  "20:00",
  "21:00",
  "22:00",
  "23:00",
];

export const DEFAULT_DIGEST_CONFIG: SettingsNotificationsDigestConfig = {
  enabled: false,
  sendTime: "09:00",
};

export const DEFAULT_QUIET_HOURS_CONFIG: SettingsNotificationsQuietHoursConfig = {
  enabled: false,
  startTime: "22:00",
  endTime: "08:00",
  allowUrgent: true,
};

export const DEFAULT_SETTINGS_NOTIFICATIONS_LABELS: SettingsNotificationsScreenLabels = {
  ...DEFAULT_DATA_STATE_LABELS,
  defaultTitle: "通知设置",
  settingsNavLabel: "系统设置分组导航",
  settingsNavHeading: "设置",
  digestSectionTitle: "每日摘要邮件",
  digestSectionDescription: "汇总当天未读对话、协作提及与任务进展，按设定时间统一发送一次。",
  digestToggleLabel: "开启每日摘要",
  digestTimeLabel: "每日发送时间",
  digestTimezonePrefix: (timezone) => `时区：${timezone}`,
  digestSaveAction: "保存摘要设置",
  digestSavedHint: "摘要设置已保存",
  digestEnabledBadge: "已启用",
  digestDisabledBadge: "已停用",
  matrixSectionTitle: "通知类型渠道矩阵",
  matrixSectionDescription:
    "为每类工作区事件选择唯一投递渠道：邮件、移动端、双渠道或仅站内收件箱。",
  matrixCategoryColumn: "通知类型",
  matrixCountSummary: (count) => `共 ${count} 类通知`,
  channelEmail: "邮件",
  channelMobile: "移动端",
  channelBoth: "双渠道",
  channelInbox: "仅站内收件箱",
  channelCellAriaLabel: (category, channel) => `${category}：${channel}`,
  criticalBadge: "关键告警",
  learnMoreLabel: "规则说明",
  quietHoursSectionTitle: "夜间免打扰静默时段",
  quietHoursSectionDescription: "在指定时段内暂停邮件与移动端推送，通知仍保留于站内收件箱。",
  quietHoursToggleLabel: "开启夜间免打扰",
  quietStartLabel: "开始时间",
  quietEndLabel: "结束时间",
  quietUrgentToggleLabel: "允许关键安全告警穿透",
  quietUrgentDescription: "异常登录与凭据吊销事件将不受静默时段限制。",
  quietActiveBadge: (start, end) => `静默 ${start} – ${end}`,
  quietInactiveBadge: "未开启",
};

export const isSettingsNotificationsDataEmpty = (
  data?: SettingsNotificationsScreenData,
): boolean => {
  if (!data) return true;
  const hasCategories = (data.categories?.length ?? 0) > 0;
  return !hasCategories && !data.digest && !data.quietHours;
};

export const isSafeSettingsNotificationsHref = (href?: string): boolean => {
  if (!href) return false;
  try {
    const parsed = new URL(href.trim());
    return parsed.protocol === "http:" || parsed.protocol === "https:";
  } catch {
    return false;
  }
};

export const formatSettingsNotificationsNumber = (
  value: number,
  formatter?: (num: number) => string,
): string => (formatter ? formatter(value) : new Intl.NumberFormat().format(value));

export const getNotificationChannelLabel = (
  channel: SettingsNotificationChannel,
  labels: SettingsNotificationsScreenLabels,
): string => {
  if (channel === "email") return labels.channelEmail;
  if (channel === "mobile") return labels.channelMobile;
  if (channel === "both") return labels.channelBoth;
  return labels.channelInbox;
};

export const ensureTimeOptionIncluded = (
  options: readonly string[],
  currentValue: string,
): readonly string[] => {
  if (!currentValue || options.includes(currentValue)) return options;
  return [currentValue, ...options];
};

export interface SettingsNotificationsNavGroup {
  group: string;
  items: readonly SettingsNotificationsNavSection[];
}

export const groupSettingsNotificationsSections = (
  sections: readonly SettingsNotificationsNavSection[],
): readonly SettingsNotificationsNavGroup[] => {
  const order: string[] = [];
  const buckets = new Map<string, SettingsNotificationsNavSection[]>();
  for (const section of sections) {
    const key = section.group ?? "";
    const existing = buckets.get(key);
    if (existing) {
      existing.push(section);
    } else {
      order.push(key);
      buckets.set(key, [section]);
    }
  }
  return order.map((group) => ({ group, items: buckets.get(group) ?? [] }));
};

export const resolveNotificationChannel = (
  categoryId: string,
  baseChannel: SettingsNotificationChannel,
  localOverrides: ReadonlyMap<string, SettingsNotificationChannel>,
  controlledOverrides?: Readonly<Record<string, SettingsNotificationChannel>>,
): SettingsNotificationChannel => {
  if (controlledOverrides && Object.hasOwn(controlledOverrides, categoryId)) {
    return controlledOverrides[categoryId] ?? baseChannel;
  }
  return localOverrides.get(categoryId) ?? baseChannel;
};

export const useSettingsNotificationsControlledState = <T>(
  controlled: T | undefined,
  defaultValue: T,
  onChange?: (next: T) => void,
): readonly [T, (next: T) => void] => {
  const [internal, setInternal] = useState<T>(defaultValue);
  const value = controlled !== undefined ? controlled : internal;
  const setValue = useCallback(
    (next: T) => {
      if (controlled === undefined) setInternal(next);
      onChange?.(next);
    },
    [controlled, onChange],
  );
  return [value, setValue] as const;
};

export const stripSettingsNotificationsProps = (
  props: SettingsNotificationsScreenBaseProps & { data?: unknown; adapter?: unknown },
) => {
  const {
    data: _dt,
    adapter: _ad,
    status: _st,
    error: _err,
    onRetry: _or,
    loadingState: _ls,
    emptyState: _es,
    errorState: _ers,
    shell: _sh,
    shellData: _sd,
    activeSettingsSection: _ass,
    defaultActiveSettingsSection: _dass,
    onSelectSettingsSection: _osss,
    digest: _dg,
    defaultDigest: _ddg,
    onSaveDigest: _osd,
    channelOverrides: _co,
    onChangeChannel: _occ,
    quietHours: _qh,
    defaultQuietHours: _dqh,
    onChangeQuietHours: _ocqh,
    formatValue: _fv,
    labels: _lb,
    className: _cn,
    style: _sy,
    ...domProps
  } = props;
  return domProps;
};
