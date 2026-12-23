"use client";

/**
 * AiChatRevenueScreen 头部、KPI 卡片网格、对话流与追问输入框。
 */
import {
  ArrowUp,
  ArrowUpRight,
  ChevronDown,
  LayoutGrid,
  Mic,
  Plus,
  ShieldCheck,
} from "lucide-react";
import { useState, type FormEvent } from "react";
import { RevenueAnalyticsCard } from "./ai-chat-revenue-screen.b-views.js";
import type {
  AiChatRevenueScreenLabels,
  RevenueAnalysisView,
  RevenueChatMessage,
  RevenueForecastPoint,
  RevenueKpiMetric,
  RevenueRegionItem,
  RevenueYoyPoint,
} from "./ai-chat-revenue-screen.types.js";
import {
  revenueChipButtonClass,
  revenueComposerCardClass,
  revenueDeltaBadgeVariants,
  revenueHairlineCardClass,
  revenueInputClass,
  revenuePrimaryButtonClass,
} from "./ai-chat-revenue-screen.variants.js";

const RevenueKpiGrid = ({
  kpis,
  formatValue,
}: {
  kpis: readonly RevenueKpiMetric[];
  formatValue: (v: number) => string;
}) => (
  <div data-slot="revenue-kpi-grid" className="grid grid-cols-2 gap-2.5 @[680px]:grid-cols-4">
    {kpis.map((item) => (
      <div key={item.id} className={`${revenueHairlineCardClass} flex flex-col gap-1 p-3`}>
        <span className="text-[11px] text-muted-foreground">{item.label}</span>
        <div className="flex items-baseline justify-between gap-1.5">
          <span className="text-[16px] font-semibold tracking-tight text-foreground tabular-nums">
            {item.formattedValue ?? formatValue(item.value)}
          </span>
          <span className={revenueDeltaBadgeVariants({ trend: item.trend })}>{item.delta}</span>
        </div>
        {item.note && (
          <span className="truncate text-[10.5px] text-muted-foreground">{item.note}</span>
        )}
      </div>
    ))}
  </div>
);

interface AssistantTurnProps {
  message: RevenueChatMessage;
  activeView: RevenueAnalysisView;
  yoySeries: readonly RevenueYoyPoint[];
  regions: readonly RevenueRegionItem[];
  forecastSeries: readonly RevenueForecastPoint[];
  forecastTarget?: number;
  selectedRegionId: string;
  labels: AiChatRevenueScreenLabels;
  formatValue: (v: number) => string;
  onViewChange: (view: RevenueAnalysisView) => void;
  onSelectRegion: (region: RevenueRegionItem) => void;
  onSelectPoint?: (point: RevenueYoyPoint) => void;
}

const RevenueAssistantTurn = (p: AssistantTurnProps) => (
  <article data-slot="revenue-assistant-turn" className="flex flex-col gap-3">
    <div className="flex items-center gap-1.5 text-[12px] text-muted-foreground">
      <LayoutGrid aria-hidden="true" className="size-3.5 text-signal" />
      <span className="font-medium text-foreground">{p.labels.analystRole}</span>
      {p.message.timestamp && (
        <span className="text-[11px] tabular-nums">{p.message.timestamp}</span>
      )}
    </div>
    <p className="m-0 text-[13px] leading-[1.65] text-foreground">{p.message.content}</p>
    {p.message.kpis && p.message.kpis.length > 0 && (
      <RevenueKpiGrid kpis={p.message.kpis} formatValue={p.formatValue} />
    )}
    {p.message.showAnalytics && (
      <RevenueAnalyticsCard
        activeView={p.activeView}
        yoySeries={p.yoySeries}
        regions={p.regions}
        forecastSeries={p.forecastSeries}
        forecastTarget={p.forecastTarget}
        selectedRegionId={p.selectedRegionId}
        labels={p.labels}
        formatValue={p.formatValue}
        onViewChange={p.onViewChange}
        onSelectRegion={p.onSelectRegion}
        onSelectPoint={p.onSelectPoint}
      />
    )}
    {p.message.insights && p.message.insights.length > 0 && (
      <ul className="m-0 flex list-disc flex-col gap-1 pl-4 text-[12px] leading-relaxed text-muted-foreground">
        {p.message.insights.map((line) => (
          <li key={line}>{line}</li>
        ))}
      </ul>
    )}
    {p.message.sourceNote && (
      <div className="text-[11px] text-muted-foreground">{p.message.sourceNote}</div>
    )}
  </article>
);

export interface RevenueMessageStreamProps {
  messages: readonly RevenueChatMessage[];
  activeView: RevenueAnalysisView;
  yoySeries: readonly RevenueYoyPoint[];
  regions: readonly RevenueRegionItem[];
  forecastSeries: readonly RevenueForecastPoint[];
  forecastTarget?: number;
  selectedRegionId: string;
  labels: AiChatRevenueScreenLabels;
  formatValue: (v: number) => string;
  onViewChange: (view: RevenueAnalysisView) => void;
  onSelectRegion: (region: RevenueRegionItem) => void;
  onSelectPoint?: (point: RevenueYoyPoint) => void;
}

export const RevenueMessageStream = (p: RevenueMessageStreamProps) => (
  <div className="mx-auto flex w-full max-w-[700px] flex-col gap-5">
    {p.messages.map((message) =>
      message.role === "user" ? (
        <div key={message.id} data-slot="revenue-user-turn" className="flex justify-end">
          <div className="max-w-[76%] rounded-2xl bg-secondary px-3.5 py-2 text-[13px] leading-relaxed text-foreground">
            <p className="m-0">{message.content}</p>
          </div>
        </div>
      ) : (
        <RevenueAssistantTurn
          key={message.id}
          message={message}
          activeView={p.activeView}
          yoySeries={p.yoySeries}
          regions={p.regions}
          forecastSeries={p.forecastSeries}
          forecastTarget={p.forecastTarget}
          selectedRegionId={p.selectedRegionId}
          labels={p.labels}
          formatValue={p.formatValue}
          onViewChange={p.onViewChange}
          onSelectRegion={p.onSelectRegion}
          onSelectPoint={p.onSelectPoint}
        />
      ),
    )}
  </div>
);

const FollowUpChips = ({
  items,
  label,
  onPick,
}: {
  items: readonly string[];
  label: string;
  onPick: (question: string) => void;
}) => (
  <div className="flex flex-wrap items-center gap-1.5" aria-label={label}>
    {items.map((question) => (
      <button
        key={question}
        type="button"
        onClick={() => onPick(question)}
        className={revenueChipButtonClass}
      >
        <span>{question}</span>
        <ArrowUpRight aria-hidden="true" className="size-3 text-muted-foreground" />
      </button>
    ))}
  </div>
);

const RevenueComposerToolbar = ({
  canSubmit,
  sendLabel,
}: {
  canSubmit: boolean;
  sendLabel: string;
}) => (
  <div className="mt-1.5 flex items-center justify-between gap-2">
    <div className="flex items-center gap-1">
      <span
        className="inline-flex size-7 items-center justify-center text-muted-foreground"
        aria-hidden="true"
      >
        <Plus className="size-3.5" />
      </span>
      <span className="inline-flex h-7 items-center gap-1 px-1.5 text-[11.5px] text-muted-foreground">
        <ShieldCheck className="size-3.5" aria-hidden="true" />
        <span>请求审批</span>
      </span>
    </div>
    <div className="flex items-center gap-1.5">
      <span className="inline-flex items-center gap-1 px-1.5 text-[11.5px] text-muted-foreground">
        <span>Auto</span>
        <ChevronDown className="size-3" aria-hidden="true" />
      </span>
      <span
        className="inline-flex size-7 items-center justify-center text-muted-foreground"
        aria-hidden="true"
      >
        <Mic className="size-3.5" />
      </span>
      <button
        type="submit"
        disabled={!canSubmit}
        aria-label={sendLabel}
        className={revenuePrimaryButtonClass}
      >
        <ArrowUp aria-hidden="true" className="size-3.5" />
      </button>
    </div>
  </div>
);

export const RevenuePromptComposer = ({
  followUps,
  labels,
  onSubmitPrompt,
}: {
  followUps: readonly string[];
  labels: AiChatRevenueScreenLabels;
  onSubmitPrompt: (prompt: string) => void;
}) => {
  const [draft, setDraft] = useState("");
  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const cleaned = draft.trim();
    if (!cleaned) return;
    onSubmitPrompt(cleaned);
    setDraft("");
  };

  return (
    <div data-slot="revenue-prompt-composer" className="shrink-0 bg-card px-6 pt-1 pb-4">
      <div className="mx-auto flex w-full max-w-[700px] flex-col gap-2">
        {followUps.length > 0 && (
          <FollowUpChips items={followUps} label={labels.followUpHeading} onPick={onSubmitPrompt} />
        )}
        <form onSubmit={handleSubmit} className={revenueComposerCardClass}>
          <input
            type="text"
            aria-label={labels.composerLabel}
            value={draft}
            onChange={(event) => setDraft(event.target.value)}
            placeholder={labels.composerPlaceholder}
            className={revenueInputClass}
          />
          <RevenueComposerToolbar canSubmit={Boolean(draft.trim())} sendLabel={labels.sendAction} />
        </form>
      </div>
    </div>
  );
};
