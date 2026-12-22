import { useCallback, useState } from "react";
import { DEFAULT_DATA_STATE_LABELS } from "../data-state/index.js";
import type {
  SettingsProfileNavSection,
  SettingsProfilePasswordError,
  SettingsProfileScreenBaseProps,
  SettingsProfileScreenData,
  SettingsProfileScreenLabels,
} from "./settings-profile-screen.types.js";

export const DEFAULT_SETTINGS_PROFILE_LABELS: SettingsProfileScreenLabels = {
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

export const isSettingsProfileDataEmpty = (data?: SettingsProfileScreenData): boolean => {
  if (!data) return true;
  return !data.profile && !data.timePreferences && !data.personalContext && !data.passwordPolicy;
};

export const formatSettingsProfileNumber = (
  value: number,
  formatter?: (num: number) => string,
): string => (formatter ? formatter(value) : new Intl.NumberFormat().format(value));

export const isSafeSettingsProfileHref = (href?: string): boolean => {
  if (!href) return false;
  try {
    const parsed = new URL(href.trim());
    return parsed.protocol === "http:" || parsed.protocol === "https:";
  } catch {
    return false;
  }
};

export const isValidSettingsProfileEmail = (email: string): boolean => {
  const trimmed = email.trim();
  if (trimmed.length < 4 || trimmed.length > 254 || /\s/.test(trimmed)) return false;
  const parts = trimmed.split("@");
  if (parts.length !== 2) return false;
  const [local, domain] = parts;
  if (!local || !domain || !domain.includes(".")) return false;
  return domain.split(".").every((segment) => segment.length > 0);
};

export const normalizeSettingsProfileInitials = (
  initials: string,
  fallbackName: string,
): string => {
  const cleaned = initials.trim().slice(0, 2).toUpperCase();
  if (cleaned.length > 0) return cleaned;
  const fromName = fallbackName.trim().slice(0, 2).toUpperCase();
  return fromName || "U";
};

export const validateSettingsProfilePassword = (input: {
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

export const resolveSettingsProfilePasswordErrorMessage = (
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

export interface SettingsProfileNavGroup {
  group: string;
  items: readonly SettingsProfileNavSection[];
}

export const groupSettingsProfileSections = (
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

export const useSettingsProfileControlledState = <T>(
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

export const stripSettingsProfileProps = (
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
