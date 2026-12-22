import { useCallback, useState } from "react";
import { DEFAULT_DATA_STATE_LABELS } from "../data-state/index.js";
import type {
  SettingsPreferencesNavSection,
  SettingsPreferencesScreenBaseProps,
  SettingsPreferencesScreenData,
  SettingsPreferencesScreenLabels,
  SettingsPreferencesThemeMode,
} from "./settings-preferences-screen.types.js";

export const SETTINGS_PREFERENCES_THEME_MODES: readonly SettingsPreferencesThemeMode[] = [
  "system",
  "light",
  "dark",
];

export const DEFAULT_SETTINGS_PREFERENCES_LABELS: SettingsPreferencesScreenLabels = {
  ...DEFAULT_DATA_STATE_LABELS,
  defaultTitle: "个人偏好设置",
  settingsNavLabel: "系统设置分组导航",
  settingsNavHeading: "设置",
  modelSectionTitle: "默认对话模型",
  modelSectionDescription: "指定新对话默认调用的推理模型，或交由 Auto 根据任务复杂度自动路由。",
  modelGroupLabel: "默认模型列表",
  autoRouteBadge: "自动路由",
  modelActiveBadge: "当前默认",
  appearanceSectionTitle: "语言与外观主题",
  appearanceSectionDescription: "配置工作台界面显示语言与明暗配色模式。",
  languageLabel: "界面语言",
  themeGroupLabel: "外观主题模式",
  themeSystem: "跟随系统",
  themeLight: "浅色",
  themeDark: "深色",
  toolsSectionTitle: "对话工具能力",
  toolsSectionDescription: "控制新建对话默认启用的扩展工具，随时可按需开启或关闭。",
  toolsEnabledSummary: (enabled, total) => `已启用 ${enabled} / ${total}`,
  toolEnabledLabel: "已开启",
  toolDisabledLabel: "已关闭",
  instructionsSectionTitle: "自定义系统指令",
  instructionsSectionDescription: "向助手提供长期有效的角色背景、输出格式偏好与协作规范。",
  instructionsPlaceholder: "输入希望助手在每次对话中遵守的风格、格式或背景约束…",
  instructionsAriaLabel: "自定义系统指令内容",
  instructionsCount: (current, max) => `${current} / ${max} 字`,
  saveInstructionsAction: "保存指令",
  resetInstructionsAction: "还原",
  instructionsSavedHint: "系统指令已保存",
  memoriesSectionTitle: "助手记忆条目",
  memoriesSectionDescription: "查看助手在历史协作中沉淀的个人偏好事实，可按需删除或全部清空。",
  memoriesCount: (count) => `共 ${count} 条记忆`,
  clearMemoriesAction: "清空全部记忆",
  deleteMemoryLabel: (content) => `删除记忆：${content}`,
  memorySourceLinkLabel: "来源",
  memoriesEmptyTitle: "当前没有已保存的个人记忆",
  memoriesEmptyDescription: "后续对话中确认记住的偏好与背景信息会显示在这里。",
};

export const isSettingsPreferencesDataEmpty = (data?: SettingsPreferencesScreenData): boolean => {
  if (!data) return true;
  const sections = [data.models, data.languages, data.tools, data.memories];
  const hasItems = sections.some((list) => Boolean(list && list.length > 0));
  return !hasItems && !data.customInstructions?.trim();
};

export const resolvePrefDefaultSection = (
  preferred: string | undefined,
  model: SettingsPreferencesScreenData,
): string => preferred ?? model.activeSettingsSection ?? model.settingsSections?.[0]?.id ?? "";

export const resolvePrefDefaultModel = (
  preferred: string | undefined,
  model: SettingsPreferencesScreenData,
): string => preferred ?? model.selectedModelId ?? model.models?.[0]?.id ?? "";

export const resolvePrefDefaultLanguage = (
  preferred: string | undefined,
  model: SettingsPreferencesScreenData,
): string => preferred ?? model.selectedLanguageId ?? model.languages?.[0]?.id ?? "";

export const isSafeSettingsPreferencesHref = (href?: string): boolean => {
  if (!href) return false;
  try {
    const parsed = new URL(href.trim());
    return parsed.protocol === "http:" || parsed.protocol === "https:";
  } catch {
    return false;
  }
};

export const formatSettingsPreferencesNumber = (
  value: number,
  formatter?: (num: number) => string,
): string => (formatter ? formatter(value) : new Intl.NumberFormat().format(value));

export const getSettingsPreferencesThemeLabel = (
  mode: SettingsPreferencesThemeMode,
  labels: SettingsPreferencesScreenLabels,
): string => {
  if (mode === "light") return labels.themeLight;
  if (mode === "dark") return labels.themeDark;
  return labels.themeSystem;
};

export interface SettingsPreferencesNavGroup {
  group: string;
  items: readonly SettingsPreferencesNavSection[];
}

export const groupSettingsPreferencesSections = (
  sections: readonly SettingsPreferencesNavSection[],
): readonly SettingsPreferencesNavGroup[] => {
  const order: string[] = [];
  const buckets = new Map<string, SettingsPreferencesNavSection[]>();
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

export const useSettingsPreferencesControlledState = <T>(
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

export const stripSettingsPreferencesProps = (
  props: SettingsPreferencesScreenBaseProps & { data?: unknown; adapter?: unknown },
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
    selectedModelId: _smi,
    defaultSelectedModelId: _dsmi,
    onSelectModel: _osm,
    selectedLanguageId: _sli,
    defaultSelectedLanguageId: _dsli,
    onSelectLanguage: _osl,
    themeMode: _tm,
    defaultThemeMode: _dtm,
    onChangeThemeMode: _octm,
    onToggleTool: _ott,
    customInstructions: _ci,
    defaultCustomInstructions: _dci,
    onCustomInstructionsChange: _ocic,
    onSaveInstructions: _osi,
    onDeleteMemory: _odm,
    onClearMemories: _ocm,
    formatValue: _fv,
    labels: _lb,
    className: _cn,
    style: _sy,
    ...domProps
  } = props;
  return domProps;
};
