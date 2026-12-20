"use client";

/**
 * ModelSelector 状态管理、多供应商过滤、1-9 数字快捷键监听与 UI 配置归一化。
 */
import { useEffect, useMemo, useState } from "react";
import { DEFAULT_DATA_STATE_LABELS } from "../data-state/index.js";
import { DEFAULT_EFFORT_LEVELS } from "./model-selector-effort-canvas.js";
import { extractProviders } from "./model-selector-providers.js";
import type {
  ModelOption,
  ModelSelectorBaseProps,
  ModelSelectorLabels,
  ReasoningEffort,
} from "./model-selector.types.js";

const IGNORED_TAGS = new Set(["INPUT", "TEXTAREA", "SELECT"]);

export const DEFAULT_MODEL_SELECTOR_LABELS: ModelSelectorLabels = {
  ...DEFAULT_DATA_STATE_LABELS,
  empty: "暂无可用模型",
  triggerPrefix: "选择模型：",
  placeholder: "选择模型",
  searchAria: "搜索模型",
  searchPlaceholder: "搜索模型、供应商或能力…",
  clearSearch: "清空搜索",
  providerFilter: "按供应商筛选",
  allProviders: "全部",
  otherProvider: "其他模型",
  modelList: "可用模型列表",
  groupedModelList: "按供应商分组的可用模型",
  noMatches: "没有匹配的模型",
  effortTitle: "推理深度",
  effortHelpAria: "关于推理深度",
  effortHelpText: "模型在回答前的思考时长，档位越高推理越深入，但响应耗时相应增加。",
  effortFaster: "更快",
  effortStronger: "更强",
  effortFixed: "固定直答",
  effortRecommended: "推荐",
  thinking: "深度思考",
  webSearch: "联网检索",
};

const filterModels = (models: readonly ModelOption[], provider: string, query: string) => {
  const byProvider = provider === "all" ? models : models.filter((m) => m.provider === provider);
  const kw = query.trim().toLowerCase();
  if (!kw) return byProvider;
  return byProvider.filter((m) =>
    `${m.name} ${m.provider ?? ""} ${m.description ?? ""} ${(m.capabilities ?? []).join(" ")}`
      .toLowerCase()
      .includes(kw),
  );
};

const isShortcutTarget = (event: KeyboardEvent) => {
  if (event.metaKey || event.ctrlKey || event.altKey) return false;
  const target = event.target as HTMLElement | null;
  if (!target) return event.key >= "1" && event.key <= "9";
  if (target.isContentEditable || IGNORED_TAGS.has(target.tagName)) return false;
  return event.key >= "1" && event.key <= "9";
};

export const orderGroupedModels = (
  models: readonly ModelOption[],
  otherLabel: string,
): ModelOption[] => {
  const map = new Map<string, ModelOption[]>();
  for (const item of models) {
    const key = item.provider ?? otherLabel;
    const list = map.get(key) ?? [];
    list.push(item);
    map.set(key, list);
  }
  return Array.from(map.values()).flat();
};

export const useShortcutListener = (
  enabled: boolean,
  filtered: readonly ModelOption[],
  onPick: (id: string) => void,
) => {
  useEffect(() => {
    if (!enabled) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (!isShortcutTarget(event)) return;
      const target = filtered[Number(event.key) - 1];
      if (!target) return;
      event.preventDefault();
      onPick(target.id);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [enabled, filtered, onPick]);
};

function useControlled<T>(controlled: T | undefined, fallback: T) {
  const [inner, setInner] = useState<T>(fallback);
  return [
    controlled ?? inner,
    (next: T) => {
      if (controlled === undefined) setInner(next);
    },
  ] as const;
}

const resolveNextThinking = (models: readonly ModelOption[], id: string, current: boolean) =>
  models.find((item) => item.id === id)?.supportsReasoning === false ? false : current;

const useSelectorValues = (props: ModelSelectorBaseProps, models: readonly ModelOption[]) => {
  const [rawId, setInnerModel] = useControlled(
    props.modelId,
    props.defaultModelId ?? models[0]?.id ?? "",
  );
  const [effort, setInnerEffort] = useControlled<ReasoningEffort>(
    props.effort,
    props.defaultEffort ?? "balanced",
  );
  const [extendedThinking, setInnerThinking] = useControlled(
    props.extendedThinking,
    props.defaultExtendedThinking ?? true,
  );
  const [webSearch, setInnerWeb] = useControlled(props.webSearch, props.defaultWebSearch ?? false);
  const currentModel = models.find((m) => m.id === rawId) ?? models[0];
  const modelId = currentModel?.id ?? rawId;
  const emit = (mId: string, e: ReasoningEffort, th: boolean, w: boolean) =>
    props.onValueChange?.({
      modelId: mId,
      provider: models.find((i) => i.id === mId)?.provider,
      effort: e,
      extendedThinking: th,
      webSearch: w,
    });

  return {
    modelId,
    currentModel,
    effort,
    extendedThinking,
    webSearch,
    setModel: (next: string) => {
      const nextThinking = resolveNextThinking(models, next, extendedThinking);
      setInnerModel(next);
      if (nextThinking !== extendedThinking) setInnerThinking(nextThinking);
      emit(next, effort, nextThinking, webSearch);
    },
    setEffort: (next: ReasoningEffort) => {
      setInnerEffort(next);
      emit(modelId, next, extendedThinking, webSearch);
    },
    toggleThinking: () => {
      setInnerThinking(!extendedThinking);
      emit(modelId, effort, !extendedThinking, webSearch);
    },
    toggleWeb: () => {
      setInnerWeb(!webSearch);
      emit(modelId, effort, extendedThinking, !webSearch);
    },
  };
};

export const useSelectorState = (props: ModelSelectorBaseProps, models: readonly ModelOption[]) => {
  const [open, setInnerOpen] = useControlled(props.open, props.defaultOpen ?? false);
  const [query, setQuery] = useState("");
  const [activeProvider, setActiveProvider] = useState("all");
  const v = useSelectorValues(props, models);
  const providers = useMemo(() => extractProviders(models), [models]);
  const filtered = useMemo(
    () => filterModels(models, activeProvider, query),
    [models, activeProvider, query],
  );

  const handleOpenChange = (next: boolean) => {
    setInnerOpen(next);
    props.onOpenChange?.(next);
    if (!next) setQuery("");
  };

  return {
    ...v,
    open,
    query,
    setQuery,
    activeProvider,
    setActiveProvider,
    providers,
    filtered,
    handleOpenChange,
    selectModel: (nextModel: string, closeOnPick: boolean) => {
      v.setModel(nextModel);
      if (closeOnPick) handleOpenChange(false);
    },
  };
};

const resolveTriggerUi = (p: ModelSelectorBaseProps) => ({
  variant: p.variant ?? "pill",
  size: p.size ?? "md",
  align: p.align ?? "start",
  side: p.side ?? "bottom",
});

const resolveFeatureUi = (p: ModelSelectorBaseProps) => ({
  showProviderTabs: p.showProviderTabs ?? true,
  groupByProvider: p.groupByProvider ?? false,
  showEffort: p.showEffortSlider ?? p.showEffortToggle ?? true,
  showThinking: p.showThinkingToggle ?? true,
  showWebSearch: p.showWebSearchToggle ?? false,
  searchable: p.searchable ?? true,
  enableShortcuts: p.enableShortcuts ?? true,
});

export const resolveSelectorUi = (p: ModelSelectorBaseProps, labels: ModelSelectorLabels) => ({
  ...resolveTriggerUi(p),
  ...resolveFeatureUi(p),
  effortLevels: p.effortLevels ?? DEFAULT_EFFORT_LEVELS,
  recommendedEffort: p.recommendedEffort ?? "balanced",
  effortHelpText: p.effortHelpText ?? labels.effortHelpText,
  thinkingLabel: p.thinkingLabel ?? labels.thinking,
  labels,
});
