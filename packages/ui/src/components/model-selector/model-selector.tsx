"use client";

/**
 * ModelSelector：多供应商模型与推理深度浮层选择器。
 * 模型目录由使用者提供（data，可经 adapter 转换），集成供应商筛选、1-9 快捷键、
 * 离散推理深度滑块、深度思考 / 联网开关与加载 / 空 / 错误状态。
 */
import { Popover } from "@base-ui/react/popover";
import { cn } from "@matt-ui/utils";
import { ChevronDown, Globe } from "lucide-react";
import { useMemo } from "react";
import {
  DataState,
  resolveDataStatus,
  useAdaptedData,
  type DataStatus,
} from "../data-state/index.js";
import { EFFORT_LABELS } from "./model-selector-effort-canvas.js";
import { EffortSliderSection } from "./model-selector-effort.js";
import { ModelOptionList, SearchField, SelectorFooterSwitches } from "./model-selector-parts.js";
import { ProviderMark, ProviderTabStrip, resolveProviderId } from "./model-selector-providers.js";
import {
  DEFAULT_MODEL_SELECTOR_LABELS,
  orderGroupedModels,
  resolveSelectorUi,
  useSelectorState,
  useShortcutListener,
} from "./model-selector-state.js";
import type {
  ModelOption,
  ModelSelectorBaseProps,
  ModelSelectorData,
  ModelSelectorProps,
} from "./model-selector.types.js";
import {
  MODEL_SELECTOR_POPUP_CLASSES,
  modelSelectorTriggerVariants,
} from "./model-selector.variants.js";

const EMPTY_MODELS: readonly ModelOption[] = [];

function extractTriggerProps<TSource>(props: ModelSelectorProps<TSource>) {
  const {
    data: _data,
    adapter: _adapter,
    status: _status,
    error: _error,
    onRetry: _onRetry,
    loadingState: _loadingState,
    emptyState: _emptyState,
    errorState: _errorState,
    open: _open,
    defaultOpen: _defaultOpen,
    onOpenChange: _onOpenChange,
    modelId: _modelId,
    defaultModelId: _defaultModelId,
    effort: _effort,
    defaultEffort: _defaultEffort,
    effortLevels: _effortLevels,
    recommendedEffort: _recommendedEffort,
    effortHelpText: _effortHelpText,
    extendedThinking: _extendedThinking,
    defaultExtendedThinking: _defaultExtendedThinking,
    showThinkingToggle: _showThinkingToggle,
    thinkingLabel: _thinkingLabel,
    variant: _variant,
    size: _size,
    align: _align,
    side: _side,
    showProviderTabs: _showProviderTabs,
    groupByProvider: _groupByProvider,
    showEffortToggle: _showEffortToggle,
    showEffortSlider: _showEffortSlider,
    showWebSearchToggle: _showWebSearchToggle,
    webSearch: _webSearch,
    defaultWebSearch: _defaultWebSearch,
    searchable: _searchable,
    enableShortcuts: _enableShortcuts,
    onValueChange: _onValueChange,
    labels: _labels,
    className: _className,
    ...rest
  } = props;
  return rest;
}

interface TriggerLabelProps {
  providerId?: string;
  modelName: string;
  effortTag?: string;
  webSearch: boolean;
  showChevron: boolean;
  prefix: string;
  hasCustomAria: boolean;
}

const TriggerLabel = (p: TriggerLabelProps) => (
  <>
    {!p.hasCustomAria && <span className="sr-only">{p.prefix}</span>}
    {p.providerId && (
      <ProviderMark providerId={p.providerId} className="size-3.5 text-muted-foreground" />
    )}
    <span className="max-w-36 truncate">{p.modelName}</span>
    {p.effortTag && <span className="font-normal text-muted-foreground">{p.effortTag}</span>}
    {p.webSearch && <Globe aria-hidden="true" className="size-3 shrink-0 text-muted-foreground" />}
    {p.showChevron && (
      <ChevronDown
        aria-hidden="true"
        className="size-3 shrink-0 text-muted-foreground transition-transform duration-(--ui-duration-fast) group-data-popup-open:rotate-180"
      />
    )}
  </>
);

const SelectorPopupFooter = ({
  s,
  ui,
  reasoningDisabled,
}: {
  s: ReturnType<typeof useSelectorState>;
  ui: ReturnType<typeof resolveSelectorUi>;
  reasoningDisabled: boolean;
}) => (
  <>
    {ui.showEffort && (
      <EffortSliderSection
        levels={ui.effortLevels}
        value={s.effort}
        recommended={ui.recommendedEffort}
        helpText={ui.effortHelpText}
        labels={ui.labels}
        disabled={reasoningDisabled}
        onChange={s.setEffort}
      />
    )}
    {(ui.showThinking || ui.showWebSearch) && (
      <SelectorFooterSwitches
        showThinking={ui.showThinking}
        thinkingLabel={ui.thinkingLabel}
        extendedThinking={s.extendedThinking}
        thinkingDisabled={reasoningDisabled}
        onThinkingToggle={s.toggleThinking}
        showWebSearch={ui.showWebSearch}
        webSearchLabel={ui.labels.webSearch}
        webSearch={s.webSearch}
        onWebSearchToggle={s.toggleWeb}
      />
    )}
  </>
);

const SelectorPopupBody = ({
  s,
  ui,
}: {
  s: ReturnType<typeof useSelectorState>;
  ui: ReturnType<typeof resolveSelectorUi>;
}) => {
  const multiProvider = s.providers.length > 1;
  const closeOnPick = !ui.showEffort && !ui.showThinking && !ui.showWebSearch;

  return (
    <>
      {ui.searchable && <SearchField query={s.query} labels={ui.labels} onChange={s.setQuery} />}
      {ui.showProviderTabs && multiProvider && (
        <ProviderTabStrip
          providers={s.providers}
          activeProvider={s.activeProvider}
          labels={ui.labels}
          onSelect={s.setActiveProvider}
        />
      )}
      <ModelOptionList
        models={s.filtered}
        selectedId={s.modelId}
        groupByProvider={ui.groupByProvider && s.activeProvider === "all"}
        enableShortcuts={ui.enableShortcuts}
        showProviderIcons={multiProvider && s.activeProvider === "all"}
        labels={ui.labels}
        onSelect={(id) => s.selectModel(id, closeOnPick)}
      />
      <SelectorPopupFooter
        s={s}
        ui={ui}
        reasoningDisabled={s.currentModel?.supportsReasoning === false}
      />
    </>
  );
};

const SelectorPopupContent = ({
  props,
  status,
  s,
  ui,
}: {
  props: ModelSelectorBaseProps;
  status: DataStatus;
  s: ReturnType<typeof useSelectorState>;
  ui: ReturnType<typeof resolveSelectorUi>;
}) => (
  <Popover.Popup
    data-slot="model-selector-popup"
    data-status={status}
    className={MODEL_SELECTOR_POPUP_CLASSES}
  >
    <DataState
      status={status}
      error={props.error}
      onRetry={props.onRetry}
      loadingState={props.loadingState}
      emptyState={props.emptyState}
      errorState={props.errorState}
      labels={ui.labels}
      skeletonRows={4}
      className="p-3"
    >
      <SelectorPopupBody s={s} ui={ui} />
    </DataState>
  </Popover.Popup>
);

const findEffortLabel = (
  levels: ReturnType<typeof resolveSelectorUi>["effortLevels"],
  effort: ReturnType<typeof useSelectorState>["effort"],
) => levels.find((lvl) => lvl.value === effort)?.label ?? EFFORT_LABELS[effort];

const resolveTriggerModelName = (
  model: ModelOption | undefined,
  status: DataStatus,
  labels: ReturnType<typeof resolveSelectorUi>["labels"],
) => {
  if (model) return model.name;
  return status === "loading" ? labels.loading : labels.placeholder;
};

const resolveTriggerMeta = (
  s: ReturnType<typeof useSelectorState>,
  ui: ReturnType<typeof resolveSelectorUi>,
  status: DataStatus,
) => {
  const model = status === "success" ? s.currentModel : undefined;
  const canReason = Boolean(model) && model?.supportsReasoning !== false;
  return {
    providerId: model?.provider ? resolveProviderId(model) : undefined,
    modelName: resolveTriggerModelName(model, status, ui.labels),
    effortTag: ui.showEffort && canReason ? findEffortLabel(ui.effortLevels, s.effort) : undefined,
    webSearch: Boolean(model) && ui.showWebSearch && s.webSearch,
    showChevron: ui.variant !== "ghost",
    prefix: ui.labels.triggerPrefix,
  };
};

export function ModelSelector<TSource = ModelSelectorData>(props: ModelSelectorProps<TSource>) {
  const adapted = useAdaptedData(props);
  const models = adapted ?? EMPTY_MODELS;
  const status = resolveDataStatus(props.status, models.length === 0);
  const labels = useMemo(
    () => ({ ...DEFAULT_MODEL_SELECTOR_LABELS, ...props.labels }),
    [props.labels],
  );
  const s = useSelectorState(props, models);
  const ui = resolveSelectorUi(props, labels);
  const trigger = resolveTriggerMeta(s, ui, status);

  const shortcutTargets =
    ui.groupByProvider && s.activeProvider === "all"
      ? orderGroupedModels(s.filtered, labels.otherProvider)
      : s.filtered;
  useShortcutListener(status === "success" && s.open && ui.enableShortcuts, shortcutTargets, (id) =>
    s.selectModel(id, false),
  );

  return (
    <Popover.Root open={s.open} onOpenChange={s.handleOpenChange}>
      <Popover.Trigger
        {...extractTriggerProps(props)}
        disabled={props.disabled}
        aria-busy={status === "loading" || undefined}
        data-slot="model-selector"
        data-variant={ui.variant}
        data-status={status}
        className={cn(
          modelSelectorTriggerVariants({ variant: ui.variant, size: ui.size }),
          props.className,
        )}
      >
        <TriggerLabel {...trigger} hasCustomAria={Boolean(props["aria-label"])} />
      </Popover.Trigger>
      <Popover.Portal>
        <Popover.Positioner
          side={ui.side}
          sideOffset={8}
          collisionPadding={16}
          align={ui.align}
          className="z-(--ui-z-popover) outline-none"
        >
          <SelectorPopupContent props={props} status={status} s={s} ui={ui} />
        </Popover.Positioner>
      </Popover.Portal>
    </Popover.Root>
  );
}
