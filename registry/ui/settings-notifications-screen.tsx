// 本文件由 scripts/generate-registry.mjs 从组件源码生成，请勿手工修改。
"use client";

import {
  AppShell,
  type AppShellData,
  type AppShellFrameVariant,
} from "@/components/ui/app-shell-inset";
import {
  DEFAULT_DATA_STATE_LABELS,
  DataState,
  resolveDataStatus,
  type DataSourceProps,
  type DataStateLabels,
  type DataStatusProps,
  useAdaptedData,
} from "@/components/ui/data-state";
import { cn } from "@/lib/utils";
import { cva } from "class-variance-authority";
import { BellRing, Check, Clock, ExternalLink, MoonStar, Save } from "lucide-react";
import { type ComponentProps, useCallback, useId, useMemo, useState } from "react";

export const settingsNotificationsRootVariants = cva(
  "@container relative box-border flex w-full min-w-0 flex-col bg-card text-sm text-foreground antialiased",
  {
    variants: {
      inShell: {
        true: "h-full min-h-0 bg-card",
        false:
          "min-h-[640px] overflow-hidden rounded-2xl bg-card shadow-[0_0_0_0.5px_var(--ui-border)]",
      },
    },
    defaultVariants: { inShell: false },
  },
);

export const settingsNotificationsNavItemVariants = cva(
  "box-border flex w-full cursor-pointer appearance-none items-center justify-between gap-2 rounded-lg border-0 px-2.5 py-1.5 text-left text-xs font-medium transition-colors duration-(--ui-duration-fast) outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring motion-reduce:transition-none",
  {
    variants: {
      active: {
        true: "bg-card text-foreground shadow-[0_0_0_0.5px_var(--ui-border)]",
        false: "bg-transparent text-muted-foreground hover:bg-secondary/60 hover:text-foreground",
      },
    },
    defaultVariants: { active: false },
  },
);

export const settingsNotificationsSwitchTrackVariants = cva(
  "relative box-border inline-flex h-[18px] w-8 shrink-0 cursor-pointer appearance-none items-center rounded-full border-0 p-0.5 transition-colors duration-(--ui-duration-fast) outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring motion-reduce:transition-none",
  {
    variants: {
      checked: {
        true: "bg-primary",
        false: "bg-secondary shadow-[inset_0_0_0_0.5px_var(--ui-border)]",
      },
    },
    defaultVariants: { checked: false },
  },
);

export const settingsNotificationsSwitchThumbVariants = cva(
  "pointer-events-none block size-3.5 rounded-full bg-card shadow-xs transition-transform duration-(--ui-duration-fast) motion-reduce:transition-none",
  {
    variants: {
      checked: {
        true: "translate-x-3.5",
        false: "translate-x-0",
      },
    },
    defaultVariants: { checked: false },
  },
);

export const settingsNotificationsChannelBtnVariants = cva(
  "box-border inline-flex h-6 cursor-pointer appearance-none items-center justify-center gap-1 rounded-[6px] border-0 px-2 text-[11px] font-medium whitespace-nowrap transition-colors duration-(--ui-duration-fast) outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-1 focus-visible:outline-ring motion-reduce:transition-none",
  {
    variants: {
      selected: {
        true: "bg-card text-foreground shadow-[0_0_0_0.5px_var(--ui-border)]",
        false: "bg-transparent text-muted-foreground hover:text-foreground",
      },
    },
    defaultVariants: { selected: false },
  },
);

export const settingsNotificationsStatusBadgeVariants = cva(
  "inline-flex shrink-0 items-center rounded-[5px] px-1.5 py-0.5 text-[11px] font-medium leading-none",
  {
    variants: {
      tone: {
        active: "bg-success/12 text-success",
        muted: "bg-secondary text-muted-foreground",
        warning: "bg-warning/14 text-warning",
      },
    },
    defaultVariants: { tone: "muted" },
  },
);

export const settingsNotificationsScrollClass =
  "flex min-h-0 flex-1 flex-col overflow-y-auto bg-card outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:-outline-offset-2 focus-visible:outline-ring";

export const settingsNotificationsCardClass =
  "box-border flex min-w-0 flex-col overflow-hidden rounded-xl bg-card shadow-[0_0_0_0.5px_var(--ui-border)]";

export const settingsNotificationsPrimaryBtnClass =
  "box-border inline-flex h-8 shrink-0 cursor-pointer appearance-none items-center justify-center gap-1.5 rounded-lg border-0 bg-primary px-3 text-xs font-medium text-primary-foreground transition-colors duration-(--ui-duration-fast) outline-none hover:bg-primary/90 focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring disabled:cursor-not-allowed disabled:opacity-50 motion-reduce:transition-none";

export const settingsNotificationsSelectClass =
  "box-border h-8 cursor-pointer rounded-md border-0 bg-card px-2.5 text-xs font-medium text-foreground shadow-[0_0_0_0.5px_var(--ui-border)] outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-1 focus-visible:outline-ring disabled:cursor-not-allowed disabled:opacity-50";
export type SettingsNotificationChannel = "email" | "mobile" | "both" | "inbox";

export interface SettingsNotificationsNavSection {
  id: string;
  label: string;
  group?: string;
  badge?: string;
  description?: string;
}

export interface SettingsNotificationsDigestConfig {
  enabled: boolean;
  sendTime: string;
  timezone?: string;
}

export interface SettingsNotificationsQuietHoursConfig {
  enabled: boolean;
  startTime: string;
  endTime: string;
  allowUrgent?: boolean;
}

export interface SettingsNotificationCategoryItem {
  id: string;
  title: string;
  description?: string;
  group?: string;
  channel: SettingsNotificationChannel;
  critical?: boolean;
  helpHref?: string;
}

export interface SettingsNotificationsScreenData {
  title?: string;
  subtitle?: string;
  settingsNavTitle?: string;
  settingsSections?: readonly SettingsNotificationsNavSection[];
  activeSettingsSection?: string;
  digest?: SettingsNotificationsDigestConfig;
  digestTimeOptions?: readonly string[];
  categories?: readonly SettingsNotificationCategoryItem[];
  quietHours?: SettingsNotificationsQuietHoursConfig;
  quietTimeOptions?: readonly string[];
}

export interface SettingsNotificationsScreenLabels extends DataStateLabels {
  defaultTitle: string;
  settingsNavLabel: string;
  settingsNavHeading: string;
  digestSectionTitle: string;
  digestSectionDescription: string;
  digestToggleLabel: string;
  digestTimeLabel: string;
  digestTimezonePrefix: (timezone: string) => string;
  digestSaveAction: string;
  digestSavedHint: string;
  digestEnabledBadge: string;
  digestDisabledBadge: string;
  matrixSectionTitle: string;
  matrixSectionDescription: string;
  matrixCategoryColumn: string;
  matrixCountSummary: (count: string) => string;
  channelEmail: string;
  channelMobile: string;
  channelBoth: string;
  channelInbox: string;
  channelCellAriaLabel: (category: string, channel: string) => string;
  criticalBadge: string;
  learnMoreLabel: string;
  quietHoursSectionTitle: string;
  quietHoursSectionDescription: string;
  quietHoursToggleLabel: string;
  quietStartLabel: string;
  quietEndLabel: string;
  quietUrgentToggleLabel: string;
  quietUrgentDescription: string;
  quietActiveBadge: (start: string, end: string) => string;
  quietInactiveBadge: string;
}

export interface SettingsNotificationsScreenBaseProps
  extends Omit<ComponentProps<"div">, "children">, DataStatusProps {
  shell?: AppShellFrameVariant | false;
  shellData?: AppShellData;
  activeSettingsSection?: string;
  defaultActiveSettingsSection?: string;
  onSelectSettingsSection?: (sectionId: string) => void;
  digest?: SettingsNotificationsDigestConfig;
  defaultDigest?: SettingsNotificationsDigestConfig;
  onSaveDigest?: (config: SettingsNotificationsDigestConfig) => void;
  channelOverrides?: Readonly<Record<string, SettingsNotificationChannel>>;
  onChangeChannel?: (categoryId: string, channel: SettingsNotificationChannel) => void;
  quietHours?: SettingsNotificationsQuietHoursConfig;
  defaultQuietHours?: SettingsNotificationsQuietHoursConfig;
  onChangeQuietHours?: (config: SettingsNotificationsQuietHoursConfig) => void;
  formatValue?: (value: number) => string;
  labels?: Partial<SettingsNotificationsScreenLabels>;
}

export type SettingsNotificationsScreenProps<TSource = SettingsNotificationsScreenData> =
  SettingsNotificationsScreenBaseProps & DataSourceProps<SettingsNotificationsScreenData, TSource>;
const SETTINGS_NOTIFICATION_CHANNELS: readonly SettingsNotificationChannel[] = [
  "email",
  "mobile",
  "both",
  "inbox",
];

const DEFAULT_DIGEST_TIME_OPTIONS: readonly string[] = [
  "07:00",
  "08:00",
  "09:00",
  "12:00",
  "18:00",
  "21:00",
];

const DEFAULT_QUIET_TIME_OPTIONS: readonly string[] = [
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

const DEFAULT_DIGEST_CONFIG: SettingsNotificationsDigestConfig = {
  enabled: false,
  sendTime: "09:00",
};

const DEFAULT_QUIET_HOURS_CONFIG: SettingsNotificationsQuietHoursConfig = {
  enabled: false,
  startTime: "22:00",
  endTime: "08:00",
  allowUrgent: true,
};

const DEFAULT_SETTINGS_NOTIFICATIONS_LABELS: SettingsNotificationsScreenLabels = {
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

const isSettingsNotificationsDataEmpty = (data?: SettingsNotificationsScreenData): boolean => {
  if (!data) return true;
  const hasCategories = (data.categories?.length ?? 0) > 0;
  return !hasCategories && !data.digest && !data.quietHours;
};

const isSafeSettingsNotificationsHref = (href?: string): boolean => {
  if (!href) return false;
  try {
    const parsed = new URL(href.trim());
    return parsed.protocol === "http:" || parsed.protocol === "https:";
  } catch {
    return false;
  }
};

const formatSettingsNotificationsNumber = (
  value: number,
  formatter?: (num: number) => string,
): string => (formatter ? formatter(value) : new Intl.NumberFormat().format(value));

const getNotificationChannelLabel = (
  channel: SettingsNotificationChannel,
  labels: SettingsNotificationsScreenLabels,
): string => {
  if (channel === "email") return labels.channelEmail;
  if (channel === "mobile") return labels.channelMobile;
  if (channel === "both") return labels.channelBoth;
  return labels.channelInbox;
};

const ensureTimeOptionIncluded = (
  options: readonly string[],
  currentValue: string,
): readonly string[] => {
  if (!currentValue || options.includes(currentValue)) return options;
  return [currentValue, ...options];
};

interface SettingsNotificationsNavGroup {
  group: string;
  items: readonly SettingsNotificationsNavSection[];
}

const groupSettingsNotificationsSections = (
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

const resolveNotificationChannel = (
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

const useSettingsNotificationsControlledState = <T,>(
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

const stripSettingsNotificationsProps = (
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
interface SettingsNotificationsSidebarProps {
  heading?: string;
  sections: readonly SettingsNotificationsNavSection[];
  activeSectionId: string;
  labels: SettingsNotificationsScreenLabels;
  onSelectSection: (sectionId: string) => void;
}

const SettingsNotificationsNavGroupBlock = ({
  group,
  activeSectionId,
  onSelectSection,
}: {
  group: SettingsNotificationsNavGroup;
  activeSectionId: string;
  onSelectSection: (sectionId: string) => void;
}) => (
  <div className="flex flex-col gap-1">
    {group.group && (
      <p className="m-0 px-2.5 py-0.5 text-[11px] font-medium text-muted-foreground">
        {group.group}
      </p>
    )}
    <div className="flex flex-wrap gap-1 @[760px]:flex-col">
      {group.items.map((item) => {
        const isActive = item.id === activeSectionId;
        return (
          <button
            key={item.id}
            type="button"
            aria-current={isActive ? "page" : undefined}
            onClick={() => onSelectSection(item.id)}
            className={settingsNotificationsNavItemVariants({ active: isActive })}
          >
            <span className="truncate">{item.label}</span>
            {item.badge && (
              <span className="shrink-0 rounded-[5px] bg-secondary px-1.5 py-0.5 font-mono text-[10px] leading-none text-muted-foreground">
                {item.badge}
              </span>
            )}
          </button>
        );
      })}
    </div>
  </div>
);

const SettingsNotificationsSidebar = ({
  heading,
  sections,
  activeSectionId,
  labels,
  onSelectSection,
}: SettingsNotificationsSidebarProps) => {
  const navId = useId();
  if (sections.length === 0) return null;
  const groups = groupSettingsNotificationsSections(sections);

  return (
    <div
      data-slot="settings-notifications-sidebar"
      className="box-border flex shrink-0 flex-col gap-3 border-b border-border/50 bg-secondary/25 p-3 @[760px]:border-r @[760px]:border-b-0 @[760px]:p-4"
    >
      <p className="m-0 px-2.5 text-xs font-semibold text-foreground">
        {heading ?? labels.settingsNavHeading}
      </p>
      <nav aria-label={`${labels.settingsNavLabel} (${navId})`} className="flex flex-col gap-3">
        {groups.map((group) => (
          <SettingsNotificationsNavGroupBlock
            key={group.group || "default"}
            group={group}
            activeSectionId={activeSectionId}
            onSelectSection={onSelectSection}
          />
        ))}
      </nav>
    </div>
  );
};

interface SettingsNotificationsHeaderProps {
  title?: string;
  subtitle?: string;
  labels: SettingsNotificationsScreenLabels;
}

const SettingsNotificationsHeader = ({
  title,
  subtitle,
  labels,
}: SettingsNotificationsHeaderProps) => (
  <header
    data-slot="settings-notifications-header"
    className="flex flex-col gap-1 border-b border-border/50 pb-5"
  >
    <h2 className="m-0 text-base font-semibold tracking-tight text-foreground">
      {title ?? labels.defaultTitle}
    </h2>
    {subtitle && <p className="m-0 text-xs text-muted-foreground">{subtitle}</p>}
  </header>
);
const NotificationsToggleSwitch = ({
  checked,
  ariaLabel,
  onToggle,
}: {
  checked: boolean;
  ariaLabel: string;
  onToggle: () => void;
}) => (
  <button
    type="button"
    role="switch"
    aria-checked={checked}
    aria-label={ariaLabel}
    onClick={onToggle}
    className={settingsNotificationsSwitchTrackVariants({ checked })}
  >
    <span className={settingsNotificationsSwitchThumbVariants({ checked })} />
  </button>
);

const DigestSectionHeader = ({
  enabled,
  labels,
}: {
  enabled: boolean;
  labels: SettingsNotificationsScreenLabels;
}) => (
  <div className="flex flex-col gap-0.5">
    <div className="flex flex-wrap items-center gap-2">
      <h2 className="m-0 text-sm font-semibold text-foreground">{labels.digestSectionTitle}</h2>
      <span
        className={settingsNotificationsStatusBadgeVariants({
          tone: enabled ? "active" : "muted",
        })}
      >
        {enabled ? labels.digestEnabledBadge : labels.digestDisabledBadge}
      </span>
    </div>
    <p className="m-0 text-xs text-muted-foreground">{labels.digestSectionDescription}</p>
  </div>
);

const DigestToggleRow = ({
  enabled,
  timezone,
  labels,
  onToggle,
}: {
  enabled: boolean;
  timezone?: string;
  labels: SettingsNotificationsScreenLabels;
  onToggle: () => void;
}) => (
  <div className="flex items-center justify-between gap-4 px-4 py-3.5">
    <div className="flex min-w-0 items-center gap-3">
      <span className="inline-flex size-8 shrink-0 items-center justify-center rounded-lg bg-secondary/70 text-foreground">
        <BellRing className="size-4" aria-hidden="true" />
      </span>
      <div className="flex min-w-0 flex-col gap-0.5">
        <span className="text-[13px] font-medium text-foreground">{labels.digestToggleLabel}</span>
        {timezone && (
          <span className="font-mono text-[11px] text-muted-foreground">
            {labels.digestTimezonePrefix(timezone)}
          </span>
        )}
      </div>
    </div>
    <NotificationsToggleSwitch
      checked={enabled}
      ariaLabel={labels.digestToggleLabel}
      onToggle={onToggle}
    />
  </div>
);

const DigestSaveControls = ({
  saved,
  labels,
  onSaveDigest,
}: {
  saved: boolean;
  labels: SettingsNotificationsScreenLabels;
  onSaveDigest: () => void;
}) => (
  <>
    {saved && (
      <span className="inline-flex items-center gap-1 rounded-[5px] bg-success/12 px-1.5 py-0.5 text-[11px] font-medium leading-none text-success">
        <Check className="size-3" aria-hidden="true" />
        {labels.digestSavedHint}
      </span>
    )}
    <button
      type="button"
      data-slot="settings-notifications-save-digest"
      onClick={onSaveDigest}
      className={settingsNotificationsPrimaryBtnClass}
    >
      <Save className="size-3.5" aria-hidden="true" />
      {labels.digestSaveAction}
    </button>
  </>
);

const DigestTimeRow = ({
  digest,
  options,
  saved,
  labels,
  onChangeTime,
  onSaveDigest,
}: {
  digest: SettingsNotificationsDigestConfig;
  options: readonly string[];
  saved: boolean;
  labels: SettingsNotificationsScreenLabels;
  onChangeTime: (sendTime: string) => void;
  onSaveDigest: () => void;
}) => {
  const sendTimeId = useId();
  return (
    <div className="flex flex-wrap items-center justify-between gap-4 px-4 py-3.5">
      <div className="flex items-center gap-2">
        <Clock className="size-3.5 shrink-0 text-muted-foreground" aria-hidden="true" />
        <label htmlFor={sendTimeId} className="text-[13px] font-medium text-foreground">
          {labels.digestTimeLabel}
        </label>
      </div>
      <div className="flex flex-wrap items-center gap-2.5">
        <select
          id={sendTimeId}
          value={digest.sendTime}
          disabled={!digest.enabled}
          onChange={(event) => onChangeTime(event.target.value)}
          className={settingsNotificationsSelectClass}
        >
          {options.map((time) => (
            <option key={time} value={time}>
              {time}
            </option>
          ))}
        </select>
        <DigestSaveControls saved={saved} labels={labels} onSaveDigest={onSaveDigest} />
      </div>
    </div>
  );
};

interface SettingsNotificationsDigestCardProps {
  digest: SettingsNotificationsDigestConfig;
  timeOptions: readonly string[];
  saved: boolean;
  labels: SettingsNotificationsScreenLabels;
  onUpdateDigest: (next: SettingsNotificationsDigestConfig) => void;
  onSaveDigest: () => void;
}

const SettingsNotificationsDigestCard = ({
  digest,
  timeOptions,
  saved,
  labels,
  onUpdateDigest,
  onSaveDigest,
}: SettingsNotificationsDigestCardProps) => {
  const options = ensureTimeOptionIncluded(timeOptions, digest.sendTime);

  return (
    <section data-slot="settings-notifications-digest" className="flex min-w-0 flex-col gap-2.5">
      <DigestSectionHeader enabled={digest.enabled} labels={labels} />
      <div className={cn(settingsNotificationsCardClass, "divide-y divide-border/50")}>
        <DigestToggleRow
          enabled={digest.enabled}
          timezone={digest.timezone}
          labels={labels}
          onToggle={() => onUpdateDigest({ ...digest, enabled: !digest.enabled })}
        />
        <DigestTimeRow
          digest={digest}
          options={options}
          saved={saved}
          labels={labels}
          onChangeTime={(sendTime) => onUpdateDigest({ ...digest, sendTime })}
          onSaveDigest={onSaveDigest}
        />
      </div>
    </section>
  );
};
interface SettingsNotificationsMatrixRowItem extends SettingsNotificationCategoryItem {
  resolvedChannel: SettingsNotificationChannel;
}

interface SettingsNotificationsMatrixCardProps {
  items: readonly SettingsNotificationsMatrixRowItem[];
  labels: SettingsNotificationsScreenLabels;
  formatValue?: (value: number) => string;
  onChangeChannel: (categoryId: string, channel: SettingsNotificationChannel) => void;
}

const MatrixCategoryInfo = ({
  item,
  labels,
}: {
  item: SettingsNotificationsMatrixRowItem;
  labels: SettingsNotificationsScreenLabels;
}) => {
  const safeHref = isSafeSettingsNotificationsHref(item.helpHref) ? item.helpHref : undefined;

  return (
    <div className="flex min-w-0 flex-1 flex-col gap-0.5">
      <div className="flex flex-wrap items-center gap-1.5">
        <span className="text-[13px] font-medium text-foreground">{item.title}</span>
        {item.critical && (
          <span className="inline-flex shrink-0 items-center rounded-[5px] bg-warning/14 px-1.5 py-0.5 text-[10.5px] font-medium leading-none text-warning">
            {labels.criticalBadge}
          </span>
        )}
      </div>
      {item.description && (
        <p className="m-0 text-xs leading-relaxed text-muted-foreground">{item.description}</p>
      )}
      {safeHref && (
        <a
          href={safeHref}
          target="_blank"
          rel="noopener noreferrer"
          className="mt-0.5 inline-flex w-fit items-center gap-1 text-[11px] text-info underline-offset-2 hover:underline focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring"
        >
          <span>{labels.learnMoreLabel}</span>
          <ExternalLink className="size-3" aria-hidden="true" />
        </a>
      )}
    </div>
  );
};

const NotificationMatrixRow = ({
  item,
  labels,
  onChangeChannel,
}: {
  item: SettingsNotificationsMatrixRowItem;
  labels: SettingsNotificationsScreenLabels;
  onChangeChannel: (categoryId: string, channel: SettingsNotificationChannel) => void;
}) => (
  <li
    data-slot="settings-notifications-matrix-row"
    data-category-id={item.id}
    className="flex flex-wrap items-center justify-between gap-4 px-4 py-3.5"
  >
    <MatrixCategoryInfo item={item} labels={labels} />
    <div className="inline-flex h-7 shrink-0 items-center gap-0.5 rounded-lg bg-secondary/60 p-0.5">
      {SETTINGS_NOTIFICATION_CHANNELS.map((channel) => {
        const selected = item.resolvedChannel === channel;
        const channelText = getNotificationChannelLabel(channel, labels);
        return (
          <button
            key={channel}
            type="button"
            aria-pressed={selected}
            aria-label={labels.channelCellAriaLabel(item.title, channelText)}
            onClick={() => onChangeChannel(item.id, channel)}
            className={settingsNotificationsChannelBtnVariants({ selected })}
          >
            {channelText}
          </button>
        );
      })}
    </div>
  </li>
);

const SettingsNotificationsMatrixCard = ({
  items,
  labels,
  formatValue,
  onChangeChannel,
}: SettingsNotificationsMatrixCardProps) => {
  if (items.length === 0) return null;

  return (
    <section data-slot="settings-notifications-matrix" className="flex min-w-0 flex-col gap-2.5">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div className="flex flex-col gap-0.5">
          <h2 className="m-0 text-sm font-semibold text-foreground">{labels.matrixSectionTitle}</h2>
          <p className="m-0 text-xs text-muted-foreground">{labels.matrixSectionDescription}</p>
        </div>
        <span className="inline-flex shrink-0 items-center rounded-[5px] bg-secondary px-2 py-0.5 font-mono text-[11px] font-medium leading-none text-muted-foreground">
          {labels.matrixCountSummary(formatSettingsNotificationsNumber(items.length, formatValue))}
        </span>
      </div>
      <div className={settingsNotificationsCardClass}>
        <ul className="m-0 flex list-none flex-col divide-y divide-border/50 p-0">
          {items.map((item) => (
            <NotificationMatrixRow
              key={item.id}
              item={item}
              labels={labels}
              onChangeChannel={onChangeChannel}
            />
          ))}
        </ul>
      </div>
    </section>
  );
};
const QuietTimeSelectRow = ({
  label,
  value,
  disabled,
  options,
  onChange,
}: {
  label: string;
  value: string;
  disabled: boolean;
  options: readonly string[];
  onChange: (value: string) => void;
}) => {
  const selectId = useId();
  return (
    <div className="flex items-center justify-between gap-4 px-4 py-3.5">
      <label htmlFor={selectId} className="text-[13px] font-medium text-foreground">
        {label}
      </label>
      <select
        id={selectId}
        value={value}
        disabled={disabled}
        onChange={(event) => onChange(event.target.value)}
        className={settingsNotificationsSelectClass}
      >
        {options.map((time) => (
          <option key={time} value={time}>
            {time}
          </option>
        ))}
      </select>
    </div>
  );
};

const QuietHoursSectionHeader = ({
  quietHours,
  labels,
}: {
  quietHours: SettingsNotificationsQuietHoursConfig;
  labels: SettingsNotificationsScreenLabels;
}) => (
  <div className="flex flex-col gap-0.5">
    <div className="flex flex-wrap items-center gap-2">
      <h2 className="m-0 text-sm font-semibold text-foreground">{labels.quietHoursSectionTitle}</h2>
      <span
        className={settingsNotificationsStatusBadgeVariants({
          tone: quietHours.enabled ? "warning" : "muted",
        })}
      >
        {quietHours.enabled
          ? labels.quietActiveBadge(quietHours.startTime, quietHours.endTime)
          : labels.quietInactiveBadge}
      </span>
    </div>
    <p className="m-0 text-xs text-muted-foreground">{labels.quietHoursSectionDescription}</p>
  </div>
);

const QuietHoursToggleRow = ({
  enabled,
  labels,
  onToggle,
}: {
  enabled: boolean;
  labels: SettingsNotificationsScreenLabels;
  onToggle: () => void;
}) => (
  <div className="flex items-center justify-between gap-4 px-4 py-3.5">
    <div className="flex min-w-0 items-center gap-3">
      <span className="inline-flex size-8 shrink-0 items-center justify-center rounded-lg bg-secondary/70 text-foreground">
        <MoonStar className="size-4" aria-hidden="true" />
      </span>
      <span className="text-[13px] font-medium text-foreground">
        {labels.quietHoursToggleLabel}
      </span>
    </div>
    <NotificationsToggleSwitch
      checked={enabled}
      ariaLabel={labels.quietHoursToggleLabel}
      onToggle={onToggle}
    />
  </div>
);

const QuietUrgentBypassRow = ({
  allowUrgent,
  labels,
  onToggle,
}: {
  allowUrgent: boolean;
  labels: SettingsNotificationsScreenLabels;
  onToggle: () => void;
}) => (
  <div className="p-3">
    <div className="flex items-center justify-between gap-4 rounded-[10px] bg-secondary/45 px-3.5 py-2.5">
      <div className="min-w-0">
        <p className="m-0 text-xs font-medium text-foreground">{labels.quietUrgentToggleLabel}</p>
        <p className="m-0 mt-0.5 text-[11px] text-muted-foreground">
          {labels.quietUrgentDescription}
        </p>
      </div>
      <NotificationsToggleSwitch
        checked={allowUrgent}
        ariaLabel={labels.quietUrgentToggleLabel}
        onToggle={onToggle}
      />
    </div>
  </div>
);

interface SettingsNotificationsQuietHoursCardProps {
  quietHours: SettingsNotificationsQuietHoursConfig;
  timeOptions: readonly string[];
  labels: SettingsNotificationsScreenLabels;
  onChangeQuietHours: (next: SettingsNotificationsQuietHoursConfig) => void;
}

const SettingsNotificationsQuietHoursCard = ({
  quietHours,
  timeOptions,
  labels,
  onChangeQuietHours,
}: SettingsNotificationsQuietHoursCardProps) => {
  const startOptions = ensureTimeOptionIncluded(timeOptions, quietHours.startTime);
  const endOptions = ensureTimeOptionIncluded(timeOptions, quietHours.endTime);

  return (
    <section
      data-slot="settings-notifications-quiet-hours"
      className="flex min-w-0 flex-col gap-2.5"
    >
      <QuietHoursSectionHeader quietHours={quietHours} labels={labels} />
      <div className={cn(settingsNotificationsCardClass, "divide-y divide-border/50")}>
        <QuietHoursToggleRow
          enabled={quietHours.enabled}
          labels={labels}
          onToggle={() => onChangeQuietHours({ ...quietHours, enabled: !quietHours.enabled })}
        />
        <QuietTimeSelectRow
          label={labels.quietStartLabel}
          value={quietHours.startTime}
          disabled={!quietHours.enabled}
          options={startOptions}
          onChange={(startTime) => onChangeQuietHours({ ...quietHours, startTime })}
        />
        <QuietTimeSelectRow
          label={labels.quietEndLabel}
          value={quietHours.endTime}
          disabled={!quietHours.enabled}
          options={endOptions}
          onChange={(endTime) => onChangeQuietHours({ ...quietHours, endTime })}
        />
        <QuietUrgentBypassRow
          allowUrgent={Boolean(quietHours.allowUrgent)}
          labels={labels}
          onToggle={() =>
            onChangeQuietHours({ ...quietHours, allowUrgent: !quietHours.allowUrgent })
          }
        />
      </div>
    </section>
  );
};
const useNotificationMatrixState = (
  model: SettingsNotificationsScreenData,
  controlledOverrides?: Readonly<Record<string, SettingsNotificationChannel>>,
  onChangeChannel?: (categoryId: string, channel: SettingsNotificationChannel) => void,
) => {
  const [localOverrides, setLocalOverrides] = useState<
    ReadonlyMap<string, SettingsNotificationChannel>
  >(() => new Map());

  const matrixItems = useMemo<readonly SettingsNotificationsMatrixRowItem[]>(
    () =>
      (model.categories ?? []).map((item) => ({
        ...item,
        resolvedChannel: resolveNotificationChannel(
          item.id,
          item.channel,
          localOverrides,
          controlledOverrides,
        ),
      })),
    [model.categories, localOverrides, controlledOverrides],
  );

  const handleChangeChannel = (categoryId: string, channel: SettingsNotificationChannel) => {
    if (!controlledOverrides) {
      setLocalOverrides((prev) => new Map(prev).set(categoryId, channel));
    }
    onChangeChannel?.(categoryId, channel);
  };

  return { matrixItems, handleChangeChannel };
};

const useSettingsNotificationsState = <TSource,>(
  props: SettingsNotificationsScreenProps<TSource>,
) => {
  const adapted = useAdaptedData<SettingsNotificationsScreenData, TSource>(props);
  const model = useMemo<SettingsNotificationsScreenData>(() => adapted ?? {}, [adapted]);
  const labels = useMemo<SettingsNotificationsScreenLabels>(
    () => ({ ...DEFAULT_SETTINGS_NOTIFICATIONS_LABELS, ...props.labels }),
    [props.labels],
  );
  const sections = useMemo(() => model.settingsSections ?? [], [model.settingsSections]);
  const [activeSection, setActiveSection] = useSettingsNotificationsControlledState(
    props.activeSettingsSection,
    props.defaultActiveSettingsSection ?? model.activeSettingsSection ?? sections[0]?.id ?? "",
    props.onSelectSettingsSection,
  );
  const [digest, setDigest] = useSettingsNotificationsControlledState(
    props.digest,
    props.defaultDigest ?? model.digest ?? DEFAULT_DIGEST_CONFIG,
  );
  const [digestSaved, setDigestSaved] = useState(false);
  const [quietHours, setQuietHours] = useSettingsNotificationsControlledState(
    props.quietHours,
    props.defaultQuietHours ?? model.quietHours ?? DEFAULT_QUIET_HOURS_CONFIG,
    props.onChangeQuietHours,
  );
  const matrix = useNotificationMatrixState(model, props.channelOverrides, props.onChangeChannel);
  const handleUpdateDigest = (next: SettingsNotificationsDigestConfig) => {
    setDigest(next);
    setDigestSaved(false);
  };
  const handleSaveDigest = () => {
    setDigestSaved(true);
    props.onSaveDigest?.(digest);
  };

  return {
    model,
    labels,
    sections,
    activeSection,
    setActiveSection,
    digest,
    digestSaved,
    handleUpdateDigest,
    handleSaveDigest,
    quietHours,
    setQuietHours,
    matrix,
    resolvedStatus: resolveDataStatus(props.status, isSettingsNotificationsDataEmpty(adapted)),
  };
};

const NotificationsMainSections = ({
  state,
  formatValue,
}: {
  state: ReturnType<typeof useSettingsNotificationsState>;
  formatValue?: (value: number) => string;
}) => (
  <>
    <SettingsNotificationsDigestCard
      digest={state.digest}
      timeOptions={state.model.digestTimeOptions ?? DEFAULT_DIGEST_TIME_OPTIONS}
      saved={state.digestSaved}
      labels={state.labels}
      onUpdateDigest={state.handleUpdateDigest}
      onSaveDigest={state.handleSaveDigest}
    />
    <SettingsNotificationsMatrixCard
      items={state.matrix.matrixItems}
      labels={state.labels}
      formatValue={formatValue}
      onChangeChannel={state.matrix.handleChangeChannel}
    />
    <SettingsNotificationsQuietHoursCard
      quietHours={state.quietHours}
      timeOptions={state.model.quietTimeOptions ?? DEFAULT_QUIET_TIME_OPTIONS}
      labels={state.labels}
      onChangeQuietHours={state.setQuietHours}
    />
  </>
);

const SettingsNotificationsContent = ({
  state,
  formatValue,
}: {
  state: ReturnType<typeof useSettingsNotificationsState>;
  formatValue?: (value: number) => string;
}) => (
  <div
    className={cn(
      "grid min-h-0 flex-1 grid-cols-1",
      state.sections.length > 0 && "@[760px]:grid-cols-[220px_minmax(0,1fr)]",
    )}
  >
    <SettingsNotificationsSidebar
      heading={state.model.settingsNavTitle}
      sections={state.sections}
      activeSectionId={state.activeSection}
      labels={state.labels}
      onSelectSection={state.setActiveSection}
    />
    <div
      // oxlint-disable-next-line jsx-a11y/no-noninteractive-tabindex
      tabIndex={0}
      className={settingsNotificationsScrollClass}
    >
      <div className="mx-auto flex w-full max-w-[760px] flex-col gap-7 px-6 py-8">
        <SettingsNotificationsHeader
          title={state.model.title}
          subtitle={state.model.subtitle}
          labels={state.labels}
        />
        <NotificationsMainSections state={state} formatValue={formatValue} />
      </div>
    </div>
  </div>
);

export const SettingsNotificationsScreen = <TSource = SettingsNotificationsScreenData,>(
  props: SettingsNotificationsScreenProps<TSource>,
) => {
  const state = useSettingsNotificationsState(props);
  const inShell = Boolean(props.shell);
  const domProps = stripSettingsNotificationsProps(props);

  const screenNode = (
    <div
      {...(inShell ? {} : domProps)}
      data-slot="settings-notifications-screen"
      className={cn(settingsNotificationsRootVariants({ inShell }), !inShell && props.className)}
      style={inShell ? undefined : props.style}
    >
      <DataState
        status={state.resolvedStatus}
        error={props.error}
        onRetry={props.onRetry}
        loadingState={props.loadingState}
        emptyState={props.emptyState}
        errorState={props.errorState}
        labels={state.labels}
        className="flex min-h-0 flex-1 flex-col"
      >
        <SettingsNotificationsContent state={state} formatValue={props.formatValue} />
      </DataState>
    </div>
  );

  if (!props.shell) return screenNode;
  return (
    <AppShell
      {...domProps}
      frame={props.shell}
      data={props.shellData}
      header={false}
      showWorkspace={false}
      className={props.className}
      style={props.style}
    >
      {screenNode}
    </AppShell>
  );
};
