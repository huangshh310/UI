import { useCallback, useState } from "react";
import { DEFAULT_DATA_STATE_LABELS } from "../data-state/index.js";
import type {
  SettingsPrivacyNavSection,
  SettingsPrivacyScreenBaseProps,
  SettingsPrivacyScreenData,
  SettingsPrivacyScreenLabels,
} from "./settings-privacy-screen.types.js";

export const DEFAULT_SETTINGS_PRIVACY_LABELS: SettingsPrivacyScreenLabels = {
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

export const isSettingsPrivacyDataEmpty = (data?: SettingsPrivacyScreenData): boolean => {
  if (!data) return true;
  const counts = [
    data.preferences?.length ?? 0,
    data.sessions?.length ?? 0,
    data.sharedChats?.length ?? 0,
  ];
  return counts.every((count) => count === 0) && !data.dangerZone;
};

export const isSafeSettingsPrivacyHref = (href?: string): boolean => {
  if (!href) return false;
  try {
    const parsed = new URL(href.trim());
    return parsed.protocol === "http:" || parsed.protocol === "https:";
  } catch {
    return false;
  }
};

export const formatSettingsPrivacyNumber = (
  value: number,
  formatter?: (num: number) => string,
): string => (formatter ? formatter(value) : new Intl.NumberFormat().format(value));

export interface SettingsPrivacyNavGroup {
  group: string;
  items: readonly SettingsPrivacyNavSection[];
}

export const groupSettingsPrivacySections = (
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

export const useSettingsPrivacyControlledState = <T>(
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

export const stripSettingsPrivacyProps = (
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
