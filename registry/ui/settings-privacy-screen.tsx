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
import {
  AlertTriangle,
  Check,
  Download,
  ExternalLink,
  Globe,
  Link2,
  LogOut,
  MapPin,
  Monitor,
  Smartphone,
  Trash2,
  X,
} from "lucide-react";
import { type ComponentProps, useCallback, useId, useMemo, useState } from "react";

export const settingsPrivacyRootVariants = cva(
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

export const settingsPrivacyNavItemVariants = cva(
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

export const settingsPrivacySwitchTrackVariants = cva(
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

export const settingsPrivacySwitchThumbVariants = cva(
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

export const settingsPrivacyBadgeVariants = cva(
  "inline-flex shrink-0 items-center rounded-[5px] px-1.5 py-0.5 text-[11px] font-medium leading-none",
  {
    variants: {
      tone: {
        success: "bg-success/12 text-success",
        warning: "bg-warning/14 text-warning",
        destructive: "bg-destructive/12 text-destructive",
        muted: "bg-secondary text-muted-foreground",
      },
    },
    defaultVariants: { tone: "muted" },
  },
);

export const settingsPrivacyScrollClass =
  "flex min-h-0 flex-1 flex-col overflow-y-auto bg-card outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:-outline-offset-2 focus-visible:outline-ring";

export const settingsPrivacyCardClass =
  "box-border flex min-w-0 flex-col overflow-hidden rounded-xl bg-card shadow-[0_0_0_0.5px_var(--ui-border)]";

export const settingsPrivacyDangerCardClass =
  "box-border flex min-w-0 flex-col overflow-hidden rounded-xl bg-card shadow-[0_0_0_0.5px_var(--ui-destructive)]";

export const settingsPrivacySecondaryBtnClass =
  "box-border inline-flex h-7 shrink-0 cursor-pointer appearance-none items-center justify-center gap-1.5 rounded-lg border-0 bg-card px-2.5 text-xs font-medium text-foreground shadow-[0_0_0_0.5px_var(--ui-border)] transition-colors duration-(--ui-duration-fast) outline-none hover:bg-secondary/60 focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring disabled:cursor-not-allowed disabled:opacity-50 motion-reduce:transition-none";

export const settingsPrivacyDangerGhostBtnClass =
  "box-border inline-flex h-7 shrink-0 cursor-pointer appearance-none items-center justify-center gap-1.5 rounded-lg border-0 bg-card px-2.5 text-xs font-medium text-destructive shadow-[0_0_0_0.5px_var(--ui-destructive)] transition-colors duration-(--ui-duration-fast) outline-none hover:bg-destructive/10 focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring disabled:cursor-not-allowed disabled:opacity-50 motion-reduce:transition-none";

export const settingsPrivacyDangerSolidBtnClass =
  "box-border inline-flex h-8 shrink-0 cursor-pointer appearance-none items-center justify-center gap-1.5 rounded-lg border-0 bg-destructive px-3 text-xs font-medium text-destructive-foreground transition-colors duration-(--ui-duration-fast) outline-none hover:bg-destructive/90 focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring disabled:cursor-not-allowed disabled:opacity-50 motion-reduce:transition-none";
export type SettingsPrivacyDeviceKind = "desktop" | "mobile" | "web";

export interface SettingsPrivacyNavSection {
  id: string;
  label: string;
  group?: string;
  badge?: string;
  description?: string;
}

export interface SettingsPrivacyPreferenceItem {
  id: string;
  title: string;
  description?: string;
  enabled: boolean;
  impactNote?: string;
  policyHref?: string;
}

export interface SettingsPrivacySessionItem {
  id: string;
  device: string;
  platform?: string;
  deviceKind?: SettingsPrivacyDeviceKind;
  location: string;
  ipAddress?: string;
  lastActiveAt: string;
  current?: boolean;
}

export interface SettingsPrivacySharedChatItem {
  id: string;
  title: string;
  shareUrl: string;
  sharedAt: string;
  viewCount?: number;
  expiresAt?: string;
}

export interface SettingsPrivacyDangerZone {
  exportDescription?: string;
  lastExportAt?: string;
  deleteDescription?: string;
  confirmPhrase?: string;
  totalChatsCount?: number;
}

export interface SettingsPrivacyScreenData {
  title?: string;
  subtitle?: string;
  settingsNavTitle?: string;
  settingsSections?: readonly SettingsPrivacyNavSection[];
  activeSettingsSection?: string;
  preferences?: readonly SettingsPrivacyPreferenceItem[];
  sessions?: readonly SettingsPrivacySessionItem[];
  sharedChats?: readonly SettingsPrivacySharedChatItem[];
  dangerZone?: SettingsPrivacyDangerZone;
}

export interface SettingsPrivacyScreenLabels extends DataStateLabels {
  defaultTitle: string;
  settingsNavLabel: string;
  settingsNavHeading: string;
  preferencesSectionTitle: string;
  preferencesSectionDescription: string;
  policyLinkLabel: string;
  enabledBadge: string;
  disabledBadge: string;
  sessionsSectionTitle: string;
  sessionsSectionDescription: string;
  sessionsCount: (count: string) => string;
  currentSessionBadge: string;
  lastActivePrefix: (time: string) => string;
  revokeSessionAction: string;
  revokeSessionAriaLabel: (device: string) => string;
  sessionsEmpty: string;
  sharesSectionTitle: string;
  sharesSectionDescription: string;
  sharesCount: (count: string) => string;
  openShareLinkLabel: (title: string) => string;
  invalidShareLinkBadge: string;
  shareViewsCount: (count: string) => string;
  shareExpiresPrefix: (time: string) => string;
  revokeShareAction: string;
  revokeShareAriaLabel: (title: string) => string;
  sharesEmpty: string;
  dangerSectionTitle: string;
  dangerSectionDescription: string;
  exportTitle: string;
  exportDescription: string;
  exportAction: string;
  exportedHint: string;
  deleteAllTitle: string;
  deleteAllDescription: string;
  deleteAllCountSuffix: (count: string) => string;
  deleteAllTriggerAction: string;
  deleteDialogTitle: string;
  deleteDialogDescription: (phrase: string) => string;
  deleteConfirmInputLabel: string;
  deleteConfirmPlaceholder: (phrase: string) => string;
  deleteConfirmAction: string;
  cancelAction: string;
  deletedAllHint: string;
  defaultConfirmPhrase: string;
}

export interface SettingsPrivacyScreenBaseProps
  extends Omit<ComponentProps<"div">, "children">, DataStatusProps {
  shell?: AppShellFrameVariant | false;
  shellData?: AppShellData;
  activeSettingsSection?: string;
  defaultActiveSettingsSection?: string;
  onSelectSettingsSection?: (sectionId: string) => void;
  onTogglePreference?: (preferenceId: string, enabled: boolean) => void;
  onRevokeSession?: (sessionId: string) => void;
  onRevokeShare?: (shareId: string) => void;
  onExportChats?: () => void;
  onDeleteAllChats?: () => void;
  formatValue?: (value: number) => string;
  labels?: Partial<SettingsPrivacyScreenLabels>;
}

export type SettingsPrivacyScreenProps<TSource = SettingsPrivacyScreenData> =
  SettingsPrivacyScreenBaseProps & DataSourceProps<SettingsPrivacyScreenData, TSource>;
const DEFAULT_SETTINGS_PRIVACY_LABELS: SettingsPrivacyScreenLabels = {
  ...DEFAULT_DATA_STATE_LABELS,
  defaultTitle: "隐私与数据控制",
  settingsNavLabel: "系统设置分组导航",
  settingsNavHeading: "设置",
  preferencesSectionTitle: "使用统计与模型训练授权",
  preferencesSectionDescription: "自主决定匿名诊断统计与历史对话是否参与产品改进和模型训练。",
  policyLinkLabel: "查看数据说明",
  enabledBadge: "已授权",
  disabledBadge: "已关闭",
  sessionsSectionTitle: "活跃登录会话",
  sessionsSectionDescription: "核查当前账户的已登录设备、地理位置与最近活跃时间，可随时单条注销。",
  sessionsCount: (count) => `${count} 台活跃设备`,
  currentSessionBadge: "当前会话",
  lastActivePrefix: (time) => `最近活跃：${time}`,
  revokeSessionAction: "注销会话",
  revokeSessionAriaLabel: (device) => `注销设备会话：${device}`,
  sessionsEmpty: "当前没有其他活跃登录会话。",
  sharesSectionTitle: "已公开分享的对话",
  sharesSectionDescription: "管理通过公开链接对外分发的对话记录，撤销后原有链接将立即失效。",
  sharesCount: (count) => `共 ${count} 条公开分享`,
  openShareLinkLabel: (title) => `在新标签页打开分享链接：${title}`,
  invalidShareLinkBadge: "已拦截不安全链接",
  shareViewsCount: (count) => `${count} 次访问`,
  shareExpiresPrefix: (time) => `有效期：${time}`,
  revokeShareAction: "撤销分享",
  revokeShareAriaLabel: (title) => `撤销公开分享：${title}`,
  sharesEmpty: "当前没有已公开分享的对话链接。",
  dangerSectionTitle: "危险操作区",
  dangerSectionDescription: "导出历史记录归档，或彻底清除当前账户下的全部历史对话数据。",
  exportTitle: "导出全部对话",
  exportDescription: "打包下载所有历史对话与元数据（JSON / Markdown 归档）。",
  exportAction: "导出全部对话",
  exportedHint: "已创建导出任务",
  deleteAllTitle: "删除全部对话",
  deleteAllDescription: "永久删除所有历史对话与关联分享链接，操作不可撤销。",
  deleteAllCountSuffix: (count) => `将影响 ${count} 段历史对话`,
  deleteAllTriggerAction: "删除全部对话",
  deleteDialogTitle: "确认删除全部对话",
  deleteDialogDescription: (phrase) =>
    `此操作将永久清除所有对话记录且无法恢复。请输入「${phrase}」以确认执行。`,
  deleteConfirmInputLabel: "二次确认口令",
  deleteConfirmPlaceholder: (phrase) => `请输入 ${phrase}`,
  deleteConfirmAction: "确认永久删除",
  cancelAction: "取消",
  deletedAllHint: "已提交全部对话删除请求",
  defaultConfirmPhrase: "DELETE",
};

const isSettingsPrivacyDataEmpty = (data?: SettingsPrivacyScreenData): boolean => {
  if (!data) return true;
  const counts = [
    data.preferences?.length ?? 0,
    data.sessions?.length ?? 0,
    data.sharedChats?.length ?? 0,
  ];
  return counts.every((count) => count === 0) && !data.dangerZone;
};

const isSafeSettingsPrivacyHref = (href?: string): boolean => {
  if (!href) return false;
  try {
    const parsed = new URL(href.trim());
    return parsed.protocol === "http:" || parsed.protocol === "https:";
  } catch {
    return false;
  }
};

const formatSettingsPrivacyNumber = (value: number, formatter?: (num: number) => string): string =>
  formatter ? formatter(value) : new Intl.NumberFormat().format(value);

interface SettingsPrivacyNavGroup {
  group: string;
  items: readonly SettingsPrivacyNavSection[];
}

const groupSettingsPrivacySections = (
  sections: readonly SettingsPrivacyNavSection[],
): readonly SettingsPrivacyNavGroup[] => {
  const order: string[] = [];
  const buckets = new Map<string, SettingsPrivacyNavSection[]>();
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

const useSettingsPrivacyControlledState = <T,>(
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

const stripSettingsPrivacyProps = (
  props: SettingsPrivacyScreenBaseProps & { data?: unknown; adapter?: unknown },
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
    onTogglePreference: _otp,
    onRevokeSession: _ors,
    onRevokeShare: _orsh,
    onExportChats: _oec,
    onDeleteAllChats: _odac,
    formatValue: _fv,
    labels: _lb,
    className: _cn,
    style: _sy,
    ...domProps
  } = props;
  return domProps;
};
interface SettingsPrivacySidebarProps {
  heading?: string;
  sections: readonly SettingsPrivacyNavSection[];
  activeSectionId: string;
  labels: SettingsPrivacyScreenLabels;
  onSelectSection: (sectionId: string) => void;
}

const SettingsPrivacyNavGroupBlock = ({
  group,
  activeSectionId,
  onSelectSection,
}: {
  group: SettingsPrivacyNavGroup;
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
            className={settingsPrivacyNavItemVariants({ active: isActive })}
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

const SettingsPrivacySidebar = ({
  heading,
  sections,
  activeSectionId,
  labels,
  onSelectSection,
}: SettingsPrivacySidebarProps) => {
  const navId = useId();
  if (sections.length === 0) return null;
  const groups = groupSettingsPrivacySections(sections);

  return (
    <div
      data-slot="settings-privacy-sidebar"
      className="box-border flex shrink-0 flex-col gap-3 border-b border-border/50 bg-secondary/25 p-3 @[760px]:border-r @[760px]:border-b-0 @[760px]:p-4"
    >
      <p className="m-0 px-2.5 text-xs font-semibold text-foreground">
        {heading ?? labels.settingsNavHeading}
      </p>
      <nav aria-label={`${labels.settingsNavLabel} (${navId})`} className="flex flex-col gap-3">
        {groups.map((group) => (
          <SettingsPrivacyNavGroupBlock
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

interface SettingsPrivacyHeaderProps {
  title?: string;
  subtitle?: string;
  labels: SettingsPrivacyScreenLabels;
}

const SettingsPrivacyHeader = ({ title, subtitle, labels }: SettingsPrivacyHeaderProps) => (
  <header
    data-slot="settings-privacy-header"
    className="flex flex-col gap-1 border-b border-border/50 pb-5"
  >
    <h2 className="m-0 text-base font-semibold tracking-tight text-foreground">
      {title ?? labels.defaultTitle}
    </h2>
    {subtitle && <p className="m-0 text-xs text-muted-foreground">{subtitle}</p>}
  </header>
);
const renderPrivacyDeviceIcon = (kind?: SettingsPrivacyDeviceKind) => {
  if (kind === "mobile") return <Smartphone className="size-4" aria-hidden="true" />;
  if (kind === "web") return <Globe className="size-4" aria-hidden="true" />;
  return <Monitor className="size-4" aria-hidden="true" />;
};

const PrivacyPreferenceMeta = ({
  impactNote,
  policyHref,
  policyLinkLabel,
}: {
  impactNote?: string;
  policyHref?: string;
  policyLinkLabel: string;
}) => {
  const safeHref = isSafeSettingsPrivacyHref(policyHref) ? policyHref : undefined;
  if (!impactNote && !safeHref) return null;

  return (
    <div className="mt-1 flex flex-wrap items-center gap-2 text-[11px] text-muted-foreground">
      {impactNote && (
        <span className="rounded-[10px] bg-secondary/45 px-2.5 py-1 text-muted-foreground">
          {impactNote}
        </span>
      )}
      {safeHref && (
        <a
          href={safeHref}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1 text-info underline-offset-2 hover:underline focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring"
        >
          <span>{policyLinkLabel}</span>
          <ExternalLink className="size-3" aria-hidden="true" />
        </a>
      )}
    </div>
  );
};

const PrivacyPreferenceRow = ({
  item,
  labels,
  onToggle,
}: {
  item: SettingsPrivacyPreferenceItem;
  labels: SettingsPrivacyScreenLabels;
  onToggle: () => void;
}) => (
  <li
    data-slot="settings-privacy-preference-row"
    data-preference-id={item.id}
    className="flex items-start justify-between gap-4 px-4 py-3.5"
  >
    <div className="flex min-w-0 flex-1 flex-col gap-0.5">
      <div className="flex flex-wrap items-center gap-2">
        <span className="text-[13px] font-medium text-foreground">{item.title}</span>
        <span
          className={settingsPrivacyBadgeVariants({ tone: item.enabled ? "success" : "muted" })}
        >
          {item.enabled ? labels.enabledBadge : labels.disabledBadge}
        </span>
      </div>
      {item.description && (
        <p className="m-0 text-xs leading-relaxed text-muted-foreground">{item.description}</p>
      )}
      <PrivacyPreferenceMeta
        impactNote={item.impactNote}
        policyHref={item.policyHref}
        policyLinkLabel={labels.policyLinkLabel}
      />
    </div>
    <button
      type="button"
      role="switch"
      aria-checked={item.enabled}
      aria-label={item.title}
      onClick={onToggle}
      className={settingsPrivacySwitchTrackVariants({ checked: item.enabled })}
    >
      <span className={settingsPrivacySwitchThumbVariants({ checked: item.enabled })} />
    </button>
  </li>
);

interface SettingsPrivacyPreferencesSectionProps {
  preferences: readonly SettingsPrivacyPreferenceItem[];
  labels: SettingsPrivacyScreenLabels;
  onTogglePreference: (preferenceId: string, enabled: boolean) => void;
}

const SettingsPrivacyPreferencesSection = ({
  preferences,
  labels,
  onTogglePreference,
}: SettingsPrivacyPreferencesSectionProps) => {
  if (preferences.length === 0) return null;

  return (
    <section
      data-slot="settings-privacy-preferences-section"
      className="flex min-w-0 flex-col gap-2.5"
    >
      <div className="flex flex-col gap-0.5">
        <h2 className="m-0 text-sm font-semibold text-foreground">
          {labels.preferencesSectionTitle}
        </h2>
        <p className="m-0 text-xs text-muted-foreground">{labels.preferencesSectionDescription}</p>
      </div>
      <div className={settingsPrivacyCardClass}>
        <ul className="m-0 flex list-none flex-col divide-y divide-border/50 p-0">
          {preferences.map((item) => (
            <PrivacyPreferenceRow
              key={item.id}
              item={item}
              labels={labels}
              onToggle={() => onTogglePreference(item.id, !item.enabled)}
            />
          ))}
        </ul>
      </div>
    </section>
  );
};

const PrivacySessionMeta = ({
  session,
  labels,
}: {
  session: SettingsPrivacySessionItem;
  labels: SettingsPrivacyScreenLabels;
}) => (
  <div className="flex flex-wrap items-center gap-x-2.5 gap-y-0.5 text-[11px] text-muted-foreground">
    {session.platform && <span>{session.platform}</span>}
    <span className="inline-flex items-center gap-1">
      <MapPin className="size-3 shrink-0" aria-hidden="true" />
      {session.location}
    </span>
    {session.ipAddress && <span className="font-mono">{session.ipAddress}</span>}
    <span>{labels.lastActivePrefix(session.lastActiveAt)}</span>
  </div>
);

const PrivacySessionRow = ({
  session,
  labels,
  onRevoke,
}: {
  session: SettingsPrivacySessionItem;
  labels: SettingsPrivacyScreenLabels;
  onRevoke: () => void;
}) => (
  <li
    data-slot="settings-privacy-session-row"
    data-session-id={session.id}
    className="flex flex-wrap items-center justify-between gap-4 px-4 py-3.5"
  >
    <div className="flex min-w-0 items-start gap-3">
      <span className="inline-flex size-8 shrink-0 items-center justify-center rounded-lg bg-secondary/70 text-foreground">
        {renderPrivacyDeviceIcon(session.deviceKind)}
      </span>
      <div className="flex min-w-0 flex-col gap-0.5">
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="text-[13px] font-medium text-foreground">{session.device}</span>
          {session.current && (
            <span className={settingsPrivacyBadgeVariants({ tone: "success" })}>
              {labels.currentSessionBadge}
            </span>
          )}
        </div>
        <PrivacySessionMeta session={session} labels={labels} />
      </div>
    </div>
    {!session.current && (
      <button
        type="button"
        aria-label={labels.revokeSessionAriaLabel(session.device)}
        onClick={onRevoke}
        className={settingsPrivacyDangerGhostBtnClass}
      >
        <LogOut className="size-3.5" aria-hidden="true" />
        {labels.revokeSessionAction}
      </button>
    )}
  </li>
);

interface SettingsPrivacySessionsSectionProps {
  sessions: readonly SettingsPrivacySessionItem[];
  labels: SettingsPrivacyScreenLabels;
  formatValue?: (value: number) => string;
  onRevokeSession: (sessionId: string) => void;
}

const SettingsPrivacySessionsSection = ({
  sessions,
  labels,
  formatValue,
  onRevokeSession,
}: SettingsPrivacySessionsSectionProps) => (
  <section data-slot="settings-privacy-sessions-section" className="flex min-w-0 flex-col gap-2.5">
    <div className="flex flex-wrap items-start justify-between gap-2">
      <div className="flex flex-col gap-0.5">
        <h2 className="m-0 text-sm font-semibold text-foreground">{labels.sessionsSectionTitle}</h2>
        <p className="m-0 text-xs text-muted-foreground">{labels.sessionsSectionDescription}</p>
      </div>
      <span className="inline-flex shrink-0 items-center rounded-[5px] bg-secondary px-2 py-0.5 font-mono text-[11px] font-medium leading-none text-muted-foreground">
        {labels.sessionsCount(formatSettingsPrivacyNumber(sessions.length, formatValue))}
      </span>
    </div>
    <div className={settingsPrivacyCardClass}>
      {sessions.length === 0 ? (
        <div className="p-3">
          <p className="m-0 rounded-[10px] bg-secondary/45 px-4 py-4 text-center text-xs text-muted-foreground">
            {labels.sessionsEmpty}
          </p>
        </div>
      ) : (
        <ul className="m-0 flex list-none flex-col divide-y divide-border/50 p-0">
          {sessions.map((session) => (
            <PrivacySessionRow
              key={session.id}
              session={session}
              labels={labels}
              onRevoke={() => onRevokeSession(session.id)}
            />
          ))}
        </ul>
      )}
    </div>
  </section>
);
const PrivacySharedChatMeta = ({
  item,
  safeHref,
  labels,
  formatValue,
}: {
  item: SettingsPrivacySharedChatItem;
  safeHref?: string;
  labels: SettingsPrivacyScreenLabels;
  formatValue?: (value: number) => string;
}) => (
  <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] text-muted-foreground">
    {safeHref && (
      <a
        href={safeHref}
        target="_blank"
        rel="noopener noreferrer"
        aria-label={labels.openShareLinkLabel(item.title)}
        className="inline-flex max-w-full items-center gap-1 truncate font-mono text-info underline-offset-2 hover:underline focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring"
      >
        <span className="truncate">{safeHref}</span>
        <ExternalLink className="size-3 shrink-0" aria-hidden="true" />
      </a>
    )}
    <span>{item.sharedAt}</span>
    {item.viewCount !== undefined && (
      <span className="font-mono">
        {labels.shareViewsCount(formatSettingsPrivacyNumber(item.viewCount, formatValue))}
      </span>
    )}
    {item.expiresAt && <span>{labels.shareExpiresPrefix(item.expiresAt)}</span>}
  </div>
);

const PrivacySharedChatRow = ({
  item,
  labels,
  formatValue,
  onRevoke,
}: {
  item: SettingsPrivacySharedChatItem;
  labels: SettingsPrivacyScreenLabels;
  formatValue?: (value: number) => string;
  onRevoke: () => void;
}) => {
  const safeHref = isSafeSettingsPrivacyHref(item.shareUrl) ? item.shareUrl : undefined;

  return (
    <li
      data-slot="settings-privacy-share-row"
      data-share-id={item.id}
      className="flex flex-wrap items-center justify-between gap-4 px-4 py-3.5"
    >
      <div className="flex min-w-0 flex-1 flex-col gap-1">
        <div className="flex flex-wrap items-center gap-2">
          <Link2 className="size-3.5 shrink-0 text-muted-foreground" aria-hidden="true" />
          <span className="truncate text-[13px] font-medium text-foreground">{item.title}</span>
          {!safeHref && (
            <span className={settingsPrivacyBadgeVariants({ tone: "warning" })}>
              {labels.invalidShareLinkBadge}
            </span>
          )}
        </div>
        <PrivacySharedChatMeta
          item={item}
          safeHref={safeHref}
          labels={labels}
          formatValue={formatValue}
        />
      </div>
      <button
        type="button"
        aria-label={labels.revokeShareAriaLabel(item.title)}
        onClick={onRevoke}
        className={settingsPrivacyDangerGhostBtnClass}
      >
        {labels.revokeShareAction}
      </button>
    </li>
  );
};

interface SettingsPrivacySharesSectionProps {
  sharedChats: readonly SettingsPrivacySharedChatItem[];
  labels: SettingsPrivacyScreenLabels;
  formatValue?: (value: number) => string;
  onRevokeShare: (shareId: string) => void;
}

const SettingsPrivacySharesSection = ({
  sharedChats,
  labels,
  formatValue,
  onRevokeShare,
}: SettingsPrivacySharesSectionProps) => (
  <section data-slot="settings-privacy-shares-section" className="flex min-w-0 flex-col gap-2.5">
    <div className="flex flex-wrap items-start justify-between gap-2">
      <div className="flex flex-col gap-0.5">
        <h2 className="m-0 text-sm font-semibold text-foreground">{labels.sharesSectionTitle}</h2>
        <p className="m-0 text-xs text-muted-foreground">{labels.sharesSectionDescription}</p>
      </div>
      <span className="inline-flex shrink-0 items-center rounded-[5px] bg-secondary px-2 py-0.5 font-mono text-[11px] font-medium leading-none text-muted-foreground">
        {labels.sharesCount(formatSettingsPrivacyNumber(sharedChats.length, formatValue))}
      </span>
    </div>
    <div className={settingsPrivacyCardClass}>
      {sharedChats.length === 0 ? (
        <div className="p-3">
          <p className="m-0 rounded-[10px] bg-secondary/45 px-4 py-4 text-center text-xs text-muted-foreground">
            {labels.sharesEmpty}
          </p>
        </div>
      ) : (
        <ul className="m-0 flex list-none flex-col divide-y divide-border/50 p-0">
          {sharedChats.map((item) => (
            <PrivacySharedChatRow
              key={item.id}
              item={item}
              labels={labels}
              formatValue={formatValue}
              onRevoke={() => onRevokeShare(item.id)}
            />
          ))}
        </ul>
      )}
    </div>
  </section>
);
const PrivacyExportChatsRow = ({
  dangerZone,
  exported,
  labels,
  onExportChats,
}: {
  dangerZone?: SettingsPrivacyDangerZone;
  exported: boolean;
  labels: SettingsPrivacyScreenLabels;
  onExportChats: () => void;
}) => (
  <div className="flex flex-wrap items-center justify-between gap-4 px-4 py-3.5">
    <div className="flex min-w-0 flex-1 flex-col gap-0.5">
      <span className="text-[13px] font-medium text-foreground">{labels.exportTitle}</span>
      <p className="m-0 text-xs text-muted-foreground">
        {dangerZone?.exportDescription ?? labels.exportDescription}
      </p>
      {exported ? (
        <span className="mt-1 inline-flex w-fit items-center gap-1 rounded-[5px] bg-success/12 px-1.5 py-0.5 text-[11px] font-medium leading-none text-success">
          <Check className="size-3" aria-hidden="true" />
          {labels.exportedHint}
        </span>
      ) : (
        dangerZone?.lastExportAt && (
          <span className="mt-0.5 text-[11px] text-muted-foreground">
            {dangerZone.lastExportAt}
          </span>
        )
      )}
    </div>
    <button
      type="button"
      data-slot="settings-privacy-export-chats"
      onClick={onExportChats}
      className={settingsPrivacySecondaryBtnClass}
    >
      <Download className="size-3.5" aria-hidden="true" />
      {labels.exportAction}
    </button>
  </div>
);

const PrivacyDeleteAllRow = ({
  dangerZone,
  deletedAll,
  labels,
  formatValue,
  onOpenDeleteDialog,
}: {
  dangerZone?: SettingsPrivacyDangerZone;
  deletedAll: boolean;
  labels: SettingsPrivacyScreenLabels;
  formatValue?: (value: number) => string;
  onOpenDeleteDialog: () => void;
}) => (
  <div className="flex flex-wrap items-center justify-between gap-4 px-4 py-3.5">
    <div className="flex min-w-0 flex-1 flex-col gap-0.5">
      <div className="flex flex-wrap items-center gap-2">
        <span className="text-[13px] font-medium text-foreground">{labels.deleteAllTitle}</span>
        {dangerZone?.totalChatsCount !== undefined && (
          <span className="rounded-[5px] bg-destructive/12 px-1.5 py-0.5 font-mono text-[11px] font-medium leading-none text-destructive">
            {labels.deleteAllCountSuffix(
              formatSettingsPrivacyNumber(dangerZone.totalChatsCount, formatValue),
            )}
          </span>
        )}
      </div>
      <p className="m-0 text-xs text-muted-foreground">
        {dangerZone?.deleteDescription ?? labels.deleteAllDescription}
      </p>
      {deletedAll && (
        <span className="mt-1 inline-flex w-fit items-center rounded-[5px] bg-destructive/12 px-1.5 py-0.5 text-[11px] font-medium leading-none text-destructive">
          {labels.deletedAllHint}
        </span>
      )}
    </div>
    <button
      type="button"
      data-slot="settings-privacy-delete-trigger"
      onClick={onOpenDeleteDialog}
      className={settingsPrivacyDangerGhostBtnClass}
    >
      <Trash2 className="size-3.5" aria-hidden="true" />
      {labels.deleteAllTriggerAction}
    </button>
  </div>
);

interface SettingsPrivacyDangerSectionProps {
  dangerZone?: SettingsPrivacyDangerZone;
  exported: boolean;
  deletedAll: boolean;
  labels: SettingsPrivacyScreenLabels;
  formatValue?: (value: number) => string;
  onExportChats: () => void;
  onOpenDeleteDialog: () => void;
}

const SettingsPrivacyDangerSection = ({
  dangerZone,
  exported,
  deletedAll,
  labels,
  formatValue,
  onExportChats,
  onOpenDeleteDialog,
}: SettingsPrivacyDangerSectionProps) => (
  <section data-slot="settings-privacy-danger-section" className="flex min-w-0 flex-col gap-2.5">
    <div className="flex flex-col gap-0.5">
      <h2 className="m-0 text-sm font-semibold text-destructive">{labels.dangerSectionTitle}</h2>
      <p className="m-0 text-xs text-muted-foreground">{labels.dangerSectionDescription}</p>
    </div>
    <div className={cn(settingsPrivacyDangerCardClass, "divide-y divide-border/50")}>
      <PrivacyExportChatsRow
        dangerZone={dangerZone}
        exported={exported}
        labels={labels}
        onExportChats={onExportChats}
      />
      <PrivacyDeleteAllRow
        dangerZone={dangerZone}
        deletedAll={deletedAll}
        labels={labels}
        formatValue={formatValue}
        onOpenDeleteDialog={onOpenDeleteDialog}
      />
    </div>
  </section>
);

const PrivacyDeleteDialogHeader = ({
  titleId,
  labels,
  onClose,
}: {
  titleId: string;
  labels: SettingsPrivacyScreenLabels;
  onClose: () => void;
}) => (
  <div className="flex items-start justify-between gap-2">
    <div className="flex items-center gap-2">
      <span className="inline-flex size-8 shrink-0 items-center justify-center rounded-lg bg-destructive/12 text-destructive">
        <AlertTriangle className="size-4" aria-hidden="true" />
      </span>
      <h2 id={titleId} className="m-0 text-sm font-semibold text-foreground">
        {labels.deleteDialogTitle}
      </h2>
    </div>
    <button
      type="button"
      aria-label={labels.cancelAction}
      onClick={onClose}
      className="box-border inline-flex size-7 cursor-pointer appearance-none items-center justify-center rounded-md border-0 bg-transparent text-muted-foreground transition-colors duration-(--ui-duration-fast) outline-none hover:bg-secondary/60 hover:text-foreground focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-ring motion-reduce:transition-none"
    >
      <X className="size-4" aria-hidden="true" />
    </button>
  </div>
);

const PrivacyDeleteDialogFooter = ({
  matched,
  labels,
  onClose,
  onConfirm,
}: {
  matched: boolean;
  labels: SettingsPrivacyScreenLabels;
  onClose: () => void;
  onConfirm: () => void;
}) => (
  <div className="flex items-center justify-end gap-2">
    <button type="button" onClick={onClose} className={settingsPrivacySecondaryBtnClass}>
      {labels.cancelAction}
    </button>
    <button
      type="button"
      disabled={!matched}
      data-slot="settings-privacy-delete-confirm"
      onClick={onConfirm}
      className={settingsPrivacyDangerSolidBtnClass}
    >
      <Trash2 className="size-3.5" aria-hidden="true" />
      {labels.deleteConfirmAction}
    </button>
  </div>
);

interface SettingsPrivacyDeleteDialogProps {
  open: boolean;
  confirmPhrase: string;
  confirmInput: string;
  labels: SettingsPrivacyScreenLabels;
  onChangeInput: (value: string) => void;
  onClose: () => void;
  onConfirm: () => void;
}

const SettingsPrivacyDeleteDialog = ({
  open,
  confirmPhrase,
  confirmInput,
  labels,
  onChangeInput,
  onClose,
  onConfirm,
}: SettingsPrivacyDeleteDialogProps) => {
  const titleId = useId();
  const inputId = useId();
  if (!open) return null;

  return (
    <div className="absolute inset-0 z-(--ui-z-modal) flex items-center justify-center bg-foreground/25 p-4">
      <dialog
        open
        aria-labelledby={titleId}
        data-slot="settings-privacy-delete-dialog"
        className="static m-0 box-border flex w-full max-w-md flex-col gap-4 rounded-2xl border-0 bg-card p-5 text-foreground shadow-[0_0_0_0.5px_var(--ui-border)]"
      >
        <PrivacyDeleteDialogHeader titleId={titleId} labels={labels} onClose={onClose} />
        <p className="m-0 rounded-[10px] bg-secondary/45 px-3 py-2.5 text-xs leading-relaxed text-muted-foreground">
          {labels.deleteDialogDescription(confirmPhrase)}
        </p>
        <div className="flex flex-col gap-1.5">
          <label htmlFor={inputId} className="text-xs font-medium text-foreground">
            {labels.deleteConfirmInputLabel}
          </label>
          <input
            id={inputId}
            type="text"
            value={confirmInput}
            placeholder={labels.deleteConfirmPlaceholder(confirmPhrase)}
            onChange={(event) => onChangeInput(event.target.value)}
            className="box-border h-8 w-full rounded-md border-0 bg-card px-2.5 font-mono text-xs text-foreground shadow-[0_0_0_0.5px_var(--ui-border)] outline-none placeholder:text-muted-foreground focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-1 focus-visible:outline-ring"
          />
        </div>
        <PrivacyDeleteDialogFooter
          matched={confirmInput.trim() === confirmPhrase}
          labels={labels}
          onClose={onClose}
          onConfirm={onConfirm}
        />
      </dialog>
    </div>
  );
};
const usePrivacyCollectionsState = (
  model: SettingsPrivacyScreenData,
  onTogglePreference?: (preferenceId: string, enabled: boolean) => void,
  onRevokeSession?: (sessionId: string) => void,
  onRevokeShare?: (shareId: string) => void,
) => {
  const [prefOverrides, setPrefOverrides] = useState<ReadonlyMap<string, boolean>>(() => new Map());
  const [revokedSessions, setRevokedSessions] = useState<readonly string[]>([]);
  const [revokedShares, setRevokedShares] = useState<readonly string[]>([]);

  const preferences = useMemo(
    () =>
      (model.preferences ?? []).map((item) => ({
        ...item,
        enabled: prefOverrides.has(item.id) ? Boolean(prefOverrides.get(item.id)) : item.enabled,
      })),
    [model.preferences, prefOverrides],
  );
  const sessions = useMemo(() => {
    const blocked = new Set(revokedSessions);
    return (model.sessions ?? []).filter((item) => !blocked.has(item.id));
  }, [model.sessions, revokedSessions]);
  const sharedChats = useMemo(() => {
    const blocked = new Set(revokedShares);
    return (model.sharedChats ?? []).filter((item) => !blocked.has(item.id));
  }, [model.sharedChats, revokedShares]);

  const handleTogglePreference = (preferenceId: string, enabled: boolean) => {
    setPrefOverrides((prev) => new Map(prev).set(preferenceId, enabled));
    onTogglePreference?.(preferenceId, enabled);
  };
  const handleRevokeSession = (sessionId: string) => {
    setRevokedSessions((prev) => (prev.includes(sessionId) ? prev : [...prev, sessionId]));
    onRevokeSession?.(sessionId);
  };
  const handleRevokeShare = (shareId: string) => {
    setRevokedShares((prev) => (prev.includes(shareId) ? prev : [...prev, shareId]));
    onRevokeShare?.(shareId);
  };

  return {
    preferences,
    sessions,
    sharedChats,
    handleTogglePreference,
    handleRevokeSession,
    handleRevokeShare,
  };
};

const usePrivacyDangerState = (onExportChats?: () => void, onDeleteAllChats?: () => void) => {
  const [exported, setExported] = useState(false);
  const [deletedAll, setDeletedAll] = useState(false);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [confirmInput, setConfirmInput] = useState("");

  const handleExport = () => {
    setExported(true);
    onExportChats?.();
  };
  const openDialog = () => {
    setConfirmInput("");
    setDialogOpen(true);
  };
  const closeDialog = () => {
    setDialogOpen(false);
    setConfirmInput("");
  };
  const confirmDelete = () => {
    setDeletedAll(true);
    setDialogOpen(false);
    setConfirmInput("");
    onDeleteAllChats?.();
  };

  return {
    exported,
    deletedAll,
    dialogOpen,
    confirmInput,
    setConfirmInput,
    handleExport,
    openDialog,
    closeDialog,
    confirmDelete,
  };
};

const useSettingsPrivacyState = <TSource,>(props: SettingsPrivacyScreenProps<TSource>) => {
  const adapted = useAdaptedData<SettingsPrivacyScreenData, TSource>(props);
  const model = useMemo<SettingsPrivacyScreenData>(() => adapted ?? {}, [adapted]);
  const labels = useMemo<SettingsPrivacyScreenLabels>(
    () => ({ ...DEFAULT_SETTINGS_PRIVACY_LABELS, ...props.labels }),
    [props.labels],
  );
  const sections = useMemo(() => model.settingsSections ?? [], [model.settingsSections]);
  const [activeSection, setActiveSection] = useSettingsPrivacyControlledState(
    props.activeSettingsSection,
    props.defaultActiveSettingsSection ?? model.activeSettingsSection ?? sections[0]?.id ?? "",
    props.onSelectSettingsSection,
  );
  const collections = usePrivacyCollectionsState(
    model,
    props.onTogglePreference,
    props.onRevokeSession,
    props.onRevokeShare,
  );
  const danger = usePrivacyDangerState(props.onExportChats, props.onDeleteAllChats);

  return {
    model,
    labels,
    sections,
    activeSection,
    setActiveSection,
    collections,
    danger,
    confirmPhrase: model.dangerZone?.confirmPhrase ?? labels.defaultConfirmPhrase,
    resolvedStatus: resolveDataStatus(props.status, isSettingsPrivacyDataEmpty(adapted)),
  };
};

const PrivacyMainSections = ({
  state,
  formatValue,
}: {
  state: ReturnType<typeof useSettingsPrivacyState>;
  formatValue?: (value: number) => string;
}) => (
  <>
    <SettingsPrivacyPreferencesSection
      preferences={state.collections.preferences}
      labels={state.labels}
      onTogglePreference={state.collections.handleTogglePreference}
    />
    <SettingsPrivacySessionsSection
      sessions={state.collections.sessions}
      labels={state.labels}
      formatValue={formatValue}
      onRevokeSession={state.collections.handleRevokeSession}
    />
    <SettingsPrivacySharesSection
      sharedChats={state.collections.sharedChats}
      labels={state.labels}
      formatValue={formatValue}
      onRevokeShare={state.collections.handleRevokeShare}
    />
    <SettingsPrivacyDangerSection
      dangerZone={state.model.dangerZone}
      exported={state.danger.exported}
      deletedAll={state.danger.deletedAll}
      labels={state.labels}
      formatValue={formatValue}
      onExportChats={state.danger.handleExport}
      onOpenDeleteDialog={state.danger.openDialog}
    />
  </>
);

const SettingsPrivacyContent = ({
  state,
  formatValue,
}: {
  state: ReturnType<typeof useSettingsPrivacyState>;
  formatValue?: (value: number) => string;
}) => (
  <div
    className={cn(
      "grid min-h-0 flex-1 grid-cols-1",
      state.sections.length > 0 && "@[760px]:grid-cols-[220px_minmax(0,1fr)]",
    )}
  >
    <SettingsPrivacySidebar
      heading={state.model.settingsNavTitle}
      sections={state.sections}
      activeSectionId={state.activeSection}
      labels={state.labels}
      onSelectSection={state.setActiveSection}
    />
    <div
      // oxlint-disable-next-line jsx-a11y/no-noninteractive-tabindex
      tabIndex={0}
      className={settingsPrivacyScrollClass}
    >
      <div className="mx-auto flex w-full max-w-[760px] flex-col gap-7 px-6 py-8">
        <SettingsPrivacyHeader
          title={state.model.title}
          subtitle={state.model.subtitle}
          labels={state.labels}
        />
        <PrivacyMainSections state={state} formatValue={formatValue} />
      </div>
    </div>
  </div>
);

const PrivacyScreenRoot = <TSource,>({
  props,
  state,
  domProps,
  inShell,
}: {
  props: SettingsPrivacyScreenProps<TSource>;
  state: ReturnType<typeof useSettingsPrivacyState>;
  domProps: ReturnType<typeof stripSettingsPrivacyProps>;
  inShell: boolean;
}) => (
  <div
    {...(inShell ? {} : domProps)}
    data-slot="settings-privacy-screen"
    className={cn(settingsPrivacyRootVariants({ inShell }), !inShell && props.className)}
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
      <SettingsPrivacyContent state={state} formatValue={props.formatValue} />
    </DataState>
    <SettingsPrivacyDeleteDialog
      open={state.danger.dialogOpen}
      confirmPhrase={state.confirmPhrase}
      confirmInput={state.danger.confirmInput}
      labels={state.labels}
      onChangeInput={state.danger.setConfirmInput}
      onClose={state.danger.closeDialog}
      onConfirm={state.danger.confirmDelete}
    />
  </div>
);

export const SettingsPrivacyScreen = <TSource = SettingsPrivacyScreenData,>(
  props: SettingsPrivacyScreenProps<TSource>,
) => {
  const state = useSettingsPrivacyState(props);
  const inShell = Boolean(props.shell);
  const domProps = stripSettingsPrivacyProps(props);
  const screenNode = (
    <PrivacyScreenRoot props={props} state={state} domProps={domProps} inShell={inShell} />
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
