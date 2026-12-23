"use client";

/**
 * AiChatSpendScreen：AI 成本分析与预算沙盘对话台。
 * 展示按供应商与模型的推理开销占比、周度消耗与优化预测曲线，
 * 并内置三杠杆交互沙盘（轻量模型路由比例、提示词缓存命中率、批量任务折扣开关与比例），
 * 拖动杠杆实时重算月度节省额与预测曲线，支持 onApplyPlan 应用方案。
 */
import { cn } from "@matt-ui/utils";
import { useId, useMemo, useState } from "react";
import { AppShell } from "../app-shell-inset/index.js";
import { DataState, resolveDataStatus, useAdaptedData } from "@matt-ui/ui/data-state";
import {
  DEFAULT_SPEND_SCREEN_LABELS,
  defaultFormatSpendValue,
  isSpendScreenDataEmpty,
  mergeSpendLevers,
  simulateSpendPlan,
  stripSpendControlProps,
  useSpendControlledState,
} from "./ai-chat-spend-screen.a-model.js";
import { SpendBreakdownCard, SpendTrendChart } from "./ai-chat-spend-screen.b-charts.js";
import { SpendSandboxPanel } from "./ai-chat-spend-screen.c-sandbox.js";
import {
  SpendHeaderBar,
  SpendMessageList,
  SpendPromptComposer,
  SpendSummaryStrip,
} from "./ai-chat-spend-screen.d-thread.js";
import type {
  AiChatSpendScreenBaseProps,
  AiChatSpendScreenData,
  AiChatSpendScreenProps,
  SpendBreakdownDimension,
  SpendChatMessage,
  SpendOptimizationLevers,
} from "./ai-chat-spend-screen.types.js";
import { spendScreenRootVariants, spendScrollAreaClass } from "./ai-chat-spend-screen.variants.js";

const EMPTY_SPEND_DATA: AiChatSpendScreenData = {
  title: "",
  monthlyBudget: 0,
  baselineMonthlySpend: 0,
  allocations: [],
  weeklyTrend: [],
  messages: [],
};

const useSpendScreenState = <TSource,>(props: AiChatSpendScreenProps<TSource>) => {
  const adapted = useAdaptedData<AiChatSpendScreenData, TSource>(props);
  const model = adapted ?? EMPTY_SPEND_DATA;
  const labels = useMemo(
    () => ({ ...DEFAULT_SPEND_SCREEN_LABELS, ...props.labels }),
    [props.labels],
  );
  const resolvedStatus = resolveDataStatus(props.status, isSpendScreenDataEmpty(adapted));
  const initialLevers = useMemo(
    () => mergeSpendLevers(props.defaultLevers ?? model.defaultLevers),
    [props.defaultLevers, model.defaultLevers],
  );
  const [levers, setLevers] = useSpendControlledState<SpendOptimizationLevers>(
    props.levers,
    initialLevers,
    props.onLeversChange,
  );
  const [dimension, setDimension] = useSpendControlledState<SpendBreakdownDimension>(
    props.breakdownBy,
    props.defaultBreakdownBy ?? "provider",
    props.onBreakdownByChange,
  );
  const [applied, setApplied] = useState(false);
  const [extraMessages, setExtraMessages] = useState<SpendChatMessage[]>([]);
  const result = useMemo(
    () =>
      simulateSpendPlan(model.baselineMonthlySpend, model.weeklyTrend, levers, model.leverWeights),
    [model.baselineMonthlySpend, model.weeklyTrend, levers, model.leverWeights],
  );
  const allMessages = useMemo(
    () => [...model.messages, ...extraMessages],
    [model.messages, extraMessages],
  );

  return {
    model,
    labels,
    resolvedStatus,
    initialLevers,
    levers,
    setLevers,
    dimension,
    setDimension,
    applied,
    setApplied,
    result,
    allMessages,
    setExtraMessages,
  };
};

type SpendDerivedState = ReturnType<typeof useSpendScreenState>;

interface SpendSurfaceProps {
  props: AiChatSpendScreenBaseProps;
  s: SpendDerivedState;
  uid: string;
  inShell: boolean;
  formatValue: (v: number) => string;
}

const useSpendActions = (props: AiChatSpendScreenBaseProps, s: SpendDerivedState) => ({
  updateLevers: (patch: Partial<SpendOptimizationLevers>) => {
    s.setApplied(false);
    s.setLevers({ ...s.levers, ...patch });
  },
  handleReset: () => {
    s.setApplied(false);
    s.setLevers(s.initialLevers);
    props.onResetLevers?.(s.initialLevers);
  },
  handleApply: () => {
    s.setApplied(true);
    props.onApplyPlan?.({ levers: s.levers, result: s.result });
  },
  handleSend: (prompt: string) => {
    s.setExtraMessages((prev) => [
      ...prev,
      {
        id: `spend-user-${prev.length + 1}`,
        role: "user",
        content: prompt,
        timestamp: s.labels.justNow,
      },
    ]);
    props.onSendPrompt?.(prompt, { levers: s.levers, result: s.result });
  },
});

const SpendThreadBody = ({
  s,
  uid,
  formatValue,
  actions,
}: {
  s: SpendDerivedState;
  uid: string;
  formatValue: (v: number) => string;
  actions: ReturnType<typeof useSpendActions>;
}) => (
  <section
    aria-label={`${s.labels.threadRegion} (${uid})`}
    // oxlint-disable-next-line jsx-a11y/no-noninteractive-tabindex
    tabIndex={0}
    className={spendScrollAreaClass}
  >
    <div className="mx-auto flex w-full max-w-[700px] flex-col gap-4">
      <SpendMessageList messages={s.allMessages} labels={s.labels} />
      <SpendSummaryStrip result={s.result} labels={s.labels} formatValue={formatValue} />
      <SpendSandboxPanel
        uid={uid}
        levers={s.levers}
        result={s.result}
        applied={s.applied}
        labels={s.labels}
        formatValue={formatValue}
        onUpdateLevers={actions.updateLevers}
        onReset={actions.handleReset}
        onApply={actions.handleApply}
      />
      <SpendTrendChart result={s.result} labels={s.labels} formatValue={formatValue} />
      <SpendBreakdownCard
        allocations={s.model.allocations}
        dimension={s.dimension}
        labels={s.labels}
        formatValue={formatValue}
        onDimensionChange={s.setDimension}
      />
    </div>
  </section>
);

const SpendScreenSurface = ({ props, s, uid, inShell, formatValue }: SpendSurfaceProps) => {
  const actions = useSpendActions(props, s);
  return (
    <div data-slot="ai-chat-spend-screen-body" className={spendScreenRootVariants({ inShell })}>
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
        <SpendHeaderBar
          title={s.model.title}
          subtitle={s.model.subtitle}
          billingPeriod={s.model.billingPeriod}
          monthlyBudget={s.model.monthlyBudget}
          projectedMonthly={s.result.projectedMonthly}
          labels={s.labels}
          formatValue={formatValue}
        />
        <SpendThreadBody s={s} uid={uid} formatValue={formatValue} actions={actions} />
        <SpendPromptComposer
          followUps={s.model.followUps ?? []}
          labels={s.labels}
          onSubmitPrompt={actions.handleSend}
        />
      </DataState>
    </div>
  );
};

export const AiChatSpendScreen = <TSource = AiChatSpendScreenData,>(
  props: AiChatSpendScreenProps<TSource>,
) => {
  const uid = useId();
  const inShell = Boolean(props.shell);
  const formatValue = props.formatValue ?? defaultFormatSpendValue;
  const s = useSpendScreenState(props);
  const body = (
    <SpendScreenSurface props={props} s={s} uid={uid} inShell={inShell} formatValue={formatValue} />
  );

  return (
    <div
      {...stripSpendControlProps(props)}
      data-slot="ai-chat-spend-screen"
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
