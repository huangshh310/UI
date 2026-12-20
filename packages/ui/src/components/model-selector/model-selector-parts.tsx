"use client";

/**
 * ModelSelector 浮层内部部件：搜索框、支持 1-9 键帽快捷键与多供应商标识的模型列表、
 * 以及深度思考 / 联网检索拨动开关行。
 */
import { cn } from "@matt-ui/utils";
import { Check, Globe, Search, X } from "lucide-react";
import { ProviderMark, resolveProviderId } from "./model-selector-providers.js";
import type { ModelOption, ModelSelectorLabels } from "./model-selector.types.js";
import {
  MODEL_SELECTOR_FOCUS_RING,
  MODEL_SELECTOR_KEYCAP_CLASSES,
} from "./model-selector.variants.js";

const onSearchArrowKey = (event: React.KeyboardEvent<HTMLInputElement>) => {
  if (event.key !== "ArrowDown" && event.key !== "ArrowUp") return;
  event.preventDefault();
  const popup = event.currentTarget.closest('[data-slot="model-selector-popup"]');
  const buttons = popup?.querySelectorAll<HTMLButtonElement>("fieldset button:not(:disabled)");
  if (!buttons?.length) return;
  (event.key === "ArrowDown" ? buttons[0] : buttons[buttons.length - 1])?.focus();
};

export const SearchField = ({
  query,
  labels,
  onChange,
}: {
  query: string;
  labels: ModelSelectorLabels;
  onChange: (next: string) => void;
}) => (
  <div
    data-slot="model-selector-search"
    className="flex items-center gap-2 border-b border-solid border-border/80 px-3 py-2 dark:border-white/10"
  >
    <Search aria-hidden="true" className="size-3.5 shrink-0 text-muted-foreground" />
    <input
      type="search"
      aria-label={labels.searchAria}
      value={query}
      placeholder={labels.searchPlaceholder}
      onChange={(event) => onChange(event.target.value)}
      onKeyDown={onSearchArrowKey}
      className="h-5 w-full border-0 bg-transparent font-sans text-xs text-foreground outline-none placeholder:text-muted-foreground/75"
    />
    {query && (
      <button
        type="button"
        aria-label={labels.clearSearch}
        onClick={() => onChange("")}
        className="inline-flex size-4 shrink-0 cursor-pointer items-center justify-center rounded border-0 bg-transparent text-muted-foreground hover:text-foreground"
      >
        <X aria-hidden="true" className="size-3" />
      </button>
    )}
  </div>
);

const ModelRowMeta = ({
  contextWindow,
  active,
  shortcut,
}: {
  contextWindow?: string;
  active: boolean;
  shortcut?: number;
}) => (
  <span className="flex shrink-0 items-center gap-2">
    {contextWindow && (
      <span className="font-mono text-[10.5px] text-muted-foreground tabular-nums">
        {contextWindow}
      </span>
    )}
    {active ? (
      <span className="inline-flex size-[18px] items-center justify-center">
        <Check aria-hidden="true" className="size-3.5 text-foreground" />
      </span>
    ) : shortcut !== undefined ? (
      <kbd className={MODEL_SELECTOR_KEYCAP_CLASSES}>{shortcut}</kbd>
    ) : (
      <span aria-hidden="true" className="inline-flex size-[18px]" />
    )}
  </span>
);

const ModelOptionRow = ({
  item,
  active,
  shortcut,
  showProviderIcon,
  onSelect,
}: {
  item: ModelOption;
  active: boolean;
  shortcut?: number;
  showProviderIcon: boolean;
  onSelect: () => void;
}) => (
  <button
    type="button"
    data-slot="model-selector-option"
    aria-pressed={active}
    aria-label={`${item.name}${item.provider ? `（${item.provider}）` : ""}`}
    title={item.description}
    onClick={onSelect}
    className={cn(
      `flex min-h-8 w-full cursor-pointer items-center justify-between gap-2 rounded-lg border-0 px-2 py-1.5 text-left font-sans transition-colors duration-(--ui-duration-fast) select-none ${MODEL_SELECTOR_FOCUS_RING}`,
      active
        ? "bg-secondary/90 text-foreground dark:bg-white/[0.1]"
        : "bg-transparent text-foreground hover:bg-secondary/65 dark:hover:bg-white/[0.06]",
    )}
  >
    <span className="flex min-w-0 flex-1 items-center gap-2">
      {showProviderIcon && (
        <ProviderMark
          providerId={resolveProviderId(item)}
          className={cn("size-3.5", active ? "text-foreground" : "text-muted-foreground")}
        />
      )}
      <span className="truncate text-[13px] font-medium">{item.name}</span>
      {item.badge && (
        <span className="shrink-0 rounded bg-muted px-1.5 py-0.5 font-mono text-[10px] font-normal text-muted-foreground dark:bg-white/10">
          {item.badge}
        </span>
      )}
    </span>
    <ModelRowMeta contextWindow={item.contextWindow} active={active} shortcut={shortcut} />
  </button>
);

const groupModelsByProvider = (models: readonly ModelOption[], otherLabel: string) => {
  const map = new Map<string, ModelOption[]>();
  for (const item of models) {
    const key = item.provider ?? otherLabel;
    const list = map.get(key) ?? [];
    list.push(item);
    map.set(key, list);
  }
  let seq = 0;
  return Array.from(map.entries()).map(
    ([provider, items]) => [provider, items.map((item) => ({ item, idx: seq++ }))] as const,
  );
};

interface ModelOptionListProps {
  models: readonly ModelOption[];
  selectedId: string;
  groupByProvider: boolean;
  enableShortcuts: boolean;
  showProviderIcons: boolean;
  labels: ModelSelectorLabels;
  onSelect: (id: string) => void;
}

const GroupedModelList = ({
  models,
  selectedId,
  labels,
  shortcutFor,
  onSelect,
}: Pick<ModelOptionListProps, "models" | "selectedId" | "labels" | "onSelect"> & {
  shortcutFor: (idx: number) => number | undefined;
}) => (
  <fieldset
    aria-label={labels.groupedModelList}
    data-slot="model-selector-list"
    className="m-0 flex max-h-[280px] flex-col gap-2 overflow-y-auto border-0 p-1.5"
  >
    {groupModelsByProvider(models, labels.otherProvider).map(([provider, entries]) => (
      <div key={provider} className="flex flex-col gap-0.5">
        <span className="px-2 pt-1 font-mono text-[10px] font-medium tracking-wider text-muted-foreground uppercase">
          {provider}
        </span>
        {entries.map(({ item, idx }) => (
          <ModelOptionRow
            key={item.id}
            item={item}
            active={item.id === selectedId}
            shortcut={shortcutFor(idx)}
            showProviderIcon={false}
            onSelect={() => onSelect(item.id)}
          />
        ))}
      </div>
    ))}
  </fieldset>
);

export const ModelOptionList = (p: ModelOptionListProps) => {
  if (p.models.length === 0) {
    return (
      <p className="m-0 px-3 py-5 text-center text-xs text-muted-foreground">
        {p.labels.noMatches}
      </p>
    );
  }
  const shortcutFor = (idx: number) => (p.enableShortcuts && idx < 9 ? idx + 1 : undefined);
  if (p.groupByProvider) {
    return (
      <GroupedModelList
        models={p.models}
        selectedId={p.selectedId}
        labels={p.labels}
        shortcutFor={shortcutFor}
        onSelect={p.onSelect}
      />
    );
  }
  return (
    <fieldset
      aria-label={p.labels.modelList}
      data-slot="model-selector-list"
      className="m-0 flex max-h-[280px] flex-col gap-0.5 overflow-y-auto border-0 p-1.5"
    >
      {p.models.map((item, idx) => (
        <ModelOptionRow
          key={item.id}
          item={item}
          active={item.id === p.selectedId}
          shortcut={shortcutFor(idx)}
          showProviderIcon={p.showProviderIcons}
          onSelect={() => p.onSelect(item.id)}
        />
      ))}
    </fieldset>
  );
};

const SwitchRow = ({
  label,
  checked,
  disabled,
  icon,
  onToggle,
}: {
  label: string;
  checked: boolean;
  disabled?: boolean;
  icon?: React.ReactNode;
  onToggle: () => void;
}) => (
  <div
    className={cn(
      "flex items-center justify-between gap-3 px-3 py-2",
      disabled && "pointer-events-none opacity-50",
    )}
  >
    <span className="inline-flex items-center gap-1.5 text-[13px] text-foreground">
      {icon}
      <span>{label}</span>
    </span>
    <button
      type="button"
      role="switch"
      aria-label={label}
      aria-checked={checked}
      disabled={disabled}
      onClick={onToggle}
      className={cn(
        `relative inline-flex h-[18px] w-8 shrink-0 cursor-pointer items-center rounded-full border-0 p-0.5 transition-colors duration-(--ui-duration-normal) ${MODEL_SELECTOR_FOCUS_RING}`,
        checked ? "bg-foreground" : "bg-foreground/18 dark:bg-white/22",
      )}
    >
      <span
        aria-hidden="true"
        className={cn(
          "block size-3.5 rounded-full bg-background shadow-xs transition-transform duration-(--ui-duration-normal)",
          checked ? "translate-x-3.5" : "translate-x-0",
        )}
      />
    </button>
  </div>
);

interface FooterSwitchesProps {
  showThinking: boolean;
  thinkingLabel: string;
  extendedThinking: boolean;
  thinkingDisabled: boolean;
  onThinkingToggle: () => void;
  showWebSearch: boolean;
  webSearchLabel: string;
  webSearch: boolean;
  onWebSearchToggle: () => void;
}

export const SelectorFooterSwitches = (p: FooterSwitchesProps) => (
  <div
    data-slot="model-selector-switches"
    className="divide-y divide-border/70 border-t border-solid border-border/80 dark:divide-white/8 dark:border-white/10"
  >
    {p.showThinking && (
      <SwitchRow
        label={p.thinkingLabel}
        checked={p.extendedThinking && !p.thinkingDisabled}
        disabled={p.thinkingDisabled}
        onToggle={p.onThinkingToggle}
      />
    )}
    {p.showWebSearch && (
      <SwitchRow
        label={p.webSearchLabel}
        checked={p.webSearch}
        icon={<Globe aria-hidden="true" className="size-3.5 text-muted-foreground" />}
        onToggle={p.onWebSearchToggle}
      />
    )}
  </div>
);
