"use client";

/**
 * AiChatRevenueScreen 头部、KPI 卡片网格、对话流与追问输入框。
 */
import { ArrowUpRight, Download, SendHorizontal, Sparkles } from "lucide-react";
import { useState, type FormEvent } from "react";
import { RevenueAnalyticsCard } from "./ai-chat-revenue-screen.b-views.js";
import type {
  AiChatRevenueScreenLabels,
  RevenueAnalysisView,
  RevenueChatMessage,
  RevenueForecastPoint,
  RevenueKpiMetric,
  RevenueRegionItem,
  RevenueTimeRangeOption,
  RevenueYoyPoint,
} from "./ai-chat-revenue-screen.types.js";
import {
  revenueActionButtonClass,
  revenueChipButtonClass,
  revenueDeltaBadgeVariants,
  revenueInputClass,
  revenuePrimaryButtonClass,
  revenueRangeButtonClass,
} from "./ai-chat-revenue-screen.variants.js";

export interface RevenueHeaderBarProps {
  title: string;
  subtitle?: string;
  datasetLabel?: string;
  ranges: readonly RevenueTimeRangeOption[];
  activeRange: string;
  labels: AiChatRevenueScreenLabels;
  onRangeChange: (rangeId: string) => void;
  onExport?: () => void;
}

const RevenueRangeFilter = ({
  ranges,
  activeRange,
  groupLabel,
  onRangeChange,
}: {
  ranges: readonly RevenueTimeRangeOption[];
  activeRange: string;
  groupLabel: string;
  onRangeChange: (rangeId: string) => void;
}) => (
  <fieldset className="m-0 inline-flex items-center gap-0.5 rounded-lg border-0 bg-secondary p-0.5">
    <legend className="sr-only">{groupLabel}</legend>
    {ranges.map((item) => (
      <button
        key={item.id}
        type="button"
        aria-pressed={item.id === activeRange}
        onClick={() => onRangeChange(item.id)}
        className={revenueRangeButtonClass}
      >
        {item.label}
      </button>
    ))}
  </fieldset>
);

export const RevenueHeaderBar = (p: RevenueHeaderBarProps) => (
  <header
    data-slot="revenue-screen-header"
    className="flex flex-wrap items-center justify-between gap-3 border-b border-border bg-card px-4 py-3 @[720px]:px-6"
  >
    <div className="min-w-0">
      <div className="flex items-center gap-2">
        <h2 className="truncate text-sm font-semibold text-foreground">{p.title}</h2>
        {p.datasetLabel && (
          <span className="rounded-full bg-secondary px-2 py-0.5 text-[11px] font-medium text-muted-foreground">
            {p.datasetLabel}
          </span>
        )}
      </div>
      {p.subtitle && <p className="mt-0.5 truncate text-xs text-muted-foreground">{p.subtitle}</p>}
    </div>
    <div className="flex flex-wrap items-center gap-2">
      {p.ranges.length > 0 && (
        <RevenueRangeFilter
          ranges={p.ranges}
          activeRange={p.activeRange}
          groupLabel={p.labels.rangeGroup}
          onRangeChange={p.onRangeChange}
        />
      )}
      {p.onExport && (
        <button type="button" onClick={p.onExport} className={revenueActionButtonClass}>
          <Download aria-hidden="true" className="size-3.5 text-muted-foreground" />
          <span>{p.labels.exportAction}</span>
        </button>
      )}
    </div>
  </header>
);

const RevenueKpiGrid = ({
  kpis,
  formatValue,
}: {
  kpis: readonly RevenueKpiMetric[];
  formatValue: (v: number) => string;
}) => (
  <div
    data-slot="revenue-kpi-grid"
    className="grid grid-cols-1 gap-2.5 @[520px]:grid-cols-2 @[820px]:grid-cols-4"
  >
    {kpis.map((item) => (
      <div
        key={item.id}
        className="flex flex-col gap-1.5 rounded-xl border border-border bg-background p-3"
      >
        <span className="text-xs text-muted-foreground">{item.label}</span>
        <div className="flex items-baseline justify-between gap-2">
          <span className="text-base font-semibold tracking-tight text-foreground tabular-nums">
            {item.formattedValue ?? formatValue(item.value)}
          </span>
          <span className={revenueDeltaBadgeVariants({ trend: item.trend })}>{item.delta}</span>
        </div>
        {item.note && <span className="text-[11px] text-muted-foreground">{item.note}</span>}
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
    <div className="flex items-center gap-2 text-xs">
      <span className="inline-flex size-5 items-center justify-center rounded-md bg-primary text-primary-foreground">
        <Sparkles aria-hidden="true" className="size-3" />
      </span>
      <span className="font-semibold text-foreground">{p.labels.analystRole}</span>
      {p.message.timestamp && <span className="text-muted-foreground">{p.message.timestamp}</span>}
    </div>
    <p className="text-sm leading-relaxed text-foreground">{p.message.content}</p>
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
      <div className="rounded-xl border border-border bg-background p-3">
        <div className="text-xs font-semibold text-foreground">{p.labels.insightsHeading}</div>
        <ul className="mt-1.5 flex list-disc flex-col gap-1 pl-4 text-xs leading-relaxed text-muted-foreground">
          {p.message.insights.map((line) => (
            <li key={line}>{line}</li>
          ))}
        </ul>
      </div>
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
  <div className="mx-auto flex w-full max-w-4xl flex-col gap-5">
    {p.messages.map((message) =>
      message.role === "user" ? (
        <div key={message.id} data-slot="revenue-user-turn" className="flex justify-end">
          <div className="max-w-[82%] rounded-2xl bg-secondary px-4 py-2.5 text-sm text-foreground">
            <div className="mb-1 flex items-center justify-end gap-2 text-[11px] text-muted-foreground">
              <span>{p.labels.userRole}</span>
              {message.timestamp && <span>{message.timestamp}</span>}
            </div>
            <p className="leading-relaxed">{message.content}</p>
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
    <div
      data-slot="revenue-prompt-composer"
      className="border-t border-border bg-card px-4 py-3 @[720px]:px-6"
    >
      <div className="mx-auto flex w-full max-w-4xl flex-col gap-2.5">
        {followUps.length > 0 && (
          <FollowUpChips items={followUps} label={labels.followUpHeading} onPick={onSubmitPrompt} />
        )}
        <form onSubmit={handleSubmit} className="flex items-center gap-2">
          <input
            type="text"
            aria-label={labels.composerLabel}
            value={draft}
            onChange={(event) => setDraft(event.target.value)}
            placeholder={labels.composerPlaceholder}
            className={revenueInputClass}
          />
          <button type="submit" disabled={!draft.trim()} className={revenuePrimaryButtonClass}>
            <SendHorizontal aria-hidden="true" className="size-3.5" />
            <span>{labels.sendAction}</span>
          </button>
        </form>
      </div>
    </div>
  );
};
