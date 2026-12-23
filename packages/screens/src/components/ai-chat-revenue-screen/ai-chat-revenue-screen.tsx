"use client";

/**
 * AiChatRevenueScreen：以图表作答的营收分析对话台。
 * 在对话流中内嵌 KPI 指标卡与可切换分析视图（周度同比双折线图、按大区拆分横向占比条、
 * 营收预测趋势线与置信区间阴影带），支持时间范围筛选、追问提交与可选 AppShell 外壳包裹。
 */
import { cn } from "@matt-ui/utils";
import { useId, useMemo, useState } from "react";
import { AppShell } from "../app-shell-inset/index.js";
import { DataState, resolveDataStatus, useAdaptedData } from "@matt-ui/ui/data-state";
import {
  DEFAULT_REVENUE_SCREEN_LABELS,
  defaultFormatRevenueValue,
  isRevenueScreenDataEmpty,
  stripRevenueControlProps,
  useRevenueControlledState,
} from "./ai-chat-revenue-screen.a-model.js";
import { RevenueHeaderBar } from "./ai-chat-revenue-screen.b-region.js";
import { RevenueMessageStream, RevenuePromptComposer } from "./ai-chat-revenue-screen.c-thread.js";
import type {
  AiChatRevenueScreenBaseProps,
  AiChatRevenueScreenData,
  AiChatRevenueScreenProps,
  RevenueAnalysisView,
  RevenueChatMessage,
  RevenueRegionItem,
} from "./ai-chat-revenue-screen.types.js";
import {
  revenueScreenRootVariants,
  revenueScrollAreaClass,
} from "./ai-chat-revenue-screen.variants.js";

const EMPTY_DATA: AiChatRevenueScreenData = {
  title: "",
  messages: [],
  yoySeries: [],
  regions: [],
  forecastSeries: [],
};

const useRevenueControls = (
  props: AiChatRevenueScreenBaseProps,
  model: AiChatRevenueScreenData,
) => {
  const [activeView, setActiveView] = useRevenueControlledState<RevenueAnalysisView>(
    props.activeView,
    props.defaultActiveView ?? "yoy",
    props.onViewChange,
  );
  const [activeRange, setActiveRange] = useRevenueControlledState<string>(
    props.range,
    props.defaultRange ?? model.ranges?.[0]?.id ?? "90d",
    props.onRangeChange,
  );
  const [selectedRegionId, setSelectedRegionId] = useRevenueControlledState<string>(
    props.selectedRegionId,
    props.defaultSelectedRegionId ?? model.regions[0]?.id ?? "",
    undefined,
  );
  return {
    activeView,
    setActiveView,
    activeRange,
    setActiveRange,
    selectedRegionId,
    setSelectedRegionId,
  };
};

const useRevenueScreenState = <TSource,>(props: AiChatRevenueScreenProps<TSource>) => {
  const adapted = useAdaptedData<AiChatRevenueScreenData, TSource>(props);
  const model = adapted ?? EMPTY_DATA;
  const labels = useMemo(
    () => ({ ...DEFAULT_REVENUE_SCREEN_LABELS, ...props.labels }),
    [props.labels],
  );
  const resolvedStatus = resolveDataStatus(props.status, isRevenueScreenDataEmpty(adapted));
  const controls = useRevenueControls(props, model);
  const [extraMessages, setExtraMessages] = useState<RevenueChatMessage[]>([]);
  const allMessages = useMemo(
    () => [...model.messages, ...extraMessages],
    [model.messages, extraMessages],
  );
  const handleSelectRegion = (region: RevenueRegionItem) => {
    controls.setSelectedRegionId(region.id);
    props.onSelectRegion?.(region);
  };
  const handleSubmitPrompt = (prompt: string) => {
    setExtraMessages((prev) => [
      ...prev,
      {
        id: `user-followup-${prev.length + 1}`,
        role: "user",
        content: prompt,
        timestamp: labels.justNow,
      },
    ]);
    props.onSendPrompt?.(prompt, { range: controls.activeRange, view: controls.activeView });
  };
  return {
    model,
    labels,
    resolvedStatus,
    allMessages,
    handleSelectRegion,
    handleSubmitPrompt,
    ...controls,
  };
};

type RevenueDerivedState = ReturnType<typeof useRevenueScreenState>;

interface RevenueSurfaceProps {
  props: AiChatRevenueScreenBaseProps;
  s: RevenueDerivedState;
  uid: string;
  inShell: boolean;
  formatValue: (v: number) => string;
}

const RevenueScrollThread = ({
  props,
  s,
  uid,
  formatValue,
}: Omit<RevenueSurfaceProps, "inShell">) => (
  <section
    aria-label={`${s.labels.threadRegion} (${uid})`}
    // oxlint-disable-next-line jsx-a11y/no-noninteractive-tabindex
    tabIndex={0}
    className={revenueScrollAreaClass}
  >
    <RevenueMessageStream
      messages={s.allMessages}
      activeView={s.activeView}
      yoySeries={s.model.yoySeries}
      regions={s.model.regions}
      forecastSeries={s.model.forecastSeries}
      forecastTarget={s.model.forecastTarget}
      selectedRegionId={s.selectedRegionId}
      labels={s.labels}
      formatValue={formatValue}
      onViewChange={s.setActiveView}
      onSelectRegion={s.handleSelectRegion}
      onSelectPoint={props.onSelectPoint}
    />
  </section>
);

const RevenueScreenSurface = ({ props, s, uid, inShell, formatValue }: RevenueSurfaceProps) => (
  <div
    data-slot="ai-chat-revenue-screen-body"
    data-view={s.activeView}
    data-range={s.activeRange}
    className={revenueScreenRootVariants({ inShell })}
  >
    <DataState
      status={s.resolvedStatus}
      error={props.error}
      onRetry={props.onRetry}
      loadingState={props.loadingState}
      emptyState={props.emptyState}
      errorState={props.errorState}
      labels={s.labels}
      className="flex min-h-0 flex-1 flex-col"
    >
      <RevenueHeaderBar
        title={s.model.title}
        subtitle={s.model.subtitle}
        datasetLabel={s.model.datasetLabel}
        ranges={s.model.ranges ?? []}
        activeRange={s.activeRange}
        labels={s.labels}
        onRangeChange={s.setActiveRange}
        onExport={props.onExport ? () => props.onExport?.(s.activeView, s.activeRange) : undefined}
      />
      <RevenueScrollThread props={props} s={s} uid={uid} formatValue={formatValue} />
      <RevenuePromptComposer
        followUps={s.model.followUps ?? []}
        labels={s.labels}
        onSubmitPrompt={s.handleSubmitPrompt}
      />
    </DataState>
  </div>
);

export const AiChatRevenueScreen = <TSource = AiChatRevenueScreenData,>(
  props: AiChatRevenueScreenProps<TSource>,
) => {
  const uid = useId();
  const inShell = Boolean(props.shell);
  const formatValue = props.formatValue ?? defaultFormatRevenueValue;
  const s = useRevenueScreenState(props);
  const body = (
    <RevenueScreenSurface
      props={props}
      s={s}
      uid={uid}
      inShell={inShell}
      formatValue={formatValue}
    />
  );

  return (
    <div
      {...stripRevenueControlProps(props)}
      data-slot="ai-chat-revenue-screen"
      data-status={s.resolvedStatus}
      data-shell={props.shell || "none"}
      aria-busy={s.resolvedStatus === "loading" || undefined}
      className={cn("w-full min-w-0", props.className)}
    >
      {props.shell ? (
        <AppShell
          frame={props.shell}
          data={props.shellData}
          defaultSidebarCollapsed
          showWorkspace={false}
          header={false}
        >
          {body}
        </AppShell>
      ) : (
        body
      )}
    </div>
  );
};
