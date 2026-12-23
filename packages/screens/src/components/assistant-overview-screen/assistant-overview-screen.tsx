"use client";

import { cn } from "@matt-ui/utils";
import { useMemo } from "react";
import { AppShell } from "../app-shell-inset/index.js";
import { DataState, resolveDataStatus, useAdaptedData } from "@matt-ui/ui/data-state";
import {
  DEFAULT_ASSISTANT_OVERVIEW_LABELS,
  isAssistantOverviewDataEmpty,
  stripAssistantOverviewProps,
  useOverviewControlledState,
} from "./assistant-overview-screen.a-model.js";
import { AssistantOverviewHeader } from "./assistant-overview-screen.b-header.js";
import { OverviewActivityCard, OverviewQuotaCard } from "./assistant-overview-screen.c-metrics.js";
import {
  OverviewGeneratedFilesCard,
  OverviewRecentChatsCard,
} from "./assistant-overview-screen.d-lists.js";
import { OverviewComparisonCard } from "./assistant-overview-screen.e-comparison.js";
import type {
  AssistantOverviewChatItem,
  AssistantOverviewDayActivity,
  AssistantOverviewFileItem,
  AssistantOverviewScreenData,
  AssistantOverviewScreenLabels,
  AssistantOverviewScreenProps,
} from "./assistant-overview-screen.types.js";
import {
  assistantOverviewRootVariants,
  assistantOverviewScrollClass,
} from "./assistant-overview-screen.variants.js";

const mergeOverviewLabels = (
  custom?: Partial<AssistantOverviewScreenLabels>,
): AssistantOverviewScreenLabels => ({
  ...DEFAULT_ASSISTANT_OVERVIEW_LABELS,
  ...custom,
  fileKindLabels: {
    ...DEFAULT_ASSISTANT_OVERVIEW_LABELS.fileKindLabels,
    ...custom?.fileKindLabels,
  },
});

const resolveOverviewDefaultDay = (
  preferred: string | undefined,
  days?: readonly AssistantOverviewDayActivity[],
): string => preferred ?? days?.[days.length - 1]?.date ?? "";

const useAssistantOverviewState = <TSource,>(props: AssistantOverviewScreenProps<TSource>) => {
  const adapted = useAdaptedData<AssistantOverviewScreenData, TSource>(props);
  const model = useMemo<AssistantOverviewScreenData>(() => adapted ?? {}, [adapted]);
  const labels = useMemo(() => mergeOverviewLabels(props.labels), [props.labels]);
  const [prompt, setPrompt] = useOverviewControlledState(
    props.prompt,
    props.defaultPrompt ?? "",
    props.onPromptChange,
  );
  const fallbackMode = props.defaultActiveModeId ?? model.quickModes?.[0]?.id ?? "";
  const [modeId, setModeId] = useOverviewControlledState(
    props.activeModeId,
    fallbackMode,
    props.onModeChange,
  );
  const [selectedDay, setSelectedDay] = useOverviewControlledState(
    props.selectedDayDate,
    resolveOverviewDefaultDay(props.defaultSelectedDayDate, model.dailyActivity),
  );
  const resolvedMode = modeId || fallbackMode;
  const onQuickSubmit = () => {
    const trimmed = prompt.trim();
    if (!trimmed) return;
    props.onQuickPrompt?.(trimmed, resolvedMode || undefined);
    setPrompt("");
  };
  const onSelectDay = (day: AssistantOverviewDayActivity) => {
    setSelectedDay(day.date);
    props.onSelectDay?.(day);
  };
  return {
    model,
    labels,
    prompt,
    setPrompt,
    modeId: resolvedMode,
    setModeId,
    selectedDay,
    onQuickSubmit,
    onSelectDay,
    resolvedStatus: resolveDataStatus(props.status, isAssistantOverviewDataEmpty(adapted)),
  };
};

interface AssistantOverviewBodyProps {
  model: AssistantOverviewScreenData;
  labels: AssistantOverviewScreenLabels;
  prompt: string;
  modeId: string;
  selectedDay: string;
  formatValue?: (value: number) => string;
  onPromptChange: (value: string) => void;
  onSelectMode: (id: string) => void;
  onQuickSubmit: () => void;
  onSelectDay: (day: AssistantOverviewDayActivity) => void;
  onOpenChat?: (chat: AssistantOverviewChatItem) => void;
  onOpenFile?: (file: AssistantOverviewFileItem) => void;
  onManageQuota?: () => void;
}

const OverviewWidgetsGrid = (p: AssistantOverviewBodyProps) => (
  <div className="grid w-full grid-cols-1 gap-2.5 @[680px]:grid-cols-4">
    <div className="@[680px]:col-span-2">
      <OverviewActivityCard
        days={p.model.dailyActivity ?? []}
        selectedDate={p.selectedDay}
        periodLabel={p.model.periodLabel}
        labels={p.labels}
        formatValue={p.formatValue}
        onSelectDay={p.onSelectDay}
      />
    </div>
    <div className="@[680px]:col-span-2">
      <OverviewRecentChatsCard
        chats={p.model.recentChats ?? []}
        labels={p.labels}
        formatValue={p.formatValue}
        onOpenChat={p.onOpenChat}
      />
    </div>
    <div className="@[680px]:col-span-1">
      <OverviewQuotaCard
        quota={p.model.quota}
        labels={p.labels}
        formatValue={p.formatValue}
        onManageQuota={p.onManageQuota}
      />
    </div>
    <div className="@[680px]:col-span-2">
      <OverviewGeneratedFilesCard
        files={p.model.generatedFiles ?? []}
        labels={p.labels}
        formatValue={p.formatValue}
        onOpenFile={p.onOpenFile}
      />
    </div>
    <div className="@[680px]:col-span-1">
      <OverviewComparisonCard
        items={p.model.monthlyComparisons ?? []}
        labels={p.labels}
        formatValue={p.formatValue}
      />
    </div>
  </div>
);

const AssistantOverviewBody = (p: AssistantOverviewBodyProps) => (
  <div
    // oxlint-disable-next-line jsx-a11y/no-noninteractive-tabindex
    tabIndex={0}
    className={assistantOverviewScrollClass}
  >
    <div className="my-auto flex w-full max-w-[880px] flex-col items-center gap-7 pb-4">
      <AssistantOverviewHeader
        title={p.model.title}
        subtitle={p.model.subtitle}
        periodLabel={p.model.periodLabel}
        prompt={p.prompt}
        placeholder={p.model.quickPromptPlaceholder ?? p.labels.quickPromptPlaceholder}
        modes={p.model.quickModes ?? []}
        activeModeId={p.modeId}
        labels={p.labels}
        onPromptChange={p.onPromptChange}
        onSelectMode={p.onSelectMode}
        onSubmit={p.onQuickSubmit}
      />
      <OverviewWidgetsGrid {...p} />
    </div>
  </div>
);

export const AssistantOverviewScreen = <TSource = AssistantOverviewScreenData,>(
  props: AssistantOverviewScreenProps<TSource>,
) => {
  const s = useAssistantOverviewState(props);
  const content = (
    <div
      {...stripAssistantOverviewProps(props)}
      data-slot="assistant-overview-screen"
      className={cn(
        assistantOverviewRootVariants({ inShell: Boolean(props.shell) }),
        props.className,
      )}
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
        <AssistantOverviewBody
          model={s.model}
          labels={s.labels}
          prompt={s.prompt}
          modeId={s.modeId}
          selectedDay={s.selectedDay}
          formatValue={props.formatValue}
          onPromptChange={s.setPrompt}
          onSelectMode={s.setModeId}
          onQuickSubmit={s.onQuickSubmit}
          onSelectDay={s.onSelectDay}
          onOpenChat={props.onOpenChat}
          onOpenFile={props.onOpenFile}
          onManageQuota={props.onManageQuota}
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
