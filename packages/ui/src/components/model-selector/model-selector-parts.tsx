"use client";

/**
 * ModelSelector 浮层内部部件：搜索框、支持 1-9 键帽快捷键与多供应商标识的模型列表、
 * 以及深度思考 / 联网检索拨动开关行。
 */
import { cn } from "@matt-ui/utils";
import { Check, Globe, Search, X } from "lucide-react";
import { ProviderMark, resolveProviderId } from "./model-selector-providers.js";
import type { ModelOption } from "./model-selector.types.js";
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
  onChange,
}: {
  query: string;
  onChange: (next: string) => void;
}) => (
  <div className="flex items-center gap-2 border-b border-solid border-border/80 px-3 py-2 dark:border-white/10">
    <Search aria-hidden="true" className="size-3.5 shrink-0 text-muted-foreground" />
    <input
      type="search"
      aria-label="搜索模型"
      value={query}
      placeholder="搜索模型、供应商或能力…"
      onChange={(event) => onChange(event.target.value)}
      onKeyDown={onSearchArrowKey}
      className="h-5 w-full border-0 bg-transparent font-sans text-xs text-foreground outline-none placeholder:text-muted-foreground/75"
    />
    {query && (
      <button
        type="button"
        aria-label="清空搜索"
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

const groupModelsByProvider = (models: ModelOption[]) => {
  const map = new Map<string, ModelOption[]>();
  for (const item of models) {
    const key = item.provider ?? "其他模型";
    const list = map.get(key) ?? [];
    list.push(item);
    map.set(key, list);
  }
  let seq = 0;
  return Array.from(map.entries()).map(
    ([provider, items]) => [provider, items.map((item) => ({ item, idx: seq++ }))] as const,
  );
};

const GroupedModelList = ({
  models,
  selectedId,
  shortcutFor,
  onSelect,
}: {
  models: ModelOption[];
  selectedId: string;
  shortcutFor: (idx: number) => number | undefined;
  onSelect: (id: string) => void;
}) => (
  <fieldset
    aria-label="按供应商分组的可用模型"
    className="m-0 flex max-h-[280px] flex-col gap-2 overflow-y-auto border-0 p-1.5"
  >
    {groupModelsByProvider(models).map(([provider, entries]) => (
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

export const ModelOptionList = ({
  models,
  selectedId,
  groupByProvider,
  enableShortcuts,
  showProviderIcons,
  onSelect,
}: {
  models: ModelOption[];
  selectedId: string;
  groupByProvider: boolean;
  enableShortcuts: boolean;
  showProviderIcons: boolean;
  onSelect: (id: string) => void;
}) => {
  if (models.length === 0) {
    return (
      <p className="m-0 px-3 py-5 text-center text-xs text-muted-foreground">没有匹配的模型</p>
    );
  }
  const shortcutFor = (idx: number) => (enableShortcuts && idx < 9 ? idx + 1 : undefined);
  if (groupByProvider) {
    return (
      <GroupedModelList
        models={models}
        selectedId={selectedId}
        shortcutFor={shortcutFor}
        onSelect={onSelect}
      />
    );
  }
  return (
    <fieldset
      aria-label="可用模型列表"
      className="m-0 flex max-h-[280px] flex-col gap-0.5 overflow-y-auto border-0 p-1.5"
    >
      {models.map((item, idx) => (
        <ModelOptionRow
          key={item.id}
          item={item}
          active={item.id === selectedId}
          shortcut={shortcutFor(idx)}
          showProviderIcon={showProviderIcons}
          onSelect={() => onSelect(item.id)}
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

export const SelectorFooterSwitches = ({
  showThinking,
  thinkingLabel,
  extendedThinking,
  thinkingDisabled,
  onThinkingToggle,
  showWebSearch,
  webSearch,
  onWebSearchToggle,
}: {
  showThinking: boolean;
  thinkingLabel: string;
  extendedThinking: boolean;
  thinkingDisabled: boolean;
  onThinkingToggle: () => void;
  showWebSearch: boolean;
  webSearch: boolean;
  onWebSearchToggle: () => void;
}) => (
  <div className="divide-y divide-border/70 border-t border-solid border-border/80 dark:divide-white/8 dark:border-white/10">
    {showThinking && (
      <SwitchRow
        label={thinkingLabel}
        checked={extendedThinking && !thinkingDisabled}
        disabled={thinkingDisabled}
        onToggle={onThinkingToggle}
      />
    )}
    {showWebSearch && (
      <SwitchRow
        label="联网检索"
        checked={webSearch}
        icon={<Globe aria-hidden="true" className="size-3.5 text-muted-foreground" />}
        onToggle={onWebSearchToggle}
      />
    )}
  </div>
);
