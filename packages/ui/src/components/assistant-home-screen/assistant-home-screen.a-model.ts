import { useCallback, useState } from "react";
import { DEFAULT_DATA_STATE_LABELS } from "../data-state/index.js";
import type {
  AssistantHomeApp,
  AssistantHomeScreenBaseProps,
  AssistantHomeScreenData,
  AssistantHomeScreenLabels,
  AssistantHomeSuggestion,
  AssistantHomeTool,
} from "./assistant-home-screen.types.js";

export const DEFAULT_ASSISTANT_HOME_LABELS: AssistantHomeScreenLabels = {
  ...DEFAULT_DATA_STATE_LABELS,
  promptInputLabel: "输入提示词",
  promptPlaceholder: "描述目标、粘贴上下文或输入问题…",
  sendAction: "发送提示词",
  toolsGroupLabel: "助手工具开关",
  modelSelectorLabel: "选择对话模型",
  modelListLabel: "可用模型列表",
  appsSectionTitle: "已连接应用",
  appsGroupLabel: "已连接应用开关",
  appsEnabledSummary: (enabled, total) => `已启用 ${enabled}/${total}`,
  suggestionsSectionTitle: "推荐提示词",
  allCategories: "全部",
  categoryNavLabel: "推荐提示词分类",
  fillPromptHint: "点击回填",
};

const homeArrayLength = (items?: readonly unknown[]): number => items?.length ?? 0;

export const isAssistantHomeDataEmpty = (data?: AssistantHomeScreenData): boolean => {
  if (!data) return true;
  if (data.greeting?.trim() || data.subtitle?.trim()) return false;
  const total =
    homeArrayLength(data.tools) +
    homeArrayLength(data.models) +
    homeArrayLength(data.apps) +
    homeArrayLength(data.suggestions);
  return total === 0;
};

export const formatHomeCount = (value: number, formatter?: (num: number) => string): string =>
  formatter ? formatter(value) : new Intl.NumberFormat().format(value);

export const getDefaultToolIds = (tools?: readonly AssistantHomeTool[]): readonly string[] =>
  (tools ?? []).filter((tool) => tool.defaultEnabled).map((tool) => tool.id);

export const getDefaultAppIds = (apps?: readonly AssistantHomeApp[]): readonly string[] =>
  (apps ?? []).filter((app) => app.connected).map((app) => app.id);

export const toggleStringId = (list: readonly string[], id: string): readonly string[] =>
  list.includes(id) ? list.filter((item) => item !== id) : [...list, id];

export const extractSuggestionCategories = (
  suggestions: readonly AssistantHomeSuggestion[],
): readonly string[] => {
  const seen = new Set<string>();
  for (const item of suggestions) {
    if (item.category) seen.add(item.category);
  }
  return [...seen];
};

export const useHomeControlledState = <T>(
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

export const stripAssistantHomeProps = (
  props: AssistantHomeScreenBaseProps & { data?: unknown; adapter?: unknown },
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
    shellData: _shd,
    prompt: _pr,
    defaultPrompt: _dpr,
    onPromptChange: _opc,
    selectedModelId: _sm,
    defaultSelectedModelId: _dsm,
    onModelChange: _omc,
    enabledToolIds: _et,
    defaultEnabledToolIds: _det,
    onToggleTool: _ott,
    enabledAppIds: _ea,
    defaultEnabledAppIds: _dea,
    onToggleApp: _ota,
    onSelectSuggestion: _oss,
    onSendPrompt: _osp,
    formatValue: _fv,
    labels: _lb,
    className: _cn,
    style: _sy,
    ...domProps
  } = props;
  return domProps;
};
