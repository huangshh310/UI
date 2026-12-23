"use client";

import { cn } from "@matt-ui/utils";
import { useMemo, useRef, useState, type RefObject } from "react";
import { AppShell } from "../app-shell-inset/index.js";
import { DataState, resolveDataStatus, useAdaptedData } from "@matt-ui/ui/data-state";
import {
  DEFAULT_ASSISTANT_HOME_LABELS,
  getDefaultAppIds,
  getDefaultToolIds,
  isAssistantHomeDataEmpty,
  stripAssistantHomeProps,
  toggleStringId,
  useHomeControlledState,
} from "./assistant-home-screen.a-model.js";
import { AssistantHomeComposer } from "./assistant-home-screen.b-composer.js";
import {
  AssistantHomeAppsBar,
  AssistantHomeSuggestionsGrid,
} from "./assistant-home-screen.c-panels.js";
import type {
  AssistantHomeScreenData,
  AssistantHomeScreenLabels,
  AssistantHomeScreenProps,
  AssistantHomeSuggestion,
} from "./assistant-home-screen.types.js";
import {
  assistantHomeComposerTrayClass,
  assistantHomeRootVariants,
  assistantHomeScrollClass,
} from "./assistant-home-screen.variants.js";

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
