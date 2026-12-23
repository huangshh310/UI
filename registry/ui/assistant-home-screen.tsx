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
import { ArrowUp, Check, ChevronDown, Plug, Sparkles } from "lucide-react";
import {
  type ComponentProps,
  type KeyboardEvent,
  type ReactNode,
  type RefObject,
  useCallback,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
} from "react";

export const assistantHomeRootVariants = cva(
  "@container relative box-border flex w-full min-w-0 flex-col bg-card text-sm text-foreground antialiased",
  {
    variants: {
      inShell: {
        true: "min-h-full",
        false: "min-h-[600px] overflow-hidden rounded-2xl shadow-sm",
      },
    },
    defaultVariants: { inShell: false },
  },
);

export const assistantHomeScrollClass =
  "flex min-h-0 flex-1 flex-col items-center overflow-y-auto px-4 py-10 outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:-outline-offset-2 focus-visible:outline-ring @[640px]:px-8 @[640px]:py-12";

export const assistantHomeComposerTrayClass =
  "box-border flex w-full flex-col rounded-[16px] bg-secondary/75 shadow-[0_0_0_0.5px_var(--ui-border)]";

export const assistantHomeComposerClass =
  "box-border flex w-full flex-col rounded-[16px] bg-card shadow-[0_0_0_0.5px_var(--ui-border),0_1px_1px_-1px_rgba(0,0,0,0.08),0_1px_2px_0_rgba(0,0,0,0.04)] transition-shadow duration-(--ui-duration-fast) focus-within:shadow-[0_0_0_0.5px_var(--ui-input),0_2px_6px_rgba(0,0,0,0.06)]";

export const assistantHomeToolButtonVariants = cva(
  "box-border inline-flex h-7 cursor-pointer appearance-none items-center gap-1.5 rounded-lg border-0 px-2 text-xs font-medium transition-colors duration-(--ui-duration-fast) outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring motion-reduce:transition-none",
  {
    variants: {
      active: {
        true: "bg-foreground/[0.055] text-foreground dark:bg-white/10",
        false:
          "bg-transparent text-muted-foreground hover:bg-foreground/[0.04] hover:text-foreground dark:hover:bg-white/[0.07]",
      },
    },
    defaultVariants: { active: false },
  },
);

export const assistantHomeModelTriggerClass =
  "box-border inline-flex h-7 cursor-pointer appearance-none items-center gap-1.5 rounded-lg border-0 bg-transparent px-2 text-xs font-medium text-foreground/85 transition-colors duration-(--ui-duration-fast) outline-none hover:bg-foreground/[0.04] hover:text-foreground dark:hover:bg-white/[0.07] focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring motion-reduce:transition-none";

export const assistantHomeModelMenuClass =
  "box-border absolute right-0 top-full z-(--ui-z-dropdown) mt-1.5 w-64 overflow-hidden rounded-xl border-0 bg-popover p-1 text-popover-foreground shadow-lg ring-1 ring-border/70";

export const assistantHomeSendButtonClass =
  "box-border inline-flex size-7 shrink-0 cursor-pointer appearance-none items-center justify-center rounded-full border-0 bg-primary p-0 text-primary-foreground shadow-2xs transition-colors duration-(--ui-duration-fast) outline-none hover:bg-primary/90 focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring disabled:cursor-not-allowed disabled:bg-secondary disabled:text-muted-foreground disabled:shadow-none motion-reduce:transition-none";

export const assistantHomeAppPillVariants = cva(
  "box-border inline-flex h-6 cursor-pointer appearance-none items-center gap-1.5 rounded-full border-0 px-2 text-[11px] font-medium transition-all duration-(--ui-duration-fast) outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring motion-reduce:transition-none",
  {
    variants: {
      enabled: {
        true: "bg-card text-foreground shadow-[0_0_0_0.5px_var(--ui-border),0_1px_2px_rgba(0,0,0,0.04)]",
        false:
          "bg-transparent text-muted-foreground hover:bg-foreground/[0.05] hover:text-foreground dark:hover:bg-white/[0.08]",
      },
    },
    defaultVariants: { enabled: false },
  },
);

export const assistantHomeSuggestionCardClass =
  "group box-border inline-flex h-8 max-w-full cursor-pointer appearance-none items-center gap-1.5 rounded-full border-0 bg-transparent px-3 text-xs font-medium text-muted-foreground transition-colors duration-(--ui-duration-fast) outline-none hover:bg-foreground/[0.045] hover:text-foreground dark:hover:bg-white/[0.08] focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring motion-reduce:transition-none";

export const assistantHomeCategoryTabVariants = cva(
  "box-border cursor-pointer appearance-none rounded-full border-0 px-2.5 py-1 text-[11px] font-medium transition-colors duration-(--ui-duration-fast) outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring motion-reduce:transition-none",
  {
    variants: {
      active: {
        true: "bg-foreground/[0.06] text-foreground dark:bg-white/10",
        false:
          "bg-transparent text-muted-foreground hover:bg-foreground/[0.04] hover:text-foreground dark:hover:bg-white/[0.07]",
      },
    },
    defaultVariants: { active: false },
  },
);
export interface AssistantHomeTool {
  id: string;
  label: string;
  description?: string;
  icon?: ReactNode;
  defaultEnabled?: boolean;
}

export interface AssistantHomeModel {
  id: string;
  name: string;
  badge?: string;
  description?: string;
}

export interface AssistantHomeApp {
  id: string;
  name: string;
  description?: string;
  icon?: ReactNode;
  connected?: boolean;
}

export interface AssistantHomeSuggestion {
  id: string;
  title: string;
  prompt: string;
  category?: string;
  description?: string;
  icon?: ReactNode;
}

export interface AssistantHomeSubmitPayload {
  prompt: string;
  modelId: string;
  enabledToolIds: readonly string[];
  enabledAppIds: readonly string[];
}

export interface AssistantHomeScreenData {
  greeting?: string;
  greetingEyebrow?: string;
  subtitle?: string;
  placeholder?: string;
  tools?: readonly AssistantHomeTool[];
  models?: readonly AssistantHomeModel[];
  apps?: readonly AssistantHomeApp[];
  suggestions?: readonly AssistantHomeSuggestion[];
}

export interface AssistantHomeScreenLabels extends DataStateLabels {
  promptInputLabel: string;
  promptPlaceholder: string;
  sendAction: string;
  toolsGroupLabel: string;
  modelSelectorLabel: string;
  modelListLabel: string;
  appsSectionTitle: string;
  appsGroupLabel: string;
  appsEnabledSummary: (enabled: string, total: string) => string;
  suggestionsSectionTitle: string;
  allCategories: string;
  categoryNavLabel: string;
  fillPromptHint: string;
}

export interface AssistantHomeScreenBaseProps
  extends Omit<ComponentProps<"div">, "children">, DataStatusProps {
  shell?: AppShellFrameVariant | false;
  shellData?: AppShellData;
  prompt?: string;
  defaultPrompt?: string;
  onPromptChange?: (value: string) => void;
  selectedModelId?: string;
  defaultSelectedModelId?: string;
  onModelChange?: (modelId: string) => void;
  enabledToolIds?: readonly string[];
  defaultEnabledToolIds?: readonly string[];
  onToggleTool?: (toolId: string, enabled: boolean) => void;
  enabledAppIds?: readonly string[];
  defaultEnabledAppIds?: readonly string[];
  onToggleApp?: (appId: string, enabled: boolean) => void;
  onSelectSuggestion?: (suggestion: AssistantHomeSuggestion) => void;
  onSendPrompt?: (payload: AssistantHomeSubmitPayload) => void;
  formatValue?: (value: number) => string;
  labels?: Partial<AssistantHomeScreenLabels>;
}

export type AssistantHomeScreenProps<TSource = AssistantHomeScreenData> =
  AssistantHomeScreenBaseProps & DataSourceProps<AssistantHomeScreenData, TSource>;
const DEFAULT_ASSISTANT_HOME_LABELS: AssistantHomeScreenLabels = {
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

const isAssistantHomeDataEmpty = (data?: AssistantHomeScreenData): boolean => {
  if (!data) return true;
  if (data.greeting?.trim() || data.subtitle?.trim()) return false;
  const total =
    homeArrayLength(data.tools) +
    homeArrayLength(data.models) +
    homeArrayLength(data.apps) +
    homeArrayLength(data.suggestions);
  return total === 0;
};

const formatHomeCount = (value: number, formatter?: (num: number) => string): string =>
  formatter ? formatter(value) : new Intl.NumberFormat().format(value);

const getDefaultToolIds = (tools?: readonly AssistantHomeTool[]): readonly string[] =>
  (tools ?? []).filter((tool) => tool.defaultEnabled).map((tool) => tool.id);

const getDefaultAppIds = (apps?: readonly AssistantHomeApp[]): readonly string[] =>
  (apps ?? []).filter((app) => app.connected).map((app) => app.id);

const toggleStringId = (list: readonly string[], id: string): readonly string[] =>
  list.includes(id) ? list.filter((item) => item !== id) : [...list, id];

const extractSuggestionCategories = (
  suggestions: readonly AssistantHomeSuggestion[],
): readonly string[] => {
  const seen = new Set<string>();
  for (const item of suggestions) {
    if (item.category) seen.add(item.category);
  }
  return [...seen];
};

const useHomeControlledState = <T,>(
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

const stripAssistantHomeProps = (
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
interface HomeModelPickerProps {
  models: readonly AssistantHomeModel[];
  selectedModelId: string;
  labels: AssistantHomeScreenLabels;
  onSelect: (modelId: string) => void;
}

const useModelPickerOutsideClose = (
  ref: RefObject<HTMLDivElement | null>,
  open: boolean,
  onClose: () => void,
) => {
  useEffect(() => {
    if (!open) return;
    const handlePointer = (event: MouseEvent) => {
      if (ref.current && !ref.current.contains(event.target as Node)) onClose();
    };
    const handleKey = (event: globalThis.KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    document.addEventListener("mousedown", handlePointer);
    document.addEventListener("keydown", handleKey);
    return () => {
      document.removeEventListener("mousedown", handlePointer);
      document.removeEventListener("keydown", handleKey);
    };
  }, [ref, open, onClose]);
};

const HomeModelOptionRow = ({
  item,
  active,
  onPick,
}: {
  item: AssistantHomeModel;
  active: boolean;
  onPick: () => void;
}) => (
  <button
    type="button"
    role="menuitemradio"
    aria-checked={active}
    onClick={onPick}
    className="box-border flex w-full cursor-pointer appearance-none items-start justify-between gap-2 rounded-lg border-0 bg-transparent px-2.5 py-2 text-left text-xs text-foreground transition-colors duration-(--ui-duration-fast) outline-none hover:bg-accent focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-ring"
  >
    <span className="min-w-0 flex-1">
      <span className="flex items-center gap-1.5 font-medium">
        <span className="truncate">{item.name}</span>
        {item.badge && (
          <span className="shrink-0 rounded-full bg-secondary px-1.5 py-0.5 text-[10px] font-medium text-muted-foreground">
            {item.badge}
          </span>
        )}
      </span>
      {item.description && (
        <span className="mt-0.5 block text-[11px] text-muted-foreground">{item.description}</span>
      )}
    </span>
    {active && <Check className="mt-0.5 size-3.5 shrink-0 text-info" aria-hidden="true" />}
  </button>
);

const HomeModelPicker = ({ models, selectedModelId, labels, onSelect }: HomeModelPickerProps) => {
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  useModelPickerOutsideClose(containerRef, open, () => setOpen(false));
  if (models.length === 0) return null;
  const current = models.find((item) => item.id === selectedModelId) ?? models[0]!;

  return (
    <div ref={containerRef} className="relative">
      <button
        type="button"
        title={labels.modelSelectorLabel}
        aria-haspopup="menu"
        aria-expanded={open}
        data-slot="assistant-home-model-trigger"
        onClick={() => setOpen((prev) => !prev)}
        className={assistantHomeModelTriggerClass}
      >
        <span className="sr-only">{labels.modelSelectorLabel}</span>
        <Sparkles className="size-3.5 shrink-0 text-muted-foreground" aria-hidden="true" />
        <span className="max-w-32 truncate text-foreground">{current.name}</span>
        <ChevronDown className="size-3.5 shrink-0 text-muted-foreground" aria-hidden="true" />
      </button>
      {open && (
        <div
          role="menu"
          aria-label={labels.modelListLabel}
          data-slot="assistant-home-model-menu"
          className={assistantHomeModelMenuClass}
        >
          {models.map((item) => (
            <HomeModelOptionRow
              key={item.id}
              item={item}
              active={item.id === current.id}
              onPick={() => {
                onSelect(item.id);
                setOpen(false);
              }}
            />
          ))}
        </div>
      )}
    </div>
  );
};

interface HomeToolToggleGroupProps {
  tools: readonly AssistantHomeTool[];
  enabledToolIds: readonly string[];
  label: string;
  onToggle: (toolId: string) => void;
}

const HomeToolToggleGroup = ({
  tools,
  enabledToolIds,
  label,
  onToggle,
}: HomeToolToggleGroupProps) => {
  if (tools.length === 0) return null;
  return (
    <fieldset className="m-0 flex flex-wrap items-center gap-1 border-0 p-0">
      <legend className="sr-only">{label}</legend>
      {tools.map((tool) => {
        const active = enabledToolIds.includes(tool.id);
        return (
          <button
            key={tool.id}
            type="button"
            aria-pressed={active}
            title={tool.description}
            data-slot="assistant-home-tool"
            onClick={() => onToggle(tool.id)}
            className={assistantHomeToolButtonVariants({ active })}
          >
            {active && (
              <span className="size-1.5 shrink-0 rounded-full bg-signal" aria-hidden="true" />
            )}
            {tool.icon && (
              <span className="inline-flex shrink-0" aria-hidden="true">
                {tool.icon}
              </span>
            )}
            <span>{tool.label}</span>
          </button>
        );
      })}
    </fieldset>
  );
};

interface AssistantHomeComposerProps {
  textareaRef: RefObject<HTMLTextAreaElement | null>;
  prompt: string;
  placeholder: string;
  tools: readonly AssistantHomeTool[];
  enabledToolIds: readonly string[];
  models: readonly AssistantHomeModel[];
  selectedModelId: string;
  labels: AssistantHomeScreenLabels;
  onPromptChange: (value: string) => void;
  onToggleTool: (toolId: string) => void;
  onSelectModel: (modelId: string) => void;
  onSubmit: () => void;
}

const HomeComposerFooter = ({
  canSubmit,
  tools,
  enabledToolIds,
  models,
  selectedModelId,
  labels,
  onToggleTool,
  onSelectModel,
  onSubmit,
}: Omit<AssistantHomeComposerProps, "textareaRef" | "prompt" | "placeholder" | "onPromptChange"> & {
  canSubmit: boolean;
}) => (
  <div className="flex flex-wrap items-center justify-between gap-2 px-3 pt-1 pb-2.5">
    <HomeToolToggleGroup
      tools={tools}
      enabledToolIds={enabledToolIds}
      label={labels.toolsGroupLabel}
      onToggle={onToggleTool}
    />
    <div className="ml-auto flex items-center gap-1.5">
      <HomeModelPicker
        models={models}
        selectedModelId={selectedModelId}
        labels={labels}
        onSelect={onSelectModel}
      />
      <button
        type="button"
        disabled={!canSubmit}
        aria-label={labels.sendAction}
        data-slot="assistant-home-send"
        onClick={onSubmit}
        className={assistantHomeSendButtonClass}
      >
        <ArrowUp className="size-3.5" aria-hidden="true" />
      </button>
    </div>
  </div>
);

const AssistantHomeComposer = ({
  textareaRef,
  prompt,
  placeholder,
  tools,
  enabledToolIds,
  models,
  selectedModelId,
  labels,
  onPromptChange,
  onToggleTool,
  onSelectModel,
  onSubmit,
}: AssistantHomeComposerProps) => {
  const canSubmit = prompt.trim().length > 0;
  const handleKeyDown = (event: KeyboardEvent<HTMLTextAreaElement>) => {
    if (event.key === "Enter" && !event.shiftKey && canSubmit) {
      event.preventDefault();
      onSubmit();
    }
  };

  return (
    <div data-slot="assistant-home-composer" className={assistantHomeComposerClass}>
      <textarea
        ref={textareaRef}
        rows={2}
        value={prompt}
        onChange={(event) => onPromptChange(event.target.value)}
        onKeyDown={handleKeyDown}
        placeholder={placeholder}
        aria-label={labels.promptInputLabel}
        className="box-border min-h-[44px] w-full resize-none border-0 bg-transparent px-4 pt-3.5 pb-1.5 text-sm leading-relaxed text-foreground outline-none placeholder:text-muted-foreground"
      />
      <HomeComposerFooter
        canSubmit={canSubmit}
        tools={tools}
        enabledToolIds={enabledToolIds}
        models={models}
        selectedModelId={selectedModelId}
        labels={labels}
        onToggleTool={onToggleTool}
        onSelectModel={onSelectModel}
        onSubmit={onSubmit}
      />
    </div>
  );
};
const HomeAppSwitchButton = ({
  app,
  enabled,
  onToggle,
}: {
  app: AssistantHomeApp;
  enabled: boolean;
  onToggle: () => void;
}) => (
  <button
    type="button"
    role="switch"
    aria-checked={enabled}
    title={app.description}
    data-slot="assistant-home-app-toggle"
    onClick={onToggle}
    className={assistantHomeAppPillVariants({ enabled })}
  >
    {app.icon && (
      <span className="inline-flex shrink-0" aria-hidden="true">
        {app.icon}
      </span>
    )}
    <span>{app.name}</span>
    <span
      aria-hidden="true"
      className={
        enabled
          ? "size-1.5 shrink-0 rounded-full bg-success"
          : "size-1.5 shrink-0 rounded-full bg-muted-foreground/50"
      }
    />
  </button>
);

interface AssistantHomeAppsBarProps {
  apps: readonly AssistantHomeApp[];
  enabledAppIds: readonly string[];
  labels: AssistantHomeScreenLabels;
  formatValue?: (value: number) => string;
  onToggleApp: (appId: string) => void;
}

const AssistantHomeAppsBar = ({
  apps,
  enabledAppIds,
  labels,
  formatValue,
  onToggleApp,
}: AssistantHomeAppsBarProps) => {
  const sectionId = useId();
  if (apps.length === 0) return null;
  const enabledCount = apps.filter((app) => enabledAppIds.includes(app.id)).length;

  return (
    <section
      aria-label={`${labels.appsSectionTitle} (${sectionId})`}
      data-slot="assistant-home-apps"
      className="flex min-h-[38px] w-full flex-wrap items-center justify-between gap-2 px-3.5 py-1.5"
    >
      <div className="flex flex-wrap items-center gap-1.5">
        <span className="inline-flex items-center gap-1.5 text-[11.5px] font-medium text-muted-foreground">
          <Plug className="size-3.5 shrink-0 text-signal" aria-hidden="true" />
          <span>{labels.appsSectionTitle}</span>
        </span>
        <fieldset className="m-0 flex flex-wrap items-center gap-1 border-0 p-0">
          <legend className="sr-only">{labels.appsGroupLabel}</legend>
          {apps.map((app) => (
            <HomeAppSwitchButton
              key={app.id}
              app={app}
              enabled={enabledAppIds.includes(app.id)}
              onToggle={() => onToggleApp(app.id)}
            />
          ))}
        </fieldset>
      </div>
      <span className="text-[11px] text-muted-foreground tabular-nums">
        {labels.appsEnabledSummary(
          formatHomeCount(enabledCount, formatValue),
          formatHomeCount(apps.length, formatValue),
        )}
      </span>
    </section>
  );
};

interface SuggestionCategoryBarProps {
  categories: readonly string[];
  activeCategory: string;
  allLabel: string;
  navLabel: string;
  onSelect: (category: string) => void;
}

const SuggestionCategoryBar = ({
  categories,
  activeCategory,
  allLabel,
  navLabel,
  onSelect,
}: SuggestionCategoryBarProps) => {
  const navId = useId();
  if (categories.length <= 1) return null;

  return (
    <nav
      aria-label={`${navLabel} (${navId})`}
      className="flex flex-wrap items-center justify-center gap-1"
    >
      <button
        type="button"
        aria-pressed={activeCategory === "__all__"}
        onClick={() => onSelect("__all__")}
        className={assistantHomeCategoryTabVariants({ active: activeCategory === "__all__" })}
      >
        {allLabel}
      </button>
      {categories.map((category) => (
        <button
          key={category}
          type="button"
          aria-pressed={activeCategory === category}
          onClick={() => onSelect(category)}
          className={assistantHomeCategoryTabVariants({ active: activeCategory === category })}
        >
          {category}
        </button>
      ))}
    </nav>
  );
};

const HomeSuggestionChip = ({
  item,
  onSelect,
}: {
  item: AssistantHomeSuggestion;
  onSelect: () => void;
}) => (
  <button
    type="button"
    title={item.description ?? item.prompt}
    data-slot="assistant-home-suggestion"
    onClick={onSelect}
    className={assistantHomeSuggestionCardClass}
  >
    {item.icon && (
      <span className="inline-flex shrink-0 text-muted-foreground" aria-hidden="true">
        {item.icon}
      </span>
    )}
    <span className="truncate">{item.title}</span>
  </button>
);

interface AssistantHomeSuggestionsGridProps {
  suggestions: readonly AssistantHomeSuggestion[];
  labels: AssistantHomeScreenLabels;
  onSelectSuggestion: (item: AssistantHomeSuggestion) => void;
}

const AssistantHomeSuggestionsGrid = ({
  suggestions,
  labels,
  onSelectSuggestion,
}: AssistantHomeSuggestionsGridProps) => {
  const sectionId = useId();
  const [activeCategory, setActiveCategory] = useState("__all__");
  const categories = useMemo(() => extractSuggestionCategories(suggestions), [suggestions]);
  const visible = useMemo(
    () =>
      activeCategory === "__all__"
        ? suggestions
        : suggestions.filter((item) => item.category === activeCategory),
    [suggestions, activeCategory],
  );
  if (suggestions.length === 0) return null;

  return (
    <section
      aria-label={`${labels.suggestionsSectionTitle} (${sectionId})`}
      data-slot="assistant-home-suggestions"
      className="flex w-full flex-col items-center gap-2.5"
    >
      <SuggestionCategoryBar
        categories={categories}
        activeCategory={activeCategory}
        allLabel={labels.allCategories}
        navLabel={labels.categoryNavLabel}
        onSelect={setActiveCategory}
      />
      <div className="flex max-w-[620px] flex-wrap items-center justify-center gap-x-2 gap-y-1.5">
        {visible.map((item) => (
          <HomeSuggestionChip key={item.id} item={item} onSelect={() => onSelectSuggestion(item)} />
        ))}
      </div>
    </section>
  );
};
const resolveInitialModelId = (
  defaultId: string | undefined,
  model: AssistantHomeScreenData,
): string => defaultId ?? model.models?.[0]?.id ?? "";

const useAssistantHomeState = <TSource,>(props: AssistantHomeScreenProps<TSource>) => {
  const adapted = useAdaptedData<AssistantHomeScreenData, TSource>(props);
  const model = useMemo<AssistantHomeScreenData>(() => adapted ?? {}, [adapted]);
  const labels = useMemo(
    () => ({ ...DEFAULT_ASSISTANT_HOME_LABELS, ...props.labels }),
    [props.labels],
  );
  const [prompt, setPrompt] = useHomeControlledState(
    props.prompt,
    props.defaultPrompt ?? "",
    props.onPromptChange,
  );
  const fallbackModel = resolveInitialModelId(props.defaultSelectedModelId, model);
  const [modelId, setModelId] = useHomeControlledState(
    props.selectedModelId,
    fallbackModel,
    props.onModelChange,
  );
  const [toolIds, setToolIds] = useHomeControlledState<readonly string[]>(
    props.enabledToolIds,
    props.defaultEnabledToolIds ?? getDefaultToolIds(model.tools),
  );
  const [appIds, setAppIds] = useHomeControlledState<readonly string[]>(
    props.enabledAppIds,
    props.defaultEnabledAppIds ?? getDefaultAppIds(model.apps),
  );
  const [recentPrompts, setRecentPrompts] = useState<readonly string[]>([]);
  const resolvedStatus = resolveDataStatus(props.status, isAssistantHomeDataEmpty(adapted));
  return {
    model,
    labels,
    prompt,
    setPrompt,
    modelId: modelId || fallbackModel,
    setModelId,
    toolIds,
    setToolIds,
    appIds,
    setAppIds,
    recentPrompts,
    setRecentPrompts,
    resolvedStatus,
  };
};

const useAssistantHomeActions = <TSource,>(
  props: AssistantHomeScreenProps<TSource>,
  s: ReturnType<typeof useAssistantHomeState<TSource>>,
  textareaRef: RefObject<HTMLTextAreaElement | null>,
) => ({
  onToggleTool: (id: string) => {
    const nextEnabled = !s.toolIds.includes(id);
    s.setToolIds(toggleStringId(s.toolIds, id));
    props.onToggleTool?.(id, nextEnabled);
  },
  onToggleApp: (id: string) => {
    const nextEnabled = !s.appIds.includes(id);
    s.setAppIds(toggleStringId(s.appIds, id));
    props.onToggleApp?.(id, nextEnabled);
  },
  onSelectSuggestion: (item: AssistantHomeSuggestion) => {
    s.setPrompt(item.prompt);
    props.onSelectSuggestion?.(item);
    textareaRef.current?.focus();
  },
  onSubmit: () => {
    const trimmed = s.prompt.trim();
    if (!trimmed) return;
    s.setRecentPrompts((prev) => [...prev, trimmed]);
    props.onSendPrompt?.({
      prompt: trimmed,
      modelId: s.modelId,
      enabledToolIds: s.toolIds,
      enabledAppIds: s.appIds,
    });
    s.setPrompt("");
  },
});

const AssistantHomeHero = ({
  eyebrow,
  greeting,
  subtitle,
}: {
  eyebrow?: string;
  greeting?: string;
  subtitle?: string;
}) => {
  if (!eyebrow && !greeting && !subtitle) return null;
  return (
    <header className="flex flex-col items-center gap-1.5 text-center">
      {eyebrow && <span className="text-xs font-medium text-muted-foreground">{eyebrow}</span>}
      {greeting && (
        <h2 className="m-0 text-[26px] font-medium tracking-[-0.025em] text-foreground @[640px]:text-[28px]">
          {greeting}
        </h2>
      )}
      {subtitle && (
        <p className="m-0 max-w-md text-[13px] leading-relaxed text-muted-foreground">{subtitle}</p>
      )}
    </header>
  );
};

const AssistantHomeThreadPreview = ({
  prompts,
  modelName,
}: {
  prompts: readonly string[];
  modelName?: string;
}) => {
  if (prompts.length === 0) return null;
  return (
    <div className="flex w-full flex-col gap-3">
      {prompts.map((text, index) => (
        <div key={`${index}-${text}`} className="flex flex-col gap-2">
          <div className="ml-auto max-w-[82%] rounded-2xl bg-secondary px-4 py-2.5 text-sm leading-relaxed text-foreground">
            {text}
          </div>
          <div className="max-w-[88%] rounded-2xl bg-card px-4 py-2.5 text-xs leading-relaxed text-muted-foreground shadow-xs">
            <span className="font-medium text-foreground">{modelName ?? "Assistant"}</span>
            <span> · 已收到任务，正在整合上下文并准备回复。</span>
          </div>
        </div>
      ))}
    </div>
  );
};

interface AssistantHomeBodyProps {
  textareaRef: RefObject<HTMLTextAreaElement | null>;
  model: AssistantHomeScreenData;
  labels: AssistantHomeScreenLabels;
  prompt: string;
  modelId: string;
  toolIds: readonly string[];
  appIds: readonly string[];
  recentPrompts: readonly string[];
  formatValue?: (value: number) => string;
  onPromptChange: (value: string) => void;
  onToggleTool: (id: string) => void;
  onSelectModel: (id: string) => void;
  onSubmit: () => void;
  onToggleApp: (id: string) => void;
  onSelectSuggestion: (item: AssistantHomeSuggestion) => void;
}

const AssistantHomeBody = (p: AssistantHomeBodyProps) => {
  const activeModel = p.model.models?.find((item) => item.id === p.modelId);
  return (
    <div
      // oxlint-disable-next-line jsx-a11y/no-noninteractive-tabindex
      tabIndex={0}
      className={assistantHomeScrollClass}
    >
      <div className="my-auto flex w-full max-w-[672px] flex-col gap-6 pb-8">
        <AssistantHomeHero
          eyebrow={p.model.greetingEyebrow}
          greeting={p.model.greeting}
          subtitle={p.model.subtitle}
        />
        <AssistantHomeThreadPreview prompts={p.recentPrompts} modelName={activeModel?.name} />
        <div className={assistantHomeComposerTrayClass}>
          <AssistantHomeComposer
            textareaRef={p.textareaRef}
            prompt={p.prompt}
            placeholder={p.model.placeholder ?? p.labels.promptPlaceholder}
            tools={p.model.tools ?? []}
            enabledToolIds={p.toolIds}
            models={p.model.models ?? []}
            selectedModelId={p.modelId}
            labels={p.labels}
            onPromptChange={p.onPromptChange}
            onToggleTool={p.onToggleTool}
            onSelectModel={p.onSelectModel}
            onSubmit={p.onSubmit}
          />
          <AssistantHomeAppsBar
            apps={p.model.apps ?? []}
            enabledAppIds={p.appIds}
            labels={p.labels}
            formatValue={p.formatValue}
            onToggleApp={p.onToggleApp}
          />
        </div>
        <AssistantHomeSuggestionsGrid
          suggestions={p.model.suggestions ?? []}
          labels={p.labels}
          onSelectSuggestion={p.onSelectSuggestion}
        />
      </div>
    </div>
  );
};

export const AssistantHomeScreen = <TSource = AssistantHomeScreenData,>(
  props: AssistantHomeScreenProps<TSource>,
) => {
  const s = useAssistantHomeState(props);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const actions = useAssistantHomeActions(props, s, textareaRef);
  const content = (
    <div
      {...stripAssistantHomeProps(props)}
      data-slot="assistant-home-screen"
      className={cn(assistantHomeRootVariants({ inShell: Boolean(props.shell) }), props.className)}
      style={props.style}
    >
      <DataState
        status={s.resolvedStatus}
        error={props.error}
        onRetry={props.onRetry}
        loadingState={props.loadingState}
        emptyState={props.emptyState}
        errorState={props.errorState}
        labels={s.labels}
        className="flex min-h-full flex-1 flex-col"
      >
        <AssistantHomeBody
          textareaRef={textareaRef}
          model={s.model}
          labels={s.labels}
          prompt={s.prompt}
          modelId={s.modelId}
          toolIds={s.toolIds}
          appIds={s.appIds}
          recentPrompts={s.recentPrompts}
          formatValue={props.formatValue}
          onPromptChange={s.setPrompt}
          onSelectModel={s.setModelId}
          {...actions}
        />
      </DataState>
    </div>
  );
  return props.shell ? (
    <AppShell frame={props.shell} data={props.shellData} defaultWorkspaceOpen={false}>
      {content}
    </AppShell>
  ) : (
    content
  );
};
