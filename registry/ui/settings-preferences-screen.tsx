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
  Check,
  Code2,
  Cpu,
  ExternalLink,
  FileText,
  Globe,
  LayoutPanelTop,
  Mic,
  Monitor,
  Moon,
  RotateCcw,
  Save,
  Sparkles,
  Sun,
  Terminal,
  Trash2,
  Wrench,
} from "lucide-react";
import { type ComponentProps, useCallback, useId, useMemo, useState } from "react";

export const settingsPreferencesRootVariants = cva(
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

export const settingsPreferencesNavItemVariants = cva(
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

export const settingsPreferencesModelCardVariants = cva(
  "box-border flex w-full min-w-0 cursor-pointer appearance-none items-center justify-between gap-4 border-0 px-4 py-3.5 text-left transition-colors duration-(--ui-duration-fast) outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:-outline-offset-2 focus-visible:outline-ring motion-reduce:transition-none",
  {
    variants: {
      selected: {
        true: "bg-secondary/45 text-foreground",
        false: "bg-card text-foreground hover:bg-secondary/30",
      },
    },
    defaultVariants: { selected: false },
  },
);

export const settingsPreferencesThemeBtnVariants = cva(
  "box-border inline-flex h-6 flex-1 cursor-pointer appearance-none items-center justify-center gap-1.5 whitespace-nowrap rounded-[6px] border-0 px-2.5 text-xs font-medium transition-colors duration-(--ui-duration-fast) outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-1 focus-visible:outline-ring motion-reduce:transition-none",
  {
    variants: {
      active: {
        true: "bg-card text-foreground shadow-[0_0_0_0.5px_var(--ui-border)]",
        false: "bg-transparent text-muted-foreground hover:text-foreground",
      },
    },
    defaultVariants: { active: false },
  },
);

export const settingsPreferencesToolTileVariants = cva(
  "box-border flex w-full min-w-0 items-center justify-between gap-4 px-4 py-3.5 text-left transition-colors duration-(--ui-duration-fast) motion-reduce:transition-none",
  {
    variants: {
      enabled: {
        true: "bg-card text-foreground",
        false: "bg-card text-foreground",
      },
    },
    defaultVariants: { enabled: false },
  },
);

export const settingsPreferencesSwitchTrackVariants = cva(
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

export const settingsPreferencesSwitchThumbVariants = cva(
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

export const settingsPreferencesScrollClass =
  "flex min-h-0 flex-1 flex-col overflow-y-auto bg-card outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:-outline-offset-2 focus-visible:outline-ring";

export const settingsPreferencesCardClass =
  "box-border flex min-w-0 flex-col overflow-hidden rounded-xl bg-card shadow-[0_0_0_0.5px_var(--ui-border)]";

export const settingsPreferencesPrimaryBtnClass =
  "box-border inline-flex h-8 shrink-0 cursor-pointer appearance-none items-center justify-center gap-1.5 rounded-lg border-0 bg-primary px-3 text-xs font-medium text-primary-foreground transition-colors duration-(--ui-duration-fast) outline-none hover:bg-primary/90 focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring disabled:cursor-not-allowed disabled:opacity-50 motion-reduce:transition-none";

export const settingsPreferencesSecondaryBtnClass =
  "box-border inline-flex h-8 shrink-0 cursor-pointer appearance-none items-center justify-center gap-1.5 rounded-lg border-0 bg-card px-3 text-xs font-medium text-foreground shadow-[0_0_0_0.5px_var(--ui-border)] transition-colors duration-(--ui-duration-fast) outline-none hover:bg-secondary/60 focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring disabled:cursor-not-allowed disabled:opacity-50 motion-reduce:transition-none";

export const settingsPreferencesDangerGhostBtnClass =
  "box-border inline-flex h-7 shrink-0 cursor-pointer appearance-none items-center justify-center gap-1.5 rounded-lg border-0 bg-card px-2.5 text-xs font-medium text-destructive shadow-[0_0_0_0.5px_var(--ui-destructive)] transition-colors duration-(--ui-duration-fast) outline-none hover:bg-destructive/10 focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring disabled:cursor-not-allowed disabled:opacity-50 motion-reduce:transition-none";
export type SettingsPreferencesThemeMode = "system" | "light" | "dark";

export type SettingsPreferencesToolIconKey =
  "search" | "code" | "canvas" | "voice" | "files" | "terminal";

export interface SettingsPreferencesNavSection {
  id: string;
  label: string;
  group?: string;
  badge?: string;
  description?: string;
}

export interface SettingsPreferencesModelOption {
  id: string;
  name: string;
  description?: string;
  badge?: string;
  latencyHint?: string;
  isAuto?: boolean;
}

export interface SettingsPreferencesLanguageOption {
  id: string;
  label: string;
  nativeLabel?: string;
  region?: string;
}

export interface SettingsPreferencesToolItem {
  id: string;
  name: string;
  description?: string;
  enabled: boolean;
  category?: string;
  badge?: string;
  iconKey?: SettingsPreferencesToolIconKey;
}

export interface SettingsPreferencesMemoryItem {
  id: string;
  content: string;
  category?: string;
  updatedAt?: string;
  source?: string;
  sourceHref?: string;
}

export interface SettingsPreferencesScreenData {
  title?: string;
  subtitle?: string;
  settingsNavTitle?: string;
  settingsSections?: readonly SettingsPreferencesNavSection[];
  activeSettingsSection?: string;
  models?: readonly SettingsPreferencesModelOption[];
  selectedModelId?: string;
  languages?: readonly SettingsPreferencesLanguageOption[];
  selectedLanguageId?: string;
  themeMode?: SettingsPreferencesThemeMode;
  tools?: readonly SettingsPreferencesToolItem[];
  customInstructions?: string;
  instructionsMaxLength?: number;
  instructionsUpdatedAt?: string;
  memories?: readonly SettingsPreferencesMemoryItem[];
}

export interface SettingsPreferencesScreenLabels extends DataStateLabels {
  defaultTitle: string;
  settingsNavLabel: string;
  settingsNavHeading: string;
  modelSectionTitle: string;
  modelSectionDescription: string;
  modelGroupLabel: string;
  autoRouteBadge: string;
  modelActiveBadge: string;
  appearanceSectionTitle: string;
  appearanceSectionDescription: string;
  languageLabel: string;
  themeGroupLabel: string;
  themeSystem: string;
  themeLight: string;
  themeDark: string;
  toolsSectionTitle: string;
  toolsSectionDescription: string;
  toolsEnabledSummary: (enabled: string, total: string) => string;
  toolEnabledLabel: string;
  toolDisabledLabel: string;
  instructionsSectionTitle: string;
  instructionsSectionDescription: string;
  instructionsPlaceholder: string;
  instructionsAriaLabel: string;
  instructionsCount: (current: string, max: string) => string;
  saveInstructionsAction: string;
  resetInstructionsAction: string;
  instructionsSavedHint: string;
  memoriesSectionTitle: string;
  memoriesSectionDescription: string;
  memoriesCount: (count: string) => string;
  clearMemoriesAction: string;
  deleteMemoryLabel: (content: string) => string;
  memorySourceLinkLabel: string;
  memoriesEmptyTitle: string;
  memoriesEmptyDescription: string;
}

export interface SettingsPreferencesScreenBaseProps
  extends Omit<ComponentProps<"div">, "children">, DataStatusProps {
  shell?: AppShellFrameVariant | false;
  shellData?: AppShellData;
  activeSettingsSection?: string;
  defaultActiveSettingsSection?: string;
  onSelectSettingsSection?: (sectionId: string) => void;
  selectedModelId?: string;
  defaultSelectedModelId?: string;
  onSelectModel?: (modelId: string) => void;
  selectedLanguageId?: string;
  defaultSelectedLanguageId?: string;
  onSelectLanguage?: (languageId: string) => void;
  themeMode?: SettingsPreferencesThemeMode;
  defaultThemeMode?: SettingsPreferencesThemeMode;
  onChangeThemeMode?: (mode: SettingsPreferencesThemeMode) => void;
  onToggleTool?: (toolId: string, enabled: boolean) => void;
  customInstructions?: string;
  defaultCustomInstructions?: string;
  onCustomInstructionsChange?: (instructions: string) => void;
  onSaveInstructions?: (instructions: string) => void;
  onDeleteMemory?: (memoryId: string) => void;
  onClearMemories?: () => void;
  formatValue?: (value: number) => string;
  labels?: Partial<SettingsPreferencesScreenLabels>;
}

export type SettingsPreferencesScreenProps<TSource = SettingsPreferencesScreenData> =
  SettingsPreferencesScreenBaseProps & DataSourceProps<SettingsPreferencesScreenData, TSource>;
const SETTINGS_PREFERENCES_THEME_MODES: readonly SettingsPreferencesThemeMode[] = [
  "system",
  "light",
  "dark",
];

const DEFAULT_SETTINGS_PREFERENCES_LABELS: SettingsPreferencesScreenLabels = {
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

const isSettingsPreferencesDataEmpty = (data?: SettingsPreferencesScreenData): boolean => {
  if (!data) return true;
  const sections = [data.models, data.languages, data.tools, data.memories];
  const hasItems = sections.some((list) => Boolean(list && list.length > 0));
  return !hasItems && !data.customInstructions?.trim();
};

const resolvePrefDefaultSection = (
  preferred: string | undefined,
  model: SettingsPreferencesScreenData,
): string => preferred ?? model.activeSettingsSection ?? model.settingsSections?.[0]?.id ?? "";

const resolvePrefDefaultModel = (
  preferred: string | undefined,
  model: SettingsPreferencesScreenData,
): string => preferred ?? model.selectedModelId ?? model.models?.[0]?.id ?? "";

const resolvePrefDefaultLanguage = (
  preferred: string | undefined,
  model: SettingsPreferencesScreenData,
): string => preferred ?? model.selectedLanguageId ?? model.languages?.[0]?.id ?? "";

const isSafeSettingsPreferencesHref = (href?: string): boolean => {
  if (!href) return false;
  try {
    const parsed = new URL(href.trim());
    return parsed.protocol === "http:" || parsed.protocol === "https:";
  } catch {
    return false;
  }
};

const formatSettingsPreferencesNumber = (
  value: number,
  formatter?: (num: number) => string,
): string => (formatter ? formatter(value) : new Intl.NumberFormat().format(value));

const getSettingsPreferencesThemeLabel = (
  mode: SettingsPreferencesThemeMode,
  labels: SettingsPreferencesScreenLabels,
): string => {
  if (mode === "light") return labels.themeLight;
  if (mode === "dark") return labels.themeDark;
  return labels.themeSystem;
};

interface SettingsPreferencesNavGroup {
  group: string;
  items: readonly SettingsPreferencesNavSection[];
}

const groupSettingsPreferencesSections = (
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

const useSettingsPreferencesControlledState = <T,>(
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

const stripSettingsPreferencesProps = (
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
interface SettingsPreferencesSidebarProps {
  heading?: string;
  sections: readonly SettingsPreferencesNavSection[];
  activeSectionId: string;
  labels: SettingsPreferencesScreenLabels;
  onSelectSection: (sectionId: string) => void;
}

const SettingsPreferencesNavGroupBlock = ({
  group,
  activeSectionId,
  onSelectSection,
}: {
  group: SettingsPreferencesNavGroup;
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
            className={settingsPreferencesNavItemVariants({ active: isActive })}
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

const SettingsPreferencesSidebar = ({
  heading,
  sections,
  activeSectionId,
  labels,
  onSelectSection,
}: SettingsPreferencesSidebarProps) => {
  const navId = useId();
  if (sections.length === 0) return null;
  const groups = groupSettingsPreferencesSections(sections);

  return (
    <div
      data-slot="settings-preferences-sidebar"
      className="box-border flex shrink-0 flex-col gap-3 border-b border-border/50 bg-secondary/25 p-3 @[760px]:border-r @[760px]:border-b-0 @[760px]:p-4"
    >
      <p className="m-0 px-2.5 text-xs font-semibold text-foreground">
        {heading ?? labels.settingsNavHeading}
      </p>
      <nav aria-label={`${labels.settingsNavLabel} (${navId})`} className="flex flex-col gap-3">
        {groups.map((group) => (
          <SettingsPreferencesNavGroupBlock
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

interface SettingsPreferencesHeaderProps {
  title?: string;
  subtitle?: string;
  labels: SettingsPreferencesScreenLabels;
}

const SettingsPreferencesHeader = ({ title, subtitle, labels }: SettingsPreferencesHeaderProps) => (
  <header
    data-slot="settings-preferences-header"
    className="flex flex-col gap-1 border-b border-border/50 pb-5"
  >
    <h2 className="m-0 text-base font-semibold tracking-tight text-foreground">
      {title ?? labels.defaultTitle}
    </h2>
    {subtitle && <p className="m-0 text-xs text-muted-foreground">{subtitle}</p>}
  </header>
);
const renderPrefThemeIcon = (mode: SettingsPreferencesThemeMode) => {
  if (mode === "light") return <Sun className="size-3.5" aria-hidden="true" />;
  if (mode === "dark") return <Moon className="size-3.5" aria-hidden="true" />;
  return <Monitor className="size-3.5" aria-hidden="true" />;
};

const PrefModelStatusBadge = ({
  selected,
  isAuto,
  labels,
}: {
  selected: boolean;
  isAuto?: boolean;
  labels: SettingsPreferencesScreenLabels;
}) => {
  if (selected) {
    return (
      <span className="inline-flex shrink-0 items-center gap-1 rounded-[5px] bg-success/12 px-1.5 py-0.5 text-[11px] font-medium leading-none text-success">
        <Check className="size-3" aria-hidden="true" />
        {labels.modelActiveBadge}
      </span>
    );
  }
  if (!isAuto) return null;
  return (
    <span className="inline-flex shrink-0 items-center rounded-[5px] bg-info/12 px-1.5 py-0.5 text-[11px] font-medium leading-none text-info">
      {labels.autoRouteBadge}
    </span>
  );
};

const SettingsPreferencesModelCard = ({
  model,
  selected,
  labels,
  onSelect,
}: {
  model: SettingsPreferencesModelOption;
  selected: boolean;
  labels: SettingsPreferencesScreenLabels;
  onSelect: () => void;
}) => (
  <button
    type="button"
    data-slot="settings-preferences-model-option"
    data-model-id={model.id}
    aria-pressed={selected}
    onClick={onSelect}
    className={settingsPreferencesModelCardVariants({ selected })}
  >
    <div className="flex min-w-0 flex-1 flex-col gap-1">
      <div className="flex flex-wrap items-center gap-1.5">
        {model.isAuto ? (
          <Sparkles className="size-3.5 shrink-0 text-info" aria-hidden="true" />
        ) : (
          <Cpu className="size-3.5 shrink-0 text-muted-foreground" aria-hidden="true" />
        )}
        <span className="truncate text-[13px] font-medium text-foreground">{model.name}</span>
        {model.badge && (
          <span className="rounded-[5px] bg-secondary px-1.5 py-0.5 text-[10.5px] font-medium leading-none text-muted-foreground">
            {model.badge}
          </span>
        )}
        {model.latencyHint && (
          <span className="font-mono text-[11px] text-muted-foreground">{model.latencyHint}</span>
        )}
      </div>
      {model.description && (
        <p className="m-0 text-xs text-muted-foreground">{model.description}</p>
      )}
    </div>
    <PrefModelStatusBadge selected={selected} isAuto={model.isAuto} labels={labels} />
  </button>
);

interface SettingsPreferencesModelSectionProps {
  models: readonly SettingsPreferencesModelOption[];
  selectedModelId: string;
  labels: SettingsPreferencesScreenLabels;
  onSelectModel: (modelId: string) => void;
}

const SettingsPreferencesModelSection = ({
  models,
  selectedModelId,
  labels,
  onSelectModel,
}: SettingsPreferencesModelSectionProps) => {
  if (models.length === 0) return null;

  return (
    <section
      data-slot="settings-preferences-model-section"
      className="flex min-w-0 flex-col gap-2.5"
    >
      <div className="flex flex-col gap-0.5">
        <h2 className="m-0 text-sm font-semibold text-foreground">{labels.modelSectionTitle}</h2>
        <p className="m-0 text-xs text-muted-foreground">{labels.modelSectionDescription}</p>
      </div>
      <div className={settingsPreferencesCardClass}>
        <fieldset className="m-0 flex flex-col divide-y divide-border/50 border-0 p-0">
          <legend className="sr-only">{labels.modelGroupLabel}</legend>
          {models.map((model) => (
            <SettingsPreferencesModelCard
              key={model.id}
              model={model}
              selected={model.id === selectedModelId}
              labels={labels}
              onSelect={() => onSelectModel(model.id)}
            />
          ))}
        </fieldset>
      </div>
    </section>
  );
};

const PrefLanguageSelectField = ({
  languages,
  selectedLanguageId,
  label,
  onSelectLanguage,
}: {
  languages: readonly SettingsPreferencesLanguageOption[];
  selectedLanguageId: string;
  label: string;
  onSelectLanguage: (languageId: string) => void;
}) => {
  const selectId = useId();
  if (languages.length === 0) return null;

  return (
    <div className="flex flex-wrap items-center justify-between gap-4 px-4 py-3.5">
      <label htmlFor={selectId} className="text-[13px] font-medium text-foreground">
        {label}
      </label>
      <select
        id={selectId}
        value={selectedLanguageId}
        onChange={(event) => onSelectLanguage(event.target.value)}
        className="box-border h-8 min-w-44 cursor-pointer rounded-md border-0 bg-card px-2.5 text-xs font-medium text-foreground shadow-[0_0_0_0.5px_var(--ui-border)] outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-1 focus-visible:outline-ring"
      >
        {languages.map((lang) => (
          <option key={lang.id} value={lang.id}>
            {lang.nativeLabel ? `${lang.label} · ${lang.nativeLabel}` : lang.label}
          </option>
        ))}
      </select>
    </div>
  );
};

const PrefThemeModeField = ({
  themeMode,
  labels,
  onChangeThemeMode,
}: {
  themeMode: SettingsPreferencesThemeMode;
  labels: SettingsPreferencesScreenLabels;
  onChangeThemeMode: (mode: SettingsPreferencesThemeMode) => void;
}) => (
  <div className="flex flex-wrap items-center justify-between gap-4 px-4 py-3.5">
    <span className="text-[13px] font-medium text-foreground">{labels.themeGroupLabel}</span>
    <fieldset
      data-slot="settings-preferences-theme-group"
      className="m-0 inline-flex h-7 items-center gap-0.5 rounded-lg border-0 bg-secondary/60 p-0.5"
    >
      <legend className="sr-only">{labels.themeGroupLabel}</legend>
      {SETTINGS_PREFERENCES_THEME_MODES.map((mode) => {
        const isActive = mode === themeMode;
        return (
          <button
            key={mode}
            type="button"
            aria-pressed={isActive}
            onClick={() => onChangeThemeMode(mode)}
            className={settingsPreferencesThemeBtnVariants({ active: isActive })}
          >
            {renderPrefThemeIcon(mode)}
            <span>{getSettingsPreferencesThemeLabel(mode, labels)}</span>
          </button>
        );
      })}
    </fieldset>
  </div>
);

interface SettingsPreferencesAppearanceSectionProps {
  languages: readonly SettingsPreferencesLanguageOption[];
  selectedLanguageId: string;
  themeMode: SettingsPreferencesThemeMode;
  labels: SettingsPreferencesScreenLabels;
  onSelectLanguage: (languageId: string) => void;
  onChangeThemeMode: (mode: SettingsPreferencesThemeMode) => void;
}

const SettingsPreferencesAppearanceSection = ({
  languages,
  selectedLanguageId,
  themeMode,
  labels,
  onSelectLanguage,
  onChangeThemeMode,
}: SettingsPreferencesAppearanceSectionProps) => (
  <section
    data-slot="settings-preferences-appearance-section"
    className="flex min-w-0 flex-col gap-2.5"
  >
    <div className="flex flex-col gap-0.5">
      <h2 className="m-0 text-sm font-semibold text-foreground">{labels.appearanceSectionTitle}</h2>
      <p className="m-0 text-xs text-muted-foreground">{labels.appearanceSectionDescription}</p>
    </div>
    <div className={cn(settingsPreferencesCardClass, "divide-y divide-border/50")}>
      <PrefLanguageSelectField
        languages={languages}
        selectedLanguageId={selectedLanguageId}
        label={labels.languageLabel}
        onSelectLanguage={onSelectLanguage}
      />
      <PrefThemeModeField
        themeMode={themeMode}
        labels={labels}
        onChangeThemeMode={onChangeThemeMode}
      />
    </div>
  </section>
);
const renderPrefToolIcon = (iconKey?: SettingsPreferencesToolIconKey) => {
  if (iconKey === "search") return <Globe className="size-4" aria-hidden="true" />;
  if (iconKey === "code") return <Code2 className="size-4" aria-hidden="true" />;
  if (iconKey === "canvas") return <LayoutPanelTop className="size-4" aria-hidden="true" />;
  if (iconKey === "voice") return <Mic className="size-4" aria-hidden="true" />;
  if (iconKey === "files") return <FileText className="size-4" aria-hidden="true" />;
  if (iconKey === "terminal") return <Terminal className="size-4" aria-hidden="true" />;
  return <Wrench className="size-4" aria-hidden="true" />;
};

const PrefToolSwitchTile = ({
  tool,
  labels,
  onToggle,
}: {
  tool: SettingsPreferencesToolItem;
  labels: SettingsPreferencesScreenLabels;
  onToggle: () => void;
}) => (
  <div
    data-slot="settings-preferences-tool-tile"
    data-tool-id={tool.id}
    className={settingsPreferencesToolTileVariants({ enabled: tool.enabled })}
  >
    <div className="flex min-w-0 flex-1 items-start gap-3">
      <span className="inline-flex size-8 shrink-0 items-center justify-center rounded-lg bg-secondary/70 text-foreground">
        {renderPrefToolIcon(tool.iconKey)}
      </span>
      <div className="flex min-w-0 flex-col gap-0.5">
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="truncate text-[13px] font-medium text-foreground">{tool.name}</span>
          {tool.badge && (
            <span className="rounded-[5px] bg-secondary px-1.5 py-0.5 text-[10.5px] font-medium leading-none text-muted-foreground">
              {tool.badge}
            </span>
          )}
        </div>
        {tool.description && (
          <p className="m-0 text-xs text-muted-foreground">{tool.description}</p>
        )}
      </div>
    </div>
    <div className="flex shrink-0 items-center gap-2.5">
      <span className="text-[11px] font-medium text-muted-foreground">
        {tool.enabled ? labels.toolEnabledLabel : labels.toolDisabledLabel}
      </span>
      <button
        type="button"
        role="switch"
        aria-checked={tool.enabled}
        aria-label={tool.name}
        onClick={onToggle}
        className={settingsPreferencesSwitchTrackVariants({ checked: tool.enabled })}
      >
        <span className={settingsPreferencesSwitchThumbVariants({ checked: tool.enabled })} />
      </button>
    </div>
  </div>
);

interface SettingsPreferencesToolsSectionProps {
  tools: readonly SettingsPreferencesToolItem[];
  labels: SettingsPreferencesScreenLabels;
  formatValue?: (value: number) => string;
  onToggleTool: (toolId: string, enabled: boolean) => void;
}

const SettingsPreferencesToolsSection = ({
  tools,
  labels,
  formatValue,
  onToggleTool,
}: SettingsPreferencesToolsSectionProps) => {
  if (tools.length === 0) return null;
  const enabledCount = tools.filter((item) => item.enabled).length;

  return (
    <section
      data-slot="settings-preferences-tools-section"
      className="flex min-w-0 flex-col gap-2.5"
    >
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div className="flex flex-col gap-0.5">
          <h2 className="m-0 text-sm font-semibold text-foreground">{labels.toolsSectionTitle}</h2>
          <p className="m-0 text-xs text-muted-foreground">{labels.toolsSectionDescription}</p>
        </div>
        <span className="inline-flex shrink-0 items-center rounded-[5px] bg-secondary px-2 py-0.5 font-mono text-[11px] font-medium leading-none text-muted-foreground">
          {labels.toolsEnabledSummary(
            formatSettingsPreferencesNumber(enabledCount, formatValue),
            formatSettingsPreferencesNumber(tools.length, formatValue),
          )}
        </span>
      </div>
      <div className={cn(settingsPreferencesCardClass, "divide-y divide-border/50")}>
        {tools.map((tool) => (
          <PrefToolSwitchTile
            key={tool.id}
            tool={tool}
            labels={labels}
            onToggle={() => onToggleTool(tool.id, !tool.enabled)}
          />
        ))}
      </div>
    </section>
  );
};
interface SettingsPreferencesInstructionsSectionProps {
  value: string;
  dirty: boolean;
  saved: boolean;
  maxLength: number;
  updatedAt?: string;
  labels: SettingsPreferencesScreenLabels;
  formatValue?: (value: number) => string;
  onChange: (value: string) => void;
  onSave: () => void;
  onReset: () => void;
}

const PrefInstructionsFooter = ({
  dirty,
  saved,
  updatedAt,
  labels,
  onReset,
  onSave,
}: {
  dirty: boolean;
  saved: boolean;
  updatedAt?: string;
  labels: SettingsPreferencesScreenLabels;
  onReset: () => void;
  onSave: () => void;
}) => (
  <div className="flex flex-wrap items-center justify-between gap-2 pt-0.5">
    <div className="flex items-center gap-2 text-xs text-muted-foreground">
      {saved && !dirty ? (
        <span className="inline-flex items-center gap-1 text-success">
          <Check className="size-3.5" aria-hidden="true" />
          {labels.instructionsSavedHint}
        </span>
      ) : (
        updatedAt && <span>{updatedAt}</span>
      )}
    </div>
    <div className="flex items-center gap-2">
      <button
        type="button"
        disabled={!dirty}
        onClick={onReset}
        className={settingsPreferencesSecondaryBtnClass}
      >
        <RotateCcw className="size-3.5" aria-hidden="true" />
        {labels.resetInstructionsAction}
      </button>
      <button
        type="button"
        data-slot="settings-preferences-save-instructions"
        onClick={onSave}
        className={settingsPreferencesPrimaryBtnClass}
      >
        <Save className="size-3.5" aria-hidden="true" />
        {labels.saveInstructionsAction}
      </button>
    </div>
  </div>
);

const PrefInstructionsHeader = ({
  textareaId,
  countText,
  labels,
}: {
  textareaId: string;
  countText: string;
  labels: SettingsPreferencesScreenLabels;
}) => (
  <div className="flex flex-wrap items-start justify-between gap-2">
    <div className="flex flex-col gap-0.5">
      <label htmlFor={textareaId} className="text-sm font-semibold text-foreground">
        {labels.instructionsSectionTitle}
      </label>
      <p className="m-0 text-xs text-muted-foreground">{labels.instructionsSectionDescription}</p>
    </div>
    <span className="font-mono text-[11px] text-muted-foreground">{countText}</span>
  </div>
);

const SettingsPreferencesInstructionsSection = ({
  value,
  dirty,
  saved,
  maxLength,
  updatedAt,
  labels,
  formatValue,
  onChange,
  onSave,
  onReset,
}: SettingsPreferencesInstructionsSectionProps) => {
  const textareaId = useId();
  const countText = labels.instructionsCount(
    formatSettingsPreferencesNumber(value.length, formatValue),
    formatSettingsPreferencesNumber(maxLength, formatValue),
  );

  return (
    <section
      data-slot="settings-preferences-instructions-section"
      className="flex min-w-0 flex-col gap-2.5"
    >
      <PrefInstructionsHeader textareaId={textareaId} countText={countText} labels={labels} />
      <div className={cn(settingsPreferencesCardClass, "gap-3 p-4")}>
        <textarea
          id={textareaId}
          rows={4}
          maxLength={maxLength}
          value={value}
          aria-label={labels.instructionsAriaLabel}
          placeholder={labels.instructionsPlaceholder}
          onChange={(event) => onChange(event.target.value)}
          className="box-border min-h-24 w-full resize-y rounded-lg border-0 bg-card p-3 text-xs leading-relaxed text-foreground shadow-[0_0_0_0.5px_var(--ui-border)] outline-none placeholder:text-muted-foreground focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-1 focus-visible:outline-ring"
        />
        <PrefInstructionsFooter
          dirty={dirty}
          saved={saved}
          updatedAt={updatedAt}
          labels={labels}
          onReset={onReset}
          onSave={onSave}
        />
      </div>
    </section>
  );
};

const SettingsPreferencesMemoryRow = ({
  item,
  labels,
  onDelete,
}: {
  item: SettingsPreferencesMemoryItem;
  labels: SettingsPreferencesScreenLabels;
  onDelete: () => void;
}) => {
  const safeHref = isSafeSettingsPreferencesHref(item.sourceHref) ? item.sourceHref : undefined;

  return (
    <li
      data-slot="settings-preferences-memory-item"
      data-memory-id={item.id}
      className="flex items-start justify-between gap-4 px-4 py-3.5"
    >
      <div className="flex min-w-0 flex-1 flex-col gap-1">
        <p className="m-0 text-xs leading-relaxed text-foreground">{item.content}</p>
        <div className="flex flex-wrap items-center gap-2 text-[11px] text-muted-foreground">
          {item.category && (
            <span className="rounded-[5px] bg-secondary px-1.5 py-0.5 font-medium leading-none text-foreground">
              {item.category}
            </span>
          )}
          {item.updatedAt && <span>{item.updatedAt}</span>}
          {item.source && !safeHref && <span>{item.source}</span>}
          {safeHref && (
            <a
              href={safeHref}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 text-info underline-offset-2 hover:underline focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring"
            >
              <span>{item.source ?? labels.memorySourceLinkLabel}</span>
              <ExternalLink className="size-3" aria-hidden="true" />
            </a>
          )}
        </div>
      </div>
      <button
        type="button"
        aria-label={labels.deleteMemoryLabel(item.content)}
        onClick={onDelete}
        className="box-border inline-flex size-7 shrink-0 cursor-pointer appearance-none items-center justify-center rounded-md border-0 bg-transparent text-muted-foreground transition-colors duration-(--ui-duration-fast) outline-none hover:bg-destructive/10 hover:text-destructive focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring motion-reduce:transition-none"
      >
        <Trash2 className="size-3.5" aria-hidden="true" />
      </button>
    </li>
  );
};

const PrefMemoriesHeader = ({
  count,
  labels,
  formatValue,
  onClearMemories,
}: {
  count: number;
  labels: SettingsPreferencesScreenLabels;
  formatValue?: (value: number) => string;
  onClearMemories: () => void;
}) => (
  <div className="flex flex-wrap items-start justify-between gap-2">
    <div className="flex flex-col gap-0.5">
      <div className="flex flex-wrap items-center gap-2">
        <h2 className="m-0 text-sm font-semibold text-foreground">{labels.memoriesSectionTitle}</h2>
        <span className="rounded-[5px] bg-secondary px-1.5 py-0.5 font-mono text-[11px] font-medium leading-none text-muted-foreground">
          {labels.memoriesCount(formatSettingsPreferencesNumber(count, formatValue))}
        </span>
      </div>
      <p className="m-0 text-xs text-muted-foreground">{labels.memoriesSectionDescription}</p>
    </div>
    {count > 0 && (
      <button
        type="button"
        data-slot="settings-preferences-clear-memories"
        onClick={onClearMemories}
        className={settingsPreferencesDangerGhostBtnClass}
      >
        <Trash2 className="size-3.5" aria-hidden="true" />
        {labels.clearMemoriesAction}
      </button>
    )}
  </div>
);

interface SettingsPreferencesMemoriesSectionProps {
  memories: readonly SettingsPreferencesMemoryItem[];
  labels: SettingsPreferencesScreenLabels;
  formatValue?: (value: number) => string;
  onDeleteMemory: (memoryId: string) => void;
  onClearMemories: () => void;
}

const SettingsPreferencesMemoriesSection = ({
  memories,
  labels,
  formatValue,
  onDeleteMemory,
  onClearMemories,
}: SettingsPreferencesMemoriesSectionProps) => (
  <section
    data-slot="settings-preferences-memories-section"
    className="flex min-w-0 flex-col gap-2.5"
  >
    <PrefMemoriesHeader
      count={memories.length}
      labels={labels}
      formatValue={formatValue}
      onClearMemories={onClearMemories}
    />
    <div className={settingsPreferencesCardClass}>
      {memories.length === 0 ? (
        <div className="p-3">
          <div className="rounded-[10px] bg-secondary/45 px-4 py-4 text-center">
            <p className="m-0 text-xs font-medium text-foreground">{labels.memoriesEmptyTitle}</p>
            <p className="m-0 mt-1 text-xs text-muted-foreground">
              {labels.memoriesEmptyDescription}
            </p>
          </div>
        </div>
      ) : (
        <ul className="m-0 flex list-none flex-col divide-y divide-border/50 p-0">
          {memories.map((item) => (
            <SettingsPreferencesMemoryRow
              key={item.id}
              item={item}
              labels={labels}
              onDelete={() => onDeleteMemory(item.id)}
            />
          ))}
        </ul>
      )}
    </div>
  </section>
);
const usePreferencesInteractiveCollections = (
  model: SettingsPreferencesScreenData,
  onToggleTool?: (toolId: string, enabled: boolean) => void,
  onDeleteMemory?: (memoryId: string) => void,
  onClearMemories?: () => void,
) => {
  const [toolOverrides, setToolOverrides] = useState<ReadonlyMap<string, boolean>>(() => new Map());
  const [removedMemoryIds, setRemovedMemoryIds] = useState<readonly string[]>([]);
  const [clearedMemories, setClearedMemories] = useState(false);

  const tools = useMemo(
    () =>
      (model.tools ?? []).map((tool) => ({
        ...tool,
        enabled: toolOverrides.has(tool.id) ? Boolean(toolOverrides.get(tool.id)) : tool.enabled,
      })),
    [model.tools, toolOverrides],
  );
  const memories = useMemo(() => {
    if (clearedMemories) return [];
    const removedSet = new Set(removedMemoryIds);
    return (model.memories ?? []).filter((item) => !removedSet.has(item.id));
  }, [model.memories, removedMemoryIds, clearedMemories]);

  const handleToggleTool = (toolId: string, enabled: boolean) => {
    setToolOverrides((prev) => new Map(prev).set(toolId, enabled));
    onToggleTool?.(toolId, enabled);
  };
  const handleDeleteMemory = (memoryId: string) => {
    setRemovedMemoryIds((prev) => (prev.includes(memoryId) ? prev : [...prev, memoryId]));
    onDeleteMemory?.(memoryId);
  };
  const handleClearMemories = () => {
    setClearedMemories(true);
    onClearMemories?.();
  };

  return { tools, memories, handleToggleTool, handleDeleteMemory, handleClearMemories };
};

const usePreferencesInstructionsState = (
  controlled: string | undefined,
  initialValue: string,
  onChange?: (instructions: string) => void,
  onSave?: (instructions: string) => void,
) => {
  const [value, setValue] = useSettingsPreferencesControlledState(
    controlled,
    initialValue,
    onChange,
  );
  const [snapshot, setSnapshot] = useState(initialValue);
  const [saved, setSaved] = useState(false);

  const handleChange = (next: string) => {
    setValue(next);
    setSaved(false);
  };
  const handleSave = () => {
    setSnapshot(value);
    setSaved(true);
    onSave?.(value);
  };
  const handleReset = () => {
    setValue(snapshot);
    setSaved(false);
  };

  return { value, dirty: value !== snapshot, saved, handleChange, handleSave, handleReset };
};

const usePreferencesSelectionState = <TSource,>(
  props: SettingsPreferencesScreenProps<TSource>,
  model: SettingsPreferencesScreenData,
) => {
  const [activeSection, setActiveSection] = useSettingsPreferencesControlledState(
    props.activeSettingsSection,
    resolvePrefDefaultSection(props.defaultActiveSettingsSection, model),
    props.onSelectSettingsSection,
  );
  const [selectedModelId, setSelectedModelId] = useSettingsPreferencesControlledState(
    props.selectedModelId,
    resolvePrefDefaultModel(props.defaultSelectedModelId, model),
    props.onSelectModel,
  );
  const [selectedLanguageId, setSelectedLanguageId] = useSettingsPreferencesControlledState(
    props.selectedLanguageId,
    resolvePrefDefaultLanguage(props.defaultSelectedLanguageId, model),
    props.onSelectLanguage,
  );
  const [themeMode, setThemeMode] = useSettingsPreferencesControlledState(
    props.themeMode,
    props.defaultThemeMode ?? model.themeMode ?? "system",
    props.onChangeThemeMode,
  );
  return {
    activeSection,
    setActiveSection,
    selectedModelId,
    setSelectedModelId,
    selectedLanguageId,
    setSelectedLanguageId,
    themeMode,
    setThemeMode,
  };
};

const useSettingsPreferencesState = <TSource,>(props: SettingsPreferencesScreenProps<TSource>) => {
  const adapted = useAdaptedData<SettingsPreferencesScreenData, TSource>(props);
  const model = useMemo<SettingsPreferencesScreenData>(() => adapted ?? {}, [adapted]);
  const labels = useMemo<SettingsPreferencesScreenLabels>(
    () => ({ ...DEFAULT_SETTINGS_PREFERENCES_LABELS, ...props.labels }),
    [props.labels],
  );
  const sections = useMemo(() => model.settingsSections ?? [], [model.settingsSections]);
  const selection = usePreferencesSelectionState(props, model);
  const instructions = usePreferencesInstructionsState(
    props.customInstructions,
    props.defaultCustomInstructions ?? model.customInstructions ?? "",
    props.onCustomInstructionsChange,
    props.onSaveInstructions,
  );
  const collections = usePreferencesInteractiveCollections(
    model,
    props.onToggleTool,
    props.onDeleteMemory,
    props.onClearMemories,
  );
  return {
    model,
    labels,
    sections,
    ...selection,
    instructions,
    collections,
    resolvedStatus: resolveDataStatus(props.status, isSettingsPreferencesDataEmpty(adapted)),
  };
};

const SettingsPreferencesMainSections = ({
  state,
  formatValue,
}: {
  state: ReturnType<typeof useSettingsPreferencesState>;
  formatValue?: (value: number) => string;
}) => (
  <>
    <SettingsPreferencesModelSection
      models={state.model.models ?? []}
      selectedModelId={state.selectedModelId}
      labels={state.labels}
      onSelectModel={state.setSelectedModelId}
    />
    <SettingsPreferencesAppearanceSection
      languages={state.model.languages ?? []}
      selectedLanguageId={state.selectedLanguageId}
      themeMode={state.themeMode}
      labels={state.labels}
      onSelectLanguage={state.setSelectedLanguageId}
      onChangeThemeMode={state.setThemeMode}
    />
    <SettingsPreferencesToolsSection
      tools={state.collections.tools}
      labels={state.labels}
      formatValue={formatValue}
      onToggleTool={state.collections.handleToggleTool}
    />
    <SettingsPreferencesInstructionsSection
      value={state.instructions.value}
      dirty={state.instructions.dirty}
      saved={state.instructions.saved}
      maxLength={state.model.instructionsMaxLength ?? 1200}
      updatedAt={state.model.instructionsUpdatedAt}
      labels={state.labels}
      formatValue={formatValue}
      onChange={state.instructions.handleChange}
      onSave={state.instructions.handleSave}
      onReset={state.instructions.handleReset}
    />
    <SettingsPreferencesMemoriesSection
      memories={state.collections.memories}
      labels={state.labels}
      formatValue={formatValue}
      onDeleteMemory={state.collections.handleDeleteMemory}
      onClearMemories={state.collections.handleClearMemories}
    />
  </>
);

const SettingsPreferencesContent = ({
  state,
  formatValue,
}: {
  state: ReturnType<typeof useSettingsPreferencesState>;
  formatValue?: (value: number) => string;
}) => (
  <div
    className={cn(
      "grid min-h-0 flex-1 grid-cols-1",
      state.sections.length > 0 && "@[760px]:grid-cols-[220px_minmax(0,1fr)]",
    )}
  >
    <SettingsPreferencesSidebar
      heading={state.model.settingsNavTitle}
      sections={state.sections}
      activeSectionId={state.activeSection}
      labels={state.labels}
      onSelectSection={state.setActiveSection}
    />
    <div
      // oxlint-disable-next-line jsx-a11y/no-noninteractive-tabindex
      tabIndex={0}
      className={settingsPreferencesScrollClass}
    >
      <div className="mx-auto flex w-full max-w-[760px] flex-col gap-7 px-6 py-8">
        <SettingsPreferencesHeader
          title={state.model.title}
          subtitle={state.model.subtitle}
          labels={state.labels}
        />
        <SettingsPreferencesMainSections state={state} formatValue={formatValue} />
      </div>
    </div>
  </div>
);

export const SettingsPreferencesScreen = <TSource = SettingsPreferencesScreenData,>(
  props: SettingsPreferencesScreenProps<TSource>,
) => {
  const state = useSettingsPreferencesState(props);
  const inShell = Boolean(props.shell);
  const domProps = stripSettingsPreferencesProps(props);

  const screenNode = (
    <div
      {...(inShell ? {} : domProps)}
      data-slot="settings-preferences-screen"
      className={cn(settingsPreferencesRootVariants({ inShell }), !inShell && props.className)}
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
        <SettingsPreferencesContent state={state} formatValue={props.formatValue} />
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
