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
import { Check, Clock, KeyRound, Sparkles, UserRound } from "lucide-react";
import { type ComponentProps, type FormEvent, useCallback, useId, useMemo, useState } from "react";

export const settingsProfileRootVariants = cva(
  "@container relative box-border flex w-full min-w-0 flex-col bg-background text-sm text-foreground antialiased",
  {
    variants: {
      inShell: {
        true: "min-h-full bg-card",
        false: "min-h-[640px] overflow-hidden rounded-2xl border border-border",
      },
    },
    defaultVariants: { inShell: false },
  },
);

export const settingsProfileNavItemVariants = cva(
  "box-border flex w-full cursor-pointer appearance-none items-center justify-between gap-2 rounded-lg border px-2.5 py-2 text-left text-xs font-medium transition-colors duration-(--ui-duration-fast) outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring",
  {
    variants: {
      active: {
        true: "border-border bg-secondary shadow-xs text-foreground",
        false:
          "border-transparent bg-transparent text-muted-foreground hover:bg-accent hover:text-foreground",
      },
    },
    defaultVariants: { active: false },
  },
);

export const settingsProfileSegmentBtnVariants = cva(
  "box-border inline-flex flex-1 cursor-pointer appearance-none items-center justify-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors duration-(--ui-duration-fast) outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring",
  {
    variants: {
      active: {
        true: "border-border bg-card text-foreground",
        false:
          "border-transparent bg-transparent text-muted-foreground hover:bg-accent hover:text-foreground",
      },
    },
    defaultVariants: { active: false },
  },
);

export const settingsProfileBadgeVariants = cva(
  "inline-flex shrink-0 items-center rounded-full px-2 py-0.5 text-[11px] font-medium",
  {
    variants: {
      tone: {
        success: "bg-success/12 text-success",
        warning: "bg-warning/14 text-warning",
        destructive: "bg-destructive/12 text-destructive",
        muted: "bg-muted text-muted-foreground",
      },
    },
    defaultVariants: { tone: "muted" },
  },
);

export const settingsProfileScrollClass =
  "flex min-h-0 flex-1 flex-col gap-5 overflow-y-auto p-4 outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:-outline-offset-2 focus-visible:outline-ring @[640px]:p-6";

export const settingsProfileCardClass =
  "box-border flex min-w-0 flex-col gap-4 rounded-2xl border border-border bg-card p-4 @[640px]:p-5";

export const settingsProfileRowClass =
  "grid grid-cols-1 items-start gap-2 border-t border-border pt-4 first:border-t-0 first:pt-0 @[600px]:grid-cols-[200px_minmax(0,1fr)] @[600px]:gap-4";

export const settingsProfileInputClass =
  "box-border h-9 w-full rounded-lg border border-border shadow-xs bg-background px-3 text-xs text-foreground outline-none placeholder:text-muted-foreground focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring";

export const settingsProfileSelectClass =
  "box-border h-9 w-full rounded-lg border border-border shadow-xs bg-background px-3 text-xs text-foreground outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring";

export const settingsProfileTextareaClass =
  "box-border min-h-28 w-full resize-y rounded-xl border border-border shadow-xs bg-background p-3 text-xs leading-relaxed text-foreground outline-none placeholder:text-muted-foreground focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring";

export const settingsProfilePrimaryBtnClass =
  "box-border inline-flex h-9 shrink-0 cursor-pointer appearance-none items-center justify-center gap-1.5 rounded-lg border-0 bg-primary px-3.5 text-xs font-medium text-primary-foreground transition-colors duration-(--ui-duration-fast) outline-none hover:bg-primary/90 focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring disabled:cursor-not-allowed disabled:opacity-50";
export type SettingsProfileTimeFormat = "24h" | "12h";

export type SettingsProfileWeekStart = "monday" | "sunday";

export type SettingsProfilePasswordError =
  "current_required" | "too_short" | "same_as_current" | "mismatch";

export interface SettingsProfileNavSection {
  id: string;
  label: string;
  group?: string;
  badge?: string;
  description?: string;
}

export interface SettingsProfileTimezoneOption {
  value: string;
  label: string;
  offset?: string;
}

export interface SettingsProfileBasicInfo {
  avatarInitials: string;
  avatarUrl?: string;
  fullName: string;
  roleTitle: string;
  email: string;
  emailVerified?: boolean;
}

export interface SettingsProfileTimePreferences {
  timezone: string;
  timeFormat: SettingsProfileTimeFormat;
  weekStart: SettingsProfileWeekStart;
}

export interface SettingsProfilePersonalContext {
  summary: string;
  guidelines?: string;
  maxLength?: number;
  updatedAt?: string;
}

export interface SettingsProfilePasswordPolicy {
  minLength?: number;
  lastChangedAt?: string;
}

export interface SettingsProfileSavePayload {
  avatarInitials: string;
  fullName: string;
  roleTitle: string;
  email: string;
}

export type SettingsProfileTimePreferencesPayload = SettingsProfileTimePreferences;

export interface SettingsProfilePersonalContextPayload {
  summary: string;
}

export interface SettingsProfilePasswordUpdatePayload {
  currentPassword: string;
  newPassword: string;
}

export interface SettingsProfileScreenData {
  title?: string;
  subtitle?: string;
  settingsNavTitle?: string;
  settingsSections?: readonly SettingsProfileNavSection[];
  activeSettingsSection?: string;
  profile?: SettingsProfileBasicInfo;
  timePreferences?: SettingsProfileTimePreferences;
  timezoneOptions?: readonly SettingsProfileTimezoneOption[];
  personalContext?: SettingsProfilePersonalContext;
  passwordPolicy?: SettingsProfilePasswordPolicy;
}

export interface SettingsProfileScreenLabels extends DataStateLabels {
  defaultTitle: string;
  settingsNavLabel: string;
  settingsNavHeading: string;
  profileSectionTitle: string;
  profileSectionDescription: string;
  profileFieldsetLegend: string;
  avatarFieldLabel: string;
  avatarFieldHint: string;
  avatarInitialsPlaceholder: string;
  fullNameFieldLabel: string;
  fullNamePlaceholder: string;
  roleTitleFieldLabel: string;
  roleTitlePlaceholder: string;
  emailFieldLabel: string;
  emailPlaceholder: string;
  emailVerifiedBadge: string;
  profileNameRequiredError: string;
  profileEmailInvalidError: string;
  saveProfileAction: string;
  profileSavedHint: string;
  timeSectionTitle: string;
  timeSectionDescription: string;
  timezoneFieldLabel: string;
  timeFormatFieldLabel: string;
  timeFormat24hLabel: string;
  timeFormat12hLabel: string;
  weekStartFieldLabel: string;
  weekStartMondayLabel: string;
  weekStartSundayLabel: string;
  saveTimePreferencesAction: string;
  timePreferencesSavedHint: string;
  contextSectionTitle: string;
  contextSectionDescription: string;
  contextFieldLabel: string;
  contextFieldPlaceholder: string;
  contextUpdatedPrefix: (time: string) => string;
  contextCharCount: (current: string, max: string) => string;
  savePersonalContextAction: string;
  personalContextSavedHint: string;
  passwordSectionTitle: string;
  passwordSectionDescription: string;
  passwordFieldsetLegend: string;
  passwordLastChangedPrefix: (time: string) => string;
  currentPasswordLabel: string;
  currentPasswordPlaceholder: string;
  newPasswordLabel: string;
  newPasswordPlaceholder: string;
  confirmPasswordLabel: string;
  confirmPasswordPlaceholder: string;
  passwordMinLengthHint: (minLength: string) => string;
  passwordCurrentRequiredError: string;
  passwordTooShortError: (minLength: string) => string;
  passwordSameAsCurrentError: string;
  passwordMismatchError: string;
  updatePasswordAction: string;
  passwordUpdatedHint: string;
}

export interface SettingsProfileScreenBaseProps
  extends Omit<ComponentProps<"div">, "children">, DataStatusProps {
  shell?: AppShellFrameVariant | false;
  shellData?: AppShellData;
  activeSettingsSection?: string;
  defaultActiveSettingsSection?: string;
  onSelectSettingsSection?: (sectionId: string) => void;
  onSaveProfile?: (payload: SettingsProfileSavePayload) => void;
  onSaveTimePreferences?: (payload: SettingsProfileTimePreferencesPayload) => void;
  onSavePersonalContext?: (payload: SettingsProfilePersonalContextPayload) => void;
  onUpdatePassword?: (payload: SettingsProfilePasswordUpdatePayload) => void;
  formatValue?: (value: number) => string;
  labels?: Partial<SettingsProfileScreenLabels>;
}

export type SettingsProfileScreenProps<TSource = SettingsProfileScreenData> =
  SettingsProfileScreenBaseProps & DataSourceProps<SettingsProfileScreenData, TSource>;
const DEFAULT_SETTINGS_PROFILE_LABELS: SettingsProfileScreenLabels = {
  ...DEFAULT_DATA_STATE_LABELS,
  defaultTitle: "个人资料设置",
  settingsNavLabel: "系统设置分组导航",
  settingsNavHeading: "设置",
  profileSectionTitle: "基础个人资料",
  profileSectionDescription: "维护个人头像标识、姓名、角色头衔与账户主邮箱信息。",
  profileFieldsetLegend: "个人资料基本信息表单",
  avatarFieldLabel: "头像字标",
  avatarFieldHint: "未上传照片时展示在消息列表与协作者徽章中的 1 至 2 位字符。",
  avatarInitialsPlaceholder: "例如：LC",
  fullNameFieldLabel: "姓名",
  fullNamePlaceholder: "输入姓名",
  roleTitleFieldLabel: "角色头衔",
  roleTitlePlaceholder: "例如：前端架构师",
  emailFieldLabel: "邮箱地址",
  emailPlaceholder: "name@company.example",
  emailVerifiedBadge: "已验证",
  profileNameRequiredError: "姓名不能为空。",
  profileEmailInvalidError: "请输入格式有效的邮箱地址。",
  saveProfileAction: "保存个人资料",
  profileSavedHint: "个人资料已保存",
  timeSectionTitle: "时区与时间格式",
  timeSectionDescription: "配置日程、消息时间戳及自动化任务使用的默认时区、时间制式与周起始日。",
  timezoneFieldLabel: "所在时区",
  timeFormatFieldLabel: "时间显示格式",
  timeFormat24hLabel: "24 小时制（14:30）",
  timeFormat12hLabel: "12 小时制（2:30 PM）",
  weekStartFieldLabel: "每周起始日",
  weekStartMondayLabel: "周一",
  weekStartSundayLabel: "周日",
  saveTimePreferencesAction: "保存时间偏好",
  timePreferencesSavedHint: "时间偏好已保存",
  contextSectionTitle: "个人背景上下文",
  contextSectionDescription: "向 AI 助手补充你的岗位职责、关注重点与个人表达习惯，提升回答贴合度。",
  contextFieldLabel: "面向助手的个人背景说明",
  contextFieldPlaceholder: "描述你的工作职责、常用技术栈、决策关注点或偏好的回复结构…",
  contextUpdatedPrefix: (time) => `最近更新：${time}`,
  contextCharCount: (current, max) => `${current} / ${max} 字`,
  savePersonalContextAction: "保存个人上下文",
  personalContextSavedHint: "个人上下文已保存",
  passwordSectionTitle: "更新登录密码",
  passwordSectionDescription: "定期更换高强度密码有助于保护个人账户与工作区访问安全。",
  passwordFieldsetLegend: "登录密码修改表单",
  passwordLastChangedPrefix: (time) => `上次修改：${time}`,
  currentPasswordLabel: "当前密码",
  currentPasswordPlaceholder: "输入当前使用的密码",
  newPasswordLabel: "新密码",
  newPasswordPlaceholder: "输入新的登录密码",
  confirmPasswordLabel: "确认新密码",
  confirmPasswordPlaceholder: "再次输入新密码以确认",
  passwordMinLengthHint: (minLength) => `新密码长度至少 ${minLength} 位，且不能与当前密码相同。`,
  passwordCurrentRequiredError: "请先输入当前密码。",
  passwordTooShortError: (minLength) => `新密码长度不能少于 ${minLength} 位。`,
  passwordSameAsCurrentError: "新密码不能与当前密码相同。",
  passwordMismatchError: "两次输入的新密码不一致。",
  updatePasswordAction: "更新密码",
  passwordUpdatedHint: "密码已更新",
};

const isSettingsProfileDataEmpty = (data?: SettingsProfileScreenData): boolean => {
  if (!data) return true;
  return !data.profile && !data.timePreferences && !data.personalContext && !data.passwordPolicy;
};

const formatSettingsProfileNumber = (value: number, formatter?: (num: number) => string): string =>
  formatter ? formatter(value) : new Intl.NumberFormat().format(value);

const isSafeSettingsProfileHref = (href?: string): boolean => {
  if (!href) return false;
  try {
    const parsed = new URL(href.trim());
    return parsed.protocol === "http:" || parsed.protocol === "https:";
  } catch {
    return false;
  }
};

const isValidSettingsProfileEmail = (email: string): boolean => {
  const trimmed = email.trim();
  if (trimmed.length < 4 || trimmed.length > 254 || /\s/.test(trimmed)) return false;
  const parts = trimmed.split("@");
  if (parts.length !== 2) return false;
  const [local, domain] = parts;
  if (!local || !domain || !domain.includes(".")) return false;
  return domain.split(".").every((segment) => segment.length > 0);
};

const normalizeSettingsProfileInitials = (initials: string, fallbackName: string): string => {
  const cleaned = initials.trim().slice(0, 2).toUpperCase();
  if (cleaned.length > 0) return cleaned;
  const fromName = fallbackName.trim().slice(0, 2).toUpperCase();
  return fromName || "U";
};

const validateSettingsProfilePassword = (input: {
  currentPassword: string;
  newPassword: string;
  confirmPassword: string;
  minLength: number;
}): SettingsProfilePasswordError | null => {
  if (!input.currentPassword) return "current_required";
  if (input.newPassword.length < input.minLength) return "too_short";
  if (input.newPassword === input.currentPassword) return "same_as_current";
  if (input.newPassword !== input.confirmPassword) return "mismatch";
  return null;
};

const resolveSettingsProfilePasswordErrorMessage = (
  error: SettingsProfilePasswordError | null,
  minLength: number,
  labels: SettingsProfileScreenLabels,
  formatValue?: (value: number) => string,
): string => {
  if (!error) return "";
  if (error === "current_required") return labels.passwordCurrentRequiredError;
  if (error === "too_short") {
    return labels.passwordTooShortError(formatSettingsProfileNumber(minLength, formatValue));
  }
  if (error === "same_as_current") return labels.passwordSameAsCurrentError;
  return labels.passwordMismatchError;
};

interface SettingsProfileNavGroup {
  group: string;
  items: readonly SettingsProfileNavSection[];
}

const groupSettingsProfileSections = (
  sections: readonly SettingsProfileNavSection[],
): readonly SettingsProfileNavGroup[] => {
  const order: string[] = [];
  const buckets = new Map<string, SettingsProfileNavSection[]>();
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

const useSettingsProfileControlledState = <T,>(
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

const stripSettingsProfileProps = (
  props: SettingsProfileScreenBaseProps & { data?: unknown; adapter?: unknown },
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
    onSaveProfile: _osp,
    onSaveTimePreferences: _ostp,
    onSavePersonalContext: _ospc,
    onUpdatePassword: _oup,
    formatValue: _fv,
    labels: _lb,
    className: _cn,
    style: _sy,
    ...domProps
  } = props;
  return domProps;
};
interface SettingsProfileSidebarProps {
  heading?: string;
  sections: readonly SettingsProfileNavSection[];
  activeSectionId: string;
  labels: SettingsProfileScreenLabels;
  onSelectSection: (sectionId: string) => void;
}

const SettingsProfileNavGroupBlock = ({
  group,
  activeSectionId,
  onSelectSection,
}: {
  group: SettingsProfileNavGroup;
  activeSectionId: string;
  onSelectSection: (sectionId: string) => void;
}) => (
  <div className="flex flex-col gap-1">
    {group.group && (
      <p className="m-0 px-2 py-0.5 text-[11px] font-medium text-muted-foreground">{group.group}</p>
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
            className={settingsProfileNavItemVariants({ active: isActive })}
          >
            <span className="truncate">{item.label}</span>
            {item.badge && (
              <span className="shrink-0 rounded-full bg-muted px-1.5 py-0.5 font-mono text-[10px] text-muted-foreground">
                {item.badge}
              </span>
            )}
          </button>
        );
      })}
    </div>
  </div>
);

const SettingsProfileSidebar = ({
  heading,
  sections,
  activeSectionId,
  labels,
  onSelectSection,
}: SettingsProfileSidebarProps) => {
  const navId = useId();
  if (sections.length === 0) return null;
  const groups = groupSettingsProfileSections(sections);

  return (
    <div
      data-slot="settings-profile-sidebar"
      className="box-border flex shrink-0 flex-col gap-3 border-b border-border bg-muted/40 p-3 @[760px]:border-r @[760px]:border-b-0 @[760px]:p-4"
    >
      <p className="m-0 px-2 text-xs font-semibold text-foreground">
        {heading ?? labels.settingsNavHeading}
      </p>
      <nav aria-label={`${labels.settingsNavLabel} (${navId})`} className="flex flex-col gap-3">
        {groups.map((group) => (
          <SettingsProfileNavGroupBlock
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

interface SettingsProfileHeaderProps {
  title?: string;
  subtitle?: string;
  labels: SettingsProfileScreenLabels;
}

const SettingsProfileHeader = ({ title, subtitle, labels }: SettingsProfileHeaderProps) => (
  <header
    data-slot="settings-profile-header"
    className="flex flex-col gap-1 border-b border-border pb-4"
  >
    <h2 className="m-0 text-lg font-semibold text-foreground">{title ?? labels.defaultTitle}</h2>
    {subtitle && <p className="m-0 text-xs text-muted-foreground">{subtitle}</p>}
  </header>
);
const ProfileAvatarPreview = ({
  avatarUrl,
  fullName,
  initials,
}: {
  avatarUrl?: string;
  fullName: string;
  initials: string;
}) => {
  const safeAvatarUrl = isSafeSettingsProfileHref(avatarUrl) ? avatarUrl : undefined;
  if (safeAvatarUrl) {
    return (
      <img
        src={safeAvatarUrl}
        alt={fullName}
        className="size-10 shrink-0 rounded-full border border-border object-cover"
      />
    );
  }
  return (
    <span
      data-slot="settings-profile-avatar-preview"
      aria-hidden="true"
      className="inline-flex size-10 shrink-0 items-center justify-center rounded-full bg-primary font-mono text-xs font-semibold text-primary-foreground"
    >
      {normalizeSettingsProfileInitials(initials, fullName)}
    </span>
  );
};

const ProfileAvatarRow = ({
  initials,
  fullName,
  avatarUrl,
  labels,
  onChange,
}: {
  initials: string;
  fullName: string;
  avatarUrl?: string;
  labels: SettingsProfileScreenLabels;
  onChange: (value: string) => void;
}) => {
  const inputId = useId();
  return (
    <div className={settingsProfileRowClass}>
      <div className="flex flex-col gap-0.5">
        <label htmlFor={inputId} className="text-xs font-medium text-foreground">
          {labels.avatarFieldLabel}
        </label>
        <p className="m-0 text-[11px] text-muted-foreground">{labels.avatarFieldHint}</p>
      </div>
      <div className="flex items-center gap-3">
        <ProfileAvatarPreview avatarUrl={avatarUrl} fullName={fullName} initials={initials} />
        <input
          id={inputId}
          type="text"
          maxLength={2}
          value={initials}
          placeholder={labels.avatarInitialsPlaceholder}
          onChange={(event) => onChange(event.target.value)}
          className={cn(settingsProfileInputClass, "max-w-36 font-mono uppercase")}
        />
      </div>
    </div>
  );
};

const ProfileFieldRow = ({
  label,
  value,
  placeholder,
  type = "text",
  badge,
  onChange,
}: {
  label: string;
  value: string;
  placeholder: string;
  type?: "text" | "email";
  badge?: string;
  onChange: (value: string) => void;
}) => {
  const inputId = useId();
  return (
    <div className={settingsProfileRowClass}>
      <div className="flex flex-wrap items-center gap-2">
        <label htmlFor={inputId} className="text-xs font-medium text-foreground">
          {label}
        </label>
        {badge && (
          <span className={settingsProfileBadgeVariants({ tone: "success" })}>{badge}</span>
        )}
      </div>
      <input
        id={inputId}
        type={type}
        value={value}
        placeholder={placeholder}
        onChange={(event) => onChange(event.target.value)}
        className={settingsProfileInputClass}
      />
    </div>
  );
};

const validateProfileBasicInput = (
  fullName: string,
  email: string,
  labels: SettingsProfileScreenLabels,
): string => {
  if (!fullName.trim()) return labels.profileNameRequiredError;
  if (!isValidSettingsProfileEmail(email)) return labels.profileEmailInvalidError;
  return "";
};

const useProfileBasicForm = (
  profile: SettingsProfileBasicInfo | undefined,
  labels: SettingsProfileScreenLabels,
  onSaveProfile: (payload: SettingsProfileSavePayload) => void,
) => {
  const [draft, setDraft] = useState({
    avatarInitials: profile?.avatarInitials ?? "",
    fullName: profile?.fullName ?? "",
    roleTitle: profile?.roleTitle ?? "",
    email: profile?.email ?? "",
  });
  const [saved, setSaved] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  const patch = (next: Partial<typeof draft>) => {
    setDraft((prev) => ({ ...prev, ...next }));
    setSaved(false);
    setErrorMessage("");
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const error = validateProfileBasicInput(draft.fullName, draft.email, labels);
    if (error) {
      setErrorMessage(error);
      setSaved(false);
      return;
    }
    const normalizedInitials = normalizeSettingsProfileInitials(
      draft.avatarInitials,
      draft.fullName.trim(),
    );
    setDraft((prev) => ({ ...prev, avatarInitials: normalizedInitials }));
    setErrorMessage("");
    onSaveProfile({
      avatarInitials: normalizedInitials,
      fullName: draft.fullName.trim(),
      roleTitle: draft.roleTitle.trim(),
      email: draft.email.trim(),
    });
    setSaved(true);
  };

  return { draft, saved, errorMessage, patch, handleSubmit };
};

const ProfileBasicSectionHeader = ({ labels }: { labels: SettingsProfileScreenLabels }) => (
  <div className="flex items-start gap-2.5">
    <span className="inline-flex size-8 shrink-0 items-center justify-center rounded-lg bg-secondary text-info">
      <UserRound className="size-4" aria-hidden="true" />
    </span>
    <div className="flex min-w-0 flex-col gap-0.5">
      <h2 className="m-0 text-sm font-semibold text-foreground">{labels.profileSectionTitle}</h2>
      <p className="m-0 text-xs text-muted-foreground">{labels.profileSectionDescription}</p>
    </div>
  </div>
);

const ProfileBasicFooter = ({
  errorMessage,
  saved,
  labels,
}: {
  errorMessage: string;
  saved: boolean;
  labels: SettingsProfileScreenLabels;
}) => (
  <div className="flex flex-wrap items-center justify-between gap-2 border-t border-border pt-3">
    <div className="min-h-4 text-xs">
      {errorMessage && (
        <span role="alert" className="text-destructive">
          {errorMessage}
        </span>
      )}
      {!errorMessage && saved && (
        <span className="inline-flex items-center gap-1 text-success">
          <Check className="size-3.5" aria-hidden="true" />
          {labels.profileSavedHint}
        </span>
      )}
    </div>
    <button
      type="submit"
      data-slot="settings-profile-save-basic"
      className={settingsProfilePrimaryBtnClass}
    >
      {labels.saveProfileAction}
    </button>
  </div>
);

interface SettingsProfileBasicSectionProps {
  profile?: SettingsProfileBasicInfo;
  labels: SettingsProfileScreenLabels;
  onSaveProfile: (payload: SettingsProfileSavePayload) => void;
}

const SettingsProfileBasicSection = ({
  profile,
  labels,
  onSaveProfile,
}: SettingsProfileBasicSectionProps) => {
  const { draft, saved, errorMessage, patch, handleSubmit } = useProfileBasicForm(
    profile,
    labels,
    onSaveProfile,
  );
  if (!profile) return null;

  return (
    <section data-slot="settings-profile-basic-section" className={settingsProfileCardClass}>
      <ProfileBasicSectionHeader labels={labels} />
      <form onSubmit={handleSubmit} className="flex flex-col gap-4">
        <fieldset className="m-0 flex flex-col gap-4 border-0 p-0">
          <legend className="sr-only">{labels.profileFieldsetLegend}</legend>
          <ProfileAvatarRow
            initials={draft.avatarInitials}
            fullName={draft.fullName}
            avatarUrl={profile.avatarUrl}
            labels={labels}
            onChange={(avatarInitials) => patch({ avatarInitials })}
          />
          <ProfileFieldRow
            label={labels.fullNameFieldLabel}
            value={draft.fullName}
            placeholder={labels.fullNamePlaceholder}
            onChange={(fullName) => patch({ fullName })}
          />
          <ProfileFieldRow
            label={labels.roleTitleFieldLabel}
            value={draft.roleTitle}
            placeholder={labels.roleTitlePlaceholder}
            onChange={(roleTitle) => patch({ roleTitle })}
          />
          <ProfileFieldRow
            label={labels.emailFieldLabel}
            value={draft.email}
            type="email"
            placeholder={labels.emailPlaceholder}
            badge={profile.emailVerified ? labels.emailVerifiedBadge : undefined}
            onChange={(email) => patch({ email })}
          />
        </fieldset>
        <ProfileBasicFooter errorMessage={errorMessage} saved={saved} labels={labels} />
      </form>
    </section>
  );
};
const ProfileContextHeader = ({ labels }: { labels: SettingsProfileScreenLabels }) => (
  <div className="flex items-start gap-2.5">
    <span className="inline-flex size-8 shrink-0 items-center justify-center rounded-lg bg-secondary text-info">
      <Sparkles className="size-4" aria-hidden="true" />
    </span>
    <div className="flex min-w-0 flex-col gap-0.5">
      <h2 className="m-0 text-sm font-semibold text-foreground">{labels.contextSectionTitle}</h2>
      <p className="m-0 text-xs text-muted-foreground">{labels.contextSectionDescription}</p>
    </div>
  </div>
);

const ProfileContextTextareaField = ({
  summary,
  maxLength,
  guidelines,
  labels,
  formatValue,
  onChange,
}: {
  summary: string;
  maxLength: number;
  guidelines?: string;
  labels: SettingsProfileScreenLabels;
  formatValue?: (value: number) => string;
  onChange: (value: string) => void;
}) => {
  const textareaId = useId();
  const countText = labels.contextCharCount(
    formatSettingsProfileNumber(summary.length, formatValue),
    formatSettingsProfileNumber(maxLength, formatValue),
  );

  return (
    <div className="flex flex-col gap-1.5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <label htmlFor={textareaId} className="text-xs font-medium text-foreground">
          {labels.contextFieldLabel}
        </label>
        <span className="font-mono text-[11px] text-muted-foreground">{countText}</span>
      </div>
      <textarea
        id={textareaId}
        rows={4}
        maxLength={maxLength}
        value={summary}
        placeholder={labels.contextFieldPlaceholder}
        onChange={(event) => onChange(event.target.value)}
        className={settingsProfileTextareaClass}
      />
      {guidelines && <p className="m-0 text-[11px] text-muted-foreground">{guidelines}</p>}
    </div>
  );
};

const ProfileContextFooter = ({
  saved,
  idleHint,
  labels,
}: {
  saved: boolean;
  idleHint?: string;
  labels: SettingsProfileScreenLabels;
}) => (
  <div className="flex flex-wrap items-center justify-between gap-2 border-t border-border pt-3">
    <div className="min-h-4 text-xs text-muted-foreground">
      {saved ? (
        <span className="inline-flex items-center gap-1 text-success">
          <Check className="size-3.5" aria-hidden="true" />
          {labels.personalContextSavedHint}
        </span>
      ) : (
        idleHint && <span>{idleHint}</span>
      )}
    </div>
    <button
      type="submit"
      data-slot="settings-profile-save-context"
      className={settingsProfilePrimaryBtnClass}
    >
      {labels.savePersonalContextAction}
    </button>
  </div>
);

interface SettingsProfileContextSectionProps {
  personalContext?: SettingsProfilePersonalContext;
  labels: SettingsProfileScreenLabels;
  formatValue?: (value: number) => string;
  onSavePersonalContext: (payload: SettingsProfilePersonalContextPayload) => void;
}

const SettingsProfileContextSection = ({
  personalContext,
  labels,
  formatValue,
  onSavePersonalContext,
}: SettingsProfileContextSectionProps) => {
  const [summary, setSummary] = useState(personalContext?.summary ?? "");
  const [saved, setSaved] = useState(false);

  if (!personalContext) return null;
  const idleHint = personalContext.updatedAt
    ? labels.contextUpdatedPrefix(personalContext.updatedAt)
    : undefined;

  return (
    <section data-slot="settings-profile-context-section" className={settingsProfileCardClass}>
      <ProfileContextHeader labels={labels} />
      <form
        onSubmit={(event: FormEvent<HTMLFormElement>) => {
          event.preventDefault();
          onSavePersonalContext({ summary: summary.trim() });
          setSaved(true);
        }}
        className="flex flex-col gap-3"
      >
        <ProfileContextTextareaField
          summary={summary}
          maxLength={personalContext.maxLength ?? 1500}
          guidelines={personalContext.guidelines}
          labels={labels}
          formatValue={formatValue}
          onChange={(value) => {
            setSummary(value);
            setSaved(false);
          }}
        />
        <ProfileContextFooter saved={saved} idleHint={idleHint} labels={labels} />
      </form>
    </section>
  );
};
const ProfileSegmentField = <T extends string>({
  label,
  value,
  options,
  onChange,
}: {
  label: string;
  value: T;
  options: readonly { value: T; label: string }[];
  onChange: (next: T) => void;
}) => (
  <div className={settingsProfileRowClass}>
    <span className="text-xs font-medium text-foreground">{label}</span>
    <fieldset className="m-0 inline-flex w-full max-w-md items-center gap-1 rounded-xl border border-border bg-muted p-1">
      <legend className="sr-only">{label}</legend>
      {options.map((option) => (
        <button
          key={option.value}
          type="button"
          aria-pressed={value === option.value}
          onClick={() => onChange(option.value)}
          className={settingsProfileSegmentBtnVariants({ active: value === option.value })}
        >
          {option.label}
        </button>
      ))}
    </fieldset>
  </div>
);

const ProfileTimeHeader = ({ labels }: { labels: SettingsProfileScreenLabels }) => (
  <div className="flex items-start gap-2.5">
    <span className="inline-flex size-8 shrink-0 items-center justify-center rounded-lg bg-secondary text-info">
      <Clock className="size-4" aria-hidden="true" />
    </span>
    <div className="flex min-w-0 flex-col gap-0.5">
      <h2 className="m-0 text-sm font-semibold text-foreground">{labels.timeSectionTitle}</h2>
      <p className="m-0 text-xs text-muted-foreground">{labels.timeSectionDescription}</p>
    </div>
  </div>
);

const ProfileTimezoneSelectRow = ({
  timezone,
  options,
  labels,
  onChange,
}: {
  timezone: string;
  options: readonly SettingsProfileTimezoneOption[];
  labels: SettingsProfileScreenLabels;
  onChange: (next: string) => void;
}) => {
  const selectId = useId();
  return (
    <div className={settingsProfileRowClass}>
      <label htmlFor={selectId} className="text-xs font-medium text-foreground">
        {labels.timezoneFieldLabel}
      </label>
      <select
        id={selectId}
        value={timezone}
        onChange={(event) => onChange(event.target.value)}
        className={settingsProfileSelectClass}
      >
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.offset ? `${option.label} (${option.offset})` : option.label}
          </option>
        ))}
      </select>
    </div>
  );
};

const ProfileTimeFields = ({
  draft,
  options,
  labels,
  onPatch,
}: {
  draft: SettingsProfileTimePreferences;
  options: readonly SettingsProfileTimezoneOption[];
  labels: SettingsProfileScreenLabels;
  onPatch: (next: Partial<SettingsProfileTimePreferences>) => void;
}) => (
  <>
    <ProfileTimezoneSelectRow
      timezone={draft.timezone}
      options={options}
      labels={labels}
      onChange={(timezone) => onPatch({ timezone })}
    />
    <ProfileSegmentField
      label={labels.timeFormatFieldLabel}
      value={draft.timeFormat}
      options={[
        { value: "24h", label: labels.timeFormat24hLabel },
        { value: "12h", label: labels.timeFormat12hLabel },
      ]}
      onChange={(timeFormat) => onPatch({ timeFormat })}
    />
    <ProfileSegmentField
      label={labels.weekStartFieldLabel}
      value={draft.weekStart}
      options={[
        { value: "monday", label: labels.weekStartMondayLabel },
        { value: "sunday", label: labels.weekStartSundayLabel },
      ]}
      onChange={(weekStart) => onPatch({ weekStart })}
    />
  </>
);

const ProfileTimeFooter = ({
  saved,
  labels,
}: {
  saved: boolean;
  labels: SettingsProfileScreenLabels;
}) => (
  <div className="flex flex-wrap items-center justify-between gap-2 border-t border-border pt-3">
    <div className="min-h-4 text-xs">
      {saved && (
        <span className="inline-flex items-center gap-1 text-success">
          <Check className="size-3.5" aria-hidden="true" />
          {labels.timePreferencesSavedHint}
        </span>
      )}
    </div>
    <button
      type="submit"
      data-slot="settings-profile-save-time"
      className={settingsProfilePrimaryBtnClass}
    >
      {labels.saveTimePreferencesAction}
    </button>
  </div>
);

interface SettingsProfileTimeSectionProps {
  timePreferences?: SettingsProfileTimePreferences;
  timezoneOptions?: readonly SettingsProfileTimezoneOption[];
  labels: SettingsProfileScreenLabels;
  onSaveTimePreferences: (payload: SettingsProfileTimePreferencesPayload) => void;
}

const SettingsProfileTimeSection = ({
  timePreferences,
  timezoneOptions,
  labels,
  onSaveTimePreferences,
}: SettingsProfileTimeSectionProps) => {
  const [draft, setDraft] = useState<SettingsProfileTimePreferences>({
    timezone: timePreferences?.timezone ?? "Asia/Shanghai",
    timeFormat: timePreferences?.timeFormat ?? "24h",
    weekStart: timePreferences?.weekStart ?? "monday",
  });
  const [saved, setSaved] = useState(false);

  if (!timePreferences) return null;
  const options = timezoneOptions?.length
    ? timezoneOptions
    : [{ value: timePreferences.timezone, label: timePreferences.timezone }];

  return (
    <section data-slot="settings-profile-time-section" className={settingsProfileCardClass}>
      <ProfileTimeHeader labels={labels} />
      <form
        onSubmit={(event: FormEvent<HTMLFormElement>) => {
          event.preventDefault();
          onSaveTimePreferences(draft);
          setSaved(true);
        }}
        className="flex flex-col gap-4"
      >
        <ProfileTimeFields
          draft={draft}
          options={options}
          labels={labels}
          onPatch={(next) => {
            setDraft((prev) => ({ ...prev, ...next }));
            setSaved(false);
          }}
        />
        <ProfileTimeFooter saved={saved} labels={labels} />
      </form>
    </section>
  );
};
const ProfilePasswordField = ({
  label,
  value,
  placeholder,
  autoComplete,
  onChange,
}: {
  label: string;
  value: string;
  placeholder: string;
  autoComplete: "current-password" | "new-password";
  onChange: (value: string) => void;
}) => {
  const inputId = useId();
  return (
    <div className={settingsProfileRowClass}>
      <label htmlFor={inputId} className="text-xs font-medium text-foreground">
        {label}
      </label>
      <input
        id={inputId}
        type="password"
        autoComplete={autoComplete}
        value={value}
        placeholder={placeholder}
        onChange={(event) => onChange(event.target.value)}
        className={settingsProfileInputClass}
      />
    </div>
  );
};

const useProfilePasswordForm = (
  minLength: number,
  labels: SettingsProfileScreenLabels,
  formatValue: ((value: number) => string) | undefined,
  onUpdatePassword: (payload: SettingsProfilePasswordUpdatePayload) => void,
) => {
  const [draft, setDraft] = useState({
    currentPassword: "",
    newPassword: "",
    confirmPassword: "",
  });
  const [errorMessage, setErrorMessage] = useState("");
  const [updated, setUpdated] = useState(false);

  const patch = (next: Partial<typeof draft>) => {
    setDraft((prev) => ({ ...prev, ...next }));
    setErrorMessage("");
    setUpdated(false);
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const errorCode = validateSettingsProfilePassword({ ...draft, minLength });
    if (errorCode) {
      setErrorMessage(
        resolveSettingsProfilePasswordErrorMessage(errorCode, minLength, labels, formatValue),
      );
      setUpdated(false);
      return;
    }
    setErrorMessage("");
    onUpdatePassword({
      currentPassword: draft.currentPassword,
      newPassword: draft.newPassword,
    });
    setDraft({ currentPassword: "", newPassword: "", confirmPassword: "" });
    setUpdated(true);
  };

  return { draft, errorMessage, updated, patch, handleSubmit };
};

const ProfilePasswordHeader = ({
  lastChangedAt,
  labels,
}: {
  lastChangedAt?: string;
  labels: SettingsProfileScreenLabels;
}) => (
  <div className="flex flex-wrap items-start justify-between gap-2">
    <div className="flex items-start gap-2.5">
      <span className="inline-flex size-8 shrink-0 items-center justify-center rounded-lg bg-secondary text-info">
        <KeyRound className="size-4" aria-hidden="true" />
      </span>
      <div className="flex min-w-0 flex-col gap-0.5">
        <h2 className="m-0 text-sm font-semibold text-foreground">{labels.passwordSectionTitle}</h2>
        <p className="m-0 text-xs text-muted-foreground">{labels.passwordSectionDescription}</p>
      </div>
    </div>
    {lastChangedAt && (
      <span className="text-[11px] text-muted-foreground">
        {labels.passwordLastChangedPrefix(lastChangedAt)}
      </span>
    )}
  </div>
);

const ProfilePasswordFooter = ({
  errorMessage,
  updated,
  hintText,
  labels,
}: {
  errorMessage: string;
  updated: boolean;
  hintText: string;
  labels: SettingsProfileScreenLabels;
}) => (
  <div className="flex flex-wrap items-center justify-between gap-2 border-t border-border pt-3">
    <div className="min-h-4 text-xs text-muted-foreground">
      {errorMessage ? (
        <span role="alert" className="text-destructive">
          {errorMessage}
        </span>
      ) : updated ? (
        <span className="inline-flex items-center gap-1 text-success">
          <Check className="size-3.5" aria-hidden="true" />
          {labels.passwordUpdatedHint}
        </span>
      ) : (
        <span>{hintText}</span>
      )}
    </div>
    <button
      type="submit"
      data-slot="settings-profile-update-password"
      className={settingsProfilePrimaryBtnClass}
    >
      {labels.updatePasswordAction}
    </button>
  </div>
);

const ProfilePasswordFieldset = ({
  draft,
  labels,
  onPatch,
}: {
  draft: { currentPassword: string; newPassword: string; confirmPassword: string };
  labels: SettingsProfileScreenLabels;
  onPatch: (
    next: Partial<{ currentPassword: string; newPassword: string; confirmPassword: string }>,
  ) => void;
}) => (
  <fieldset className="m-0 flex flex-col gap-4 border-0 p-0">
    <legend className="sr-only">{labels.passwordFieldsetLegend}</legend>
    <ProfilePasswordField
      label={labels.currentPasswordLabel}
      value={draft.currentPassword}
      placeholder={labels.currentPasswordPlaceholder}
      autoComplete="current-password"
      onChange={(currentPassword) => onPatch({ currentPassword })}
    />
    <ProfilePasswordField
      label={labels.newPasswordLabel}
      value={draft.newPassword}
      placeholder={labels.newPasswordPlaceholder}
      autoComplete="new-password"
      onChange={(newPassword) => onPatch({ newPassword })}
    />
    <ProfilePasswordField
      label={labels.confirmPasswordLabel}
      value={draft.confirmPassword}
      placeholder={labels.confirmPasswordPlaceholder}
      autoComplete="new-password"
      onChange={(confirmPassword) => onPatch({ confirmPassword })}
    />
  </fieldset>
);

interface SettingsProfilePasswordSectionProps {
  passwordPolicy?: SettingsProfilePasswordPolicy;
  labels: SettingsProfileScreenLabels;
  formatValue?: (value: number) => string;
  onUpdatePassword: (payload: SettingsProfilePasswordUpdatePayload) => void;
}

const SettingsProfilePasswordSection = ({
  passwordPolicy,
  labels,
  formatValue,
  onUpdatePassword,
}: SettingsProfilePasswordSectionProps) => {
  const minLength = passwordPolicy?.minLength ?? 8;
  const { draft, errorMessage, updated, patch, handleSubmit } = useProfilePasswordForm(
    minLength,
    labels,
    formatValue,
    onUpdatePassword,
  );
  if (!passwordPolicy) return null;

  const hintText = labels.passwordMinLengthHint(
    formatSettingsProfileNumber(minLength, formatValue),
  );

  return (
    <section data-slot="settings-profile-password-section" className={settingsProfileCardClass}>
      <ProfilePasswordHeader lastChangedAt={passwordPolicy.lastChangedAt} labels={labels} />
      <form onSubmit={handleSubmit} className="flex flex-col gap-4">
        <ProfilePasswordFieldset draft={draft} labels={labels} onPatch={patch} />
        <ProfilePasswordFooter
          errorMessage={errorMessage}
          updated={updated}
          hintText={hintText}
          labels={labels}
        />
      </form>
    </section>
  );
};
const useSettingsProfileState = <TSource,>(props: SettingsProfileScreenProps<TSource>) => {
  const adapted = useAdaptedData<SettingsProfileScreenData, TSource>(props);
  const model = useMemo<SettingsProfileScreenData>(() => adapted ?? {}, [adapted]);
  const labels = useMemo<SettingsProfileScreenLabels>(
    () => ({ ...DEFAULT_SETTINGS_PROFILE_LABELS, ...props.labels }),
    [props.labels],
  );
  const sections = useMemo(() => model.settingsSections ?? [], [model.settingsSections]);
  const [activeSection, setActiveSection] = useSettingsProfileControlledState(
    props.activeSettingsSection,
    props.defaultActiveSettingsSection ?? model.activeSettingsSection ?? sections[0]?.id ?? "",
    props.onSelectSettingsSection,
  );

  return {
    model,
    labels,
    sections,
    activeSection,
    setActiveSection,
    resolvedStatus: resolveDataStatus(props.status, isSettingsProfileDataEmpty(adapted)),
  };
};

const SettingsProfileSectionsStack = ({
  state,
  formatValue,
  onSaveProfile,
  onSaveTimePreferences,
  onSavePersonalContext,
  onUpdatePassword,
}: {
  state: ReturnType<typeof useSettingsProfileState>;
  formatValue?: (value: number) => string;
  onSaveProfile?: (payload: SettingsProfileSavePayload) => void;
  onSaveTimePreferences?: (payload: SettingsProfileTimePreferencesPayload) => void;
  onSavePersonalContext?: (payload: SettingsProfilePersonalContextPayload) => void;
  onUpdatePassword?: (payload: SettingsProfilePasswordUpdatePayload) => void;
}) => (
  <>
    <SettingsProfileBasicSection
      profile={state.model.profile}
      labels={state.labels}
      onSaveProfile={(payload) => onSaveProfile?.(payload)}
    />
    <SettingsProfileTimeSection
      timePreferences={state.model.timePreferences}
      timezoneOptions={state.model.timezoneOptions}
      labels={state.labels}
      onSaveTimePreferences={(payload) => onSaveTimePreferences?.(payload)}
    />
    <SettingsProfileContextSection
      personalContext={state.model.personalContext}
      labels={state.labels}
      formatValue={formatValue}
      onSavePersonalContext={(payload) => onSavePersonalContext?.(payload)}
    />
    <SettingsProfilePasswordSection
      passwordPolicy={state.model.passwordPolicy}
      labels={state.labels}
      formatValue={formatValue}
      onUpdatePassword={(payload) => onUpdatePassword?.(payload)}
    />
  </>
);

const SettingsProfileContent = ({
  state,
  formatValue,
  onSaveProfile,
  onSaveTimePreferences,
  onSavePersonalContext,
  onUpdatePassword,
}: {
  state: ReturnType<typeof useSettingsProfileState>;
  formatValue?: (value: number) => string;
  onSaveProfile?: (payload: SettingsProfileSavePayload) => void;
  onSaveTimePreferences?: (payload: SettingsProfileTimePreferencesPayload) => void;
  onSavePersonalContext?: (payload: SettingsProfilePersonalContextPayload) => void;
  onUpdatePassword?: (payload: SettingsProfilePasswordUpdatePayload) => void;
}) => (
  <div
    className={cn(
      "grid min-h-0 flex-1 grid-cols-1",
      state.sections.length > 0 && "@[760px]:grid-cols-[220px_minmax(0,1fr)]",
    )}
  >
    <SettingsProfileSidebar
      heading={state.model.settingsNavTitle}
      sections={state.sections}
      activeSectionId={state.activeSection}
      labels={state.labels}
      onSelectSection={state.setActiveSection}
    />
    <div
      // oxlint-disable-next-line jsx-a11y/no-noninteractive-tabindex
      tabIndex={0}
      className={settingsProfileScrollClass}
    >
      <SettingsProfileHeader
        title={state.model.title}
        subtitle={state.model.subtitle}
        labels={state.labels}
      />
      <SettingsProfileSectionsStack
        state={state}
        formatValue={formatValue}
        onSaveProfile={onSaveProfile}
        onSaveTimePreferences={onSaveTimePreferences}
        onSavePersonalContext={onSavePersonalContext}
        onUpdatePassword={onUpdatePassword}
      />
    </div>
  </div>
);

export const SettingsProfileScreen = <TSource = SettingsProfileScreenData,>(
  props: SettingsProfileScreenProps<TSource>,
) => {
  const state = useSettingsProfileState(props);
  const inShell = Boolean(props.shell);
  const domProps = stripSettingsProfileProps(props);

  const screenNode = (
    <div
      {...(inShell ? {} : domProps)}
      data-slot="settings-profile-screen"
      className={cn(settingsProfileRootVariants({ inShell }), !inShell && props.className)}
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
        className="flex min-h-full flex-1 flex-col"
      >
        <SettingsProfileContent
          state={state}
          formatValue={props.formatValue}
          onSaveProfile={props.onSaveProfile}
          onSaveTimePreferences={props.onSaveTimePreferences}
          onSavePersonalContext={props.onSavePersonalContext}
          onUpdatePassword={props.onUpdatePassword}
        />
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
