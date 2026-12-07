"use client";

/**
 * ModelSelector 状态管理、多供应商过滤、1-9 数字快捷键监听与 UI 配置归一化。
 */
import { useEffect, useState } from "react";
import { DEFAULT_EFFORT_LEVELS } from "./model-selector-effort-canvas.js";
import { DEFAULT_MODELS, extractProviders } from "./model-selector-providers.js";
import type { ModelOption, ModelSelectorProps, ReasoningEffort } from "./model-selector.types.js";

const DEFAULT_HELP_TEXT = "模型在回答前的思考时长，档位越高推理越深入，但响应耗时相应增加。";
const IGNORED_TAGS = new Set(["INPUT", "TEXTAREA", "SELECT"]);

const filterModels = (models: ModelOption[], provider: string, query: string) => {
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

export const orderGroupedModels = (models: ModelOption[]): ModelOption[] => {
  const map = new Map<string, ModelOption[]>();
  for (const item of models) {
    const key = item.provider ?? "其他模型";
    const list = map.get(key) ?? [];
    list.push(item);
    map.set(key, list);
  }
  return Array.from(map.values()).flat();
};

export const useShortcutListener = (
  enabled: boolean,
  filtered: ModelOption[],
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

const resolveNextThinking = (models: ModelOption[], id: string, current: boolean) =>
  models.find((item) => item.id === id)?.supportsReasoning === false ? false : current;

const useSelectorValues = (props: ModelSelectorProps, models: ModelOption[]) => {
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

export const useSelectorState = (props: ModelSelectorProps) => {
  const models = props.models ?? DEFAULT_MODELS;
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [activeProvider, setActiveProvider] = useState("all");
  const v = useSelectorValues(props, models);

  return {
    ...v,
    open,
    query,
    setQuery,
    activeProvider,
    setActiveProvider,
    providers: extractProviders(models),
    filtered: filterModels(models, activeProvider, query),
    handleOpenChange: (next: boolean) => {
      setOpen(next);
      if (!next) setQuery("");
    },
    selectModel: (nextModel: string, closeOnPick: boolean) => {
      v.setModel(nextModel);
      if (closeOnPick) {
        setOpen(false);
        setQuery("");
      }
    },
  };
};

const resolveTriggerUi = (p: ModelSelectorProps) => ({
  variant: p.variant ?? "pill",
  size: p.size ?? "md",
  align: p.align ?? "start",
  side: p.side ?? "bottom",
});

const resolveFeatureUi = (p: ModelSelectorProps) => ({
  showProviderTabs: p.showProviderTabs ?? true,
  groupByProvider: p.groupByProvider ?? false,
  showEffort: p.showEffortSlider ?? p.showEffortToggle ?? true,
  showThinking: p.showThinkingToggle ?? true,
  showWebSearch: p.showWebSearchToggle ?? false,
  searchable: p.searchable ?? true,
  enableShortcuts: p.enableShortcuts ?? true,
});

export const resolveSelectorUi = (p: ModelSelectorProps) => ({
  ...resolveTriggerUi(p),
  ...resolveFeatureUi(p),
  effortLevels: p.effortLevels ?? DEFAULT_EFFORT_LEVELS,
  recommendedEffort: p.recommendedEffort ?? "balanced",
  effortHelpText: p.effortHelpText ?? DEFAULT_HELP_TEXT,
  thinkingLabel: p.thinkingLabel ?? "深度思考",
});
