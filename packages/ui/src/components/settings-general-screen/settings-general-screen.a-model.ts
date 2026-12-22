import { useCallback, useState } from "react";
import { DEFAULT_DATA_STATE_LABELS } from "../data-state/index.js";
import type {
  SettingsGeneralNavSection,
  SettingsGeneralScreenBaseProps,
  SettingsGeneralScreenData,
  SettingsGeneralScreenLabels,
} from "./settings-general-screen.types.js";

export const DEFAULT_SETTINGS_GENERAL_LABELS: SettingsGeneralScreenLabels = {
  ...DEFAULT_DATA_STATE_LABELS,
  defaultTitle: "工作区通用设置",
  settingsNavLabel: "系统设置分组导航",
  settingsNavHeading: "设置",
  workspaceSectionTitle: "工作区基本信息",
  workspaceSectionDescription: "配置工作区图标字标、显示名称以及成员访问使用的专属地址路径。",
  workspaceFieldsetLegend: "工作区标识与访问地址表单",
  monogramFieldLabel: "图标字标",
  monogramFieldHint: "展示在左侧导航与切换器中的 1 至 2 位字符标识。",
  monogramPlaceholder: "例如：NS",
  workspaceNameFieldLabel: "工作区名称",
  workspaceNameFieldHint: "用于团队切换器、邀请邮件与计费对账单展示。",
  workspaceNamePlaceholder: "输入工作区名称",
  workspaceSlugFieldLabel: "工作区访问地址（Slug）",
  workspaceSlugFieldHint: "仅支持小写字母、数字与连字符，长度 1 至 50 位。",
  workspaceSlugPlaceholder: "nova-studio",
  workspaceUrlPreviewLabel: "访问预览",
  workspaceNameRequiredError: "工作区名称不能为空。",
  workspaceSlugInvalidError: "访问路径仅允许小写字母、数字与非首尾连字符（1–50 位）。",
  saveWorkspaceAction: "保存工作区信息",
  workspaceSavedHint: "工作区信息已保存",
  contextSectionTitle: "企业背景上下文",
  contextSectionDescription:
    "向 AI 助手提供组织业务背景、行业术语、产品定位与协作风格，使全工作区对话更贴合实际场景。",
  contextFieldLabel: "面向 AI 助手的企业背景说明",
  contextFieldPlaceholder: "描述团队所在行业、核心产品、常用缩写术语、输出语言与合规要求…",
  contextUpdatedPrefix: (time) => `最近更新：${time}`,
  contextCharCount: (current, max) => `${current} / ${max} 字`,
  saveContextAction: "保存企业上下文",
  contextSavedHint: "企业上下文已保存",
  dangerSectionTitle: "危险区域",
  dangerSectionDescription:
    "删除工作区后，其下所有对话记录、知识库文档、集成配置与成员关联将被永久清除。",
  deleteWorkspaceTitle: "删除此工作区",
  deleteWorkspaceDescription: "该操作不可撤销，请确认已导出所有必要业务数据后再执行。",
  deleteConfirmInputLabel: "确认工作区名称",
  deleteConfirmHint: (workspaceName) => `请输入完整工作区名称「${workspaceName}」以激活删除按钮。`,
  deleteConfirmPlaceholder: (workspaceName) => `请输入 ${workspaceName}`,
  deleteWorkspaceAction: "删除工作区",
  deletedWorkspaceHint: "已提交工作区删除请求",
};

export const isSettingsGeneralDataEmpty = (data?: SettingsGeneralScreenData): boolean => {
  if (!data) return true;
  return !data.workspace && !data.assistantContext && !data.dangerZone;
};

export const formatSettingsGeneralNumber = (
  value: number,
  formatter?: (num: number) => string,
): string => (formatter ? formatter(value) : new Intl.NumberFormat().format(value));

export const isValidSettingsGeneralSlug = (slug: string): boolean => {
  const trimmed = slug.trim();
  if (trimmed.length === 0 || trimmed.length > 50) return false;
  return /^[a-z0-9](?:[a-z0-9-]{0,48}[a-z0-9])?$/.test(trimmed);
};

export const normalizeSettingsGeneralMonogram = (
  monogram: string,
  fallbackName: string,
): string => {
  const cleaned = monogram.trim().slice(0, 2).toUpperCase();
  if (cleaned.length > 0) return cleaned;
  const fromName = fallbackName.trim().slice(0, 1).toUpperCase();
  return fromName || "W";
};

export interface SettingsGeneralNavGroup {
  group: string;
  items: readonly SettingsGeneralNavSection[];
}

export const groupSettingsGeneralSections = (
  sections: readonly SettingsGeneralNavSection[],
): readonly SettingsGeneralNavGroup[] => {
  const order: string[] = [];
  const buckets = new Map<string, SettingsGeneralNavSection[]>();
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

export const useSettingsGeneralControlledState = <T>(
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

export const stripSettingsGeneralProps = (
  props: SettingsGeneralScreenBaseProps & { data?: unknown; adapter?: unknown },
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
    onSaveWorkspace: _osw,
    onSaveContext: _osc,
    onDeleteWorkspace: _odw,
    formatValue: _fv,
    labels: _lb,
    className: _cn,
    style: _sy,
    ...domProps
  } = props;
  return domProps;
};
