import { cn } from "@matt-ui/utils";
import { ArrowUpRight, Check, Copy, Download, RotateCw, ThumbsUp } from "lucide-react";
import { motion } from "motion/react";
import { isKpiChangePositive } from "./revenue-chat.a-model.js";
import { RevenueLineChart } from "./revenue-chat.b-line-chart.js";
import { RevenueSplitChartCard } from "./revenue-chat.c-split-chart.js";
import { RevenuePixelMark } from "./revenue-chat.d-chrome.js";
import type {
  RevenueAssistantTurn,
  RevenueChatFocus,
  RevenueChatLabels,
  RevenueChatSurface,
  RevenueKpiItem,
} from "./revenue-chat.types.js";
import { rcbActionBtnClass, rcbKpiCardClass, rcbNextChipClass } from "./revenue-chat.variants.js";

function AnswerIconBtn({
  label,
  active,
  pressed,
  onClick,
  children,
}: {
  label: string;
  active?: boolean;
  pressed?: boolean;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      aria-label={label}
      aria-pressed={pressed}
      title={label}
      onClick={onClick}
      className={rcbActionBtnClass(active)}
    >
      {children}
    </button>
  );
}

function RevenueAnswerFooter(p: {
  sources: readonly string[];
  copied: boolean;
  helpful: boolean;
  labels: RevenueChatLabels;
  onCopy: () => void;
  onExport: () => void;
  onHelpful: () => void;
  onRetry: () => void;
}) {
  const copyText = p.copied ? p.labels.copiedLabel : p.labels.copyLabel;
  return (
    <div className="flex flex-wrap items-center justify-between gap-2 pt-0.5">
      <div className="flex flex-wrap items-center gap-1.5 text-xs text-muted-foreground">
        {p.sources.length > 0 ? <span>{p.labels.sourcesPrefix}</span> : null}
        {p.sources.map((src) => (
          <span
            key={src}
            className="inline-flex h-5 items-center rounded-md bg-foreground/[0.05] px-2 text-xs leading-5 text-foreground/75"
          >
            {src}
          </span>
        ))}
      </div>
      <div className="flex items-center gap-0.5">
        <AnswerIconBtn label={copyText} active={p.copied} onClick={p.onCopy}>
          {p.copied ? <Check size={14} strokeWidth={1.9} /> : <Copy size={14} strokeWidth={1.6} />}
        </AnswerIconBtn>
        <AnswerIconBtn label={p.labels.exportLabel} onClick={p.onExport}>
          <Download size={14} strokeWidth={1.6} />
        </AnswerIconBtn>
        <AnswerIconBtn
          label={p.labels.helpfulLabel}
          active={p.helpful}
          pressed={p.helpful}
          onClick={p.onHelpful}
        >
          <ThumbsUp size={14} strokeWidth={1.6} />
        </AnswerIconBtn>
        <AnswerIconBtn label={p.labels.retryAnswerLabel} onClick={p.onRetry}>
          <RotateCw size={14} strokeWidth={1.6} />
        </AnswerIconBtn>
      </div>
    </div>
  );
}

function RevenueKpiGrid({
  kpis,
  surface,
  reducedMotion,
}: {
  kpis: readonly RevenueKpiItem[];
  surface: RevenueChatSurface;
  reducedMotion: boolean;
}) {
  return (
    <motion.div
      data-rcb-kpis=""
      initial={reducedMotion ? false : { opacity: 0, y: 6 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.34, ease: [0.23, 1, 0.32, 1] }}
      className="grid grid-cols-1 gap-2.5 @[420px]/rcb:grid-cols-2 @[580px]/rcb:grid-cols-[repeat(auto-fit,minmax(160px,1fr))]"
    >
      {kpis.map((kpi) => (
        <div key={kpi.label} className={rcbKpiCardClass(surface)}>
          <span className="truncate text-xs leading-4 text-muted-foreground">{kpi.label}</span>
          <strong
            title={kpi.value}
            className="truncate text-[20px] leading-7 font-medium tracking-tight text-foreground tabular-nums"
          >
            {kpi.value}
          </strong>
          {kpi.change ? (
            <span
              className={cn(
                "truncate text-xs leading-4 tabular-nums",
                isKpiChangePositive(kpi.change, kpi.positive) ? "text-success" : "text-destructive",
              )}
            >
              {kpi.change}
            </span>
          ) : null}
        </div>
      ))}
    </motion.div>
  );
}

function RevenueChartBlock({
  turn,
  turnKey,
  surface,
  reducedMotion,
  labels,
  onAskFocus,
}: {
  turn: RevenueAssistantTurn;
  turnKey: string;
  surface: RevenueChatSurface;
  reducedMotion: boolean;
  labels: RevenueChatLabels;
  onAskFocus: (question: string, focus: RevenueChatFocus) => void;
}) {
  if (!turn.chart) return null;
  return (
    <motion.div
      initial={reducedMotion ? false : { opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.38, delay: 0.08, ease: [0.23, 1, 0.32, 1] }}
    >
      {turn.chart.kind === "split" ? (
        <RevenueSplitChartCard
          chart={turn.chart}
          turnId={turnKey}
          surface={surface}
          reducedMotion={reducedMotion}
          labels={labels}
          onAskFocus={onAskFocus}
        />
      ) : (
        <RevenueLineChart
          chart={turn.chart}
          caption={turn.caption}
          turnId={turnKey}
          surface={surface}
          reducedMotion={reducedMotion}
          labels={labels}
          onAskFocus={onAskFocus}
        />
      )}
    </motion.div>
  );
}

function RevenueNextChips({
  prompts,
  surface,
  reducedMotion,
  onPickNext,
}: {
  prompts: readonly string[];
  surface: RevenueChatSurface;
  reducedMotion: boolean;
  onPickNext: (question: string) => void;
}) {
  return (
    <motion.div
      data-rcb-next=""
      initial={reducedMotion ? false : { opacity: 0, y: 5 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3, delay: 0.14, ease: [0.23, 1, 0.32, 1] }}
      className="flex flex-wrap gap-1.5"
    >
      {prompts.map((prompt) => (
        <button
          key={prompt}
          type="button"
          onClick={() => onPickNext(prompt)}
          className={rcbNextChipClass(surface)}
        >
          <span>{prompt}</span>
          <ArrowUpRight size={13} strokeWidth={1.7} aria-hidden="true" className="opacity-55" />
        </button>
      ))}
    </motion.div>
  );
}

export interface RevenueAssistantBlockProps {
  turn: RevenueAssistantTurn;
  turnKey: string;
  visibleText: string;
  streaming: boolean;
  showVisuals: boolean;
  isLatest: boolean;
  surface: RevenueChatSurface;
  reducedMotion: boolean;
  copied: boolean;
  helpful: boolean;
  labels: RevenueChatLabels;
  onAskFocus: (question: string, focus: RevenueChatFocus) => void;
  onPickNext: (question: string) => void;
  onCopy: () => void;
  onExport: () => void;
  onHelpful: () => void;
  onRetry: () => void;
}

function RevenueAssistantVisuals(p: RevenueAssistantBlockProps) {
  const kpis = p.turn.kpis ?? [];
  const next = p.isLatest ? (p.turn.next ?? []) : [];
  return (
    <>
      {kpis.length > 0 ? (
        <RevenueKpiGrid kpis={kpis} surface={p.surface} reducedMotion={p.reducedMotion} />
      ) : null}
      <RevenueChartBlock
        turn={p.turn}
        turnKey={p.turnKey}
        surface={p.surface}
        reducedMotion={p.reducedMotion}
        labels={p.labels}
        onAskFocus={p.onAskFocus}
      />
      <RevenueAnswerFooter
        sources={p.turn.sources ?? []}
        copied={p.copied}
        helpful={p.helpful}
        labels={p.labels}
        onCopy={p.onCopy}
        onExport={p.onExport}
        onHelpful={p.onHelpful}
        onRetry={p.onRetry}
      />
      {next.length > 0 ? (
        <RevenueNextChips
          prompts={next}
          surface={p.surface}
          reducedMotion={p.reducedMotion}
          onPickNext={p.onPickNext}
        />
      ) : null}
    </>
  );
}

export function RevenueAssistantBlock(p: RevenueAssistantBlockProps) {
  return (
    <div data-rcb-turn="assistant" className="flex flex-col gap-3.5">
      <div className="flex items-start gap-3">
        <RevenuePixelMark busy={p.streaming} reducedMotion={p.reducedMotion} />
        <p className="m-0 min-w-0 flex-1 text-[14px] leading-[22px] text-foreground">
          {p.visibleText}
          {p.streaming && !p.reducedMotion ? (
            <span
              aria-hidden="true"
              data-rcb-caret=""
              className="ml-0.5 inline-block h-3.5 w-[2px] animate-pulse align-middle bg-palette-blue"
            />
          ) : null}
        </p>
      </div>
      {p.showVisuals ? <RevenueAssistantVisuals {...p} /> : null}
    </div>
  );
}
