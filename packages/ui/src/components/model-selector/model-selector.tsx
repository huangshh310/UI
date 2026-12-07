"use client";

/**
 * ModelSelector：多供应商模型与推理深度浮层选择器。
 * 集成顶部多供应商筛选栏、1-9 键帽快捷键、离散推理深度滑块与深度思考 / 联网开关。
 */
import { Popover } from "@base-ui/react/popover";
import { cn } from "@matt-ui/utils";
import { ChevronDown, Globe } from "lucide-react";
import { EFFORT_LABELS } from "./model-selector-effort-canvas.js";
import { EffortSliderSection } from "./model-selector-effort.js";
import { ModelOptionList, SearchField, SelectorFooterSwitches } from "./model-selector-parts.js";
import { ProviderMark, ProviderTabStrip, resolveProviderId } from "./model-selector-providers.js";
import {
  orderGroupedModels,
  resolveSelectorUi,
  useSelectorState,
  useShortcutListener,
} from "./model-selector-state.js";
import type { ModelSelectorProps } from "./model-selector.types.js";
import {
  MODEL_SELECTOR_POPUP_CLASSES,
  modelSelectorTriggerVariants,
} from "./model-selector.variants.js";

interface TriggerLabelProps {
  providerId?: string;
  modelName: string;
  effortTag?: string;
  webSearch: boolean;
  showChevron: boolean;
  hasCustomAria: boolean;
}

const TriggerLabel = (p: TriggerLabelProps) => (
  <>
    {!p.hasCustomAria && <span className="sr-only">选择模型：</span>}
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
        webSearch={s.webSearch}
        onWebSearchToggle={s.toggleWeb}
      />
    )}
  </>
);

const SelectorPopupContent = ({
  s,
  ui,
}: {
  s: ReturnType<typeof useSelectorState>;
  ui: ReturnType<typeof resolveSelectorUi>;
}) => {
  const multiProvider = s.providers.length > 1;
  const closeOnPick = !ui.showEffort && !ui.showThinking && !ui.showWebSearch;

  return (
    <Popover.Popup data-slot="model-selector-popup" className={MODEL_SELECTOR_POPUP_CLASSES}>
      {ui.searchable && <SearchField query={s.query} onChange={s.setQuery} />}
      {ui.showProviderTabs && multiProvider && (
        <ProviderTabStrip
          providers={s.providers}
          activeProvider={s.activeProvider}
          onSelect={s.setActiveProvider}
        />
      )}
      <ModelOptionList
        models={s.filtered}
        selectedId={s.modelId}
        groupByProvider={ui.groupByProvider && s.activeProvider === "all"}
        enableShortcuts={ui.enableShortcuts}
        showProviderIcons={multiProvider && s.activeProvider === "all"}
        onSelect={(id) => s.selectModel(id, closeOnPick)}
      />
      <SelectorPopupFooter
        s={s}
        ui={ui}
        reasoningDisabled={s.currentModel?.supportsReasoning === false}
      />
    </Popover.Popup>
  );
};

const findEffortLabel = (
  levels: ReturnType<typeof resolveSelectorUi>["effortLevels"],
  effort: ReturnType<typeof useSelectorState>["effort"],
) => levels.find((lvl) => lvl.value === effort)?.label ?? EFFORT_LABELS[effort];

const resolveTriggerMeta = (
  s: ReturnType<typeof useSelectorState>,
  ui: ReturnType<typeof resolveSelectorUi>,
) => {
  const model = s.currentModel;
  const effortLabel = findEffortLabel(ui.effortLevels, s.effort);
  const canReason = !model || model.supportsReasoning !== false;
  return {
    providerId: model && model.provider ? resolveProviderId(model) : undefined,
    modelName: model ? model.name : "Model",
    effortTag: ui.showEffort && canReason ? effortLabel : undefined,
    webSearch: ui.showWebSearch && s.webSearch,
    showChevron: ui.variant !== "ghost",
  };
};

export const ModelSelector = (props: ModelSelectorProps) => {
  const s = useSelectorState(props);
  const ui = resolveSelectorUi(props);
  const trigger = resolveTriggerMeta(s, ui);

  const shortcutTargets =
    ui.groupByProvider && s.activeProvider === "all" ? orderGroupedModels(s.filtered) : s.filtered;
  useShortcutListener(s.open && ui.enableShortcuts, shortcutTargets, (id) =>
    s.selectModel(id, false),
  );

  return (
    <Popover.Root open={s.open} onOpenChange={s.handleOpenChange}>
      <Popover.Trigger
        disabled={props.disabled}
        data-slot="model-selector"
        data-variant={ui.variant}
        aria-label={props["aria-label"]}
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
          <SelectorPopupContent s={s} ui={ui} />
        </Popover.Positioner>
      </Popover.Portal>
    </Popover.Root>
  );
};
