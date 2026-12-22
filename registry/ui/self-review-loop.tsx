// 本文件由 scripts/generate-registry.mjs 从组件源码生成，请勿手工修改。
"use client";

/**
 * SelfReviewLoop：起草代理与评审代理多轮迭代的同心螺旋闭环卡片。
 * 轮次数据由使用者提供（data，可经 adapter 转换），组件负责渲染螺旋评分、轮次列表、
 * 通过/上限状态以及加载、空、错误状态；轮次点击经 onRoundSelect 回调。
 */

import {
  DEFAULT_DATA_STATE_LABELS,
  DataState,
  resolveDataStatus,
  type DataSourceProps,
  type DataStateLabels,
  type DataStatus,
  type DataStatusProps,
  useAdaptedData,
} from "@/components/ui/data-state";
import { cn } from "@/lib/utils";
import { motion, useReducedMotion } from "motion/react";
import { type ComponentProps, type ReactNode, useId, useMemo } from "react";

export const srlRoot = "group/srl @container/srl w-full font-sans text-card-foreground";

export const srlFrame = [
  "overflow-hidden rounded-2xl bg-card ring-1 ring-border shadow-xs",
  "group-data-[surface=classic]/srl:rounded-[18px] group-data-[surface=classic]/srl:bg-muted/80 group-data-[surface=classic]/srl:p-1.5",
].join(" ");

export const srlHeader = [
  "flex flex-wrap items-center justify-between gap-2 border-b border-border/70 px-4 py-3",
  "group-data-[surface=classic]/srl:border-b-0 group-data-[surface=classic]/srl:px-2.5 group-data-[surface=classic]/srl:pt-1.5 group-data-[surface=classic]/srl:pb-2.5",
].join(" ");

export const srlBody = [
  "flex flex-col items-center gap-4 p-4 @min-[30rem]/srl:flex-row @min-[30rem]/srl:items-stretch",
  "group-data-[surface=classic]/srl:rounded-xl group-data-[surface=classic]/srl:bg-card group-data-[surface=classic]/srl:ring-1 group-data-[surface=classic]/srl:ring-border/80",
].join(" ");

export const srlRow = [
  "flex items-center gap-2 rounded-lg px-2.5 py-1.5 text-xs leading-4",
  "group-data-[surface=classic]/srl:rounded-full",
].join(" ");
export type ReviewPhase = "writing" | "reviewing" | "done";
export type SelfReviewSurface = "clean" | "classic";

/** 一轮起草与评审：组件数据模型的列表条目 */
export interface SelfReviewLoopItem {
  id: string;
  /** 本轮草稿摘要 */
  draft: string;
  /** 评审意见 */
  critique?: string;
  /** 评审得分 */
  score?: number;
  /** 本轮阶段；省略视为 done */
  phase?: ReviewPhase;
}

export interface ReviewAgent {
  id: string;
  name: string;
  color?: string;
}

/** 组件内部生成的全部文案；含变量的文案为函数 */
export interface SelfReviewLoopLabels extends DataStateLabels {
  /** 默认面板标题 */
  title: string;
  /** 未提供 writer 时的起草代理名称 */
  writer: string;
  /** 未提供 critic 时的评审代理名称 */
  critic: string;
  /** 轮次列表的无障碍名称 */
  roundList: string;
  statusPassed: (round: number) => string;
  statusExhausted: (maxRounds: number) => string;
  statusWriting: (round: number) => string;
  statusReviewing: (round: number) => string;
  statusDone: (rounds: number) => string;
  roundWriting: (round: number) => string;
  roundReviewing: (round: number) => string;
  /** 螺旋中心的通过提示 */
  passed: string;
  /** 螺旋中心的阈值提示 */
  threshold: (value: string) => string;
}

export interface SelfReviewLoopBaseProps
  extends Omit<ComponentProps<"div">, "children" | "title">, DataStatusProps {
  writer?: ReviewAgent;
  critic?: ReviewAgent;
  /** 通过阈值 */
  threshold?: number;
  /** 最大轮数，1~12 */
  maxRounds?: number;
  /** 任务说明 */
  task?: ReactNode;
  /** 面板标题，默认 labels.title */
  title?: ReactNode;
  surface?: SelfReviewSurface;
  /** 覆盖得分与增量的数值格式化 */
  formatValue?: (value: number) => string;
  /** 覆盖组件内部文案 */
  labels?: Partial<SelfReviewLoopLabels>;
  /** 提供时轮次行可点击，回调该轮数据与序号 */
  onRoundSelect?: (round: SelfReviewLoopItem, index: number) => void;
}

export type SelfReviewLoopProps<TSource = readonly SelfReviewLoopItem[]> = SelfReviewLoopBaseProps &
  DataSourceProps<readonly SelfReviewLoopItem[], TSource>;
export const DEFAULT_SELF_REVIEW_LOOP_LABELS: SelfReviewLoopLabels = {
  ...DEFAULT_DATA_STATE_LABELS,
  empty: "暂无迭代轮次",
  title: "自检闭环",
  writer: "起草代理",
  critic: "评审代理",
  roundList: "迭代轮次",
  statusPassed: (round) => `第 ${round} 轮通过`,
  statusExhausted: (maxRounds) => `已达上限 ${maxRounds} 轮`,
  statusWriting: (round) => `第 ${round} 轮 · 起草中`,
  statusReviewing: (round) => `第 ${round} 轮 · 评审中`,
  statusDone: (rounds) => `已完成 ${rounds} 轮`,
  roundWriting: (round) => `正在起草第 ${round} 稿…`,
  roundReviewing: (round) => `正在评审第 ${round} 稿…`,
  passed: "已通过",
  threshold: (value) => `阈值 ${value}`,
};

/** 默认数值格式：最多保留 1 位小数 */
export const formatReviewScore = (value: number) => String(Number(value.toFixed(1)));

function findLastScored(rounds: readonly SelfReviewLoopItem[]): SelfReviewLoopItem | undefined {
  for (let i = rounds.length - 1; i >= 0; i -= 1) {
    const item = rounds[i];
    if (item && typeof item.score === "number") return item;
  }
  return undefined;
}

function formatStatusText(
  rounds: readonly SelfReviewLoopItem[],
  maxRounds: number,
  flags: { passed: boolean; exhausted: boolean },
  labels: SelfReviewLoopLabels,
): string {
  const count = rounds.length;
  const phase = rounds.at(-1)?.phase ?? "done";
  if (flags.passed) return labels.statusPassed(count);
  if (flags.exhausted) return labels.statusExhausted(maxRounds);
  if (phase === "writing") return labels.statusWriting(count);
  if (phase === "reviewing") return labels.statusReviewing(count);
  return labels.statusDone(count);
}

function resolveStatusSummary(
  rounds: readonly SelfReviewLoopItem[],
  threshold: number,
  maxRounds: number,
  labels: SelfReviewLoopLabels,
) {
  const latestScore = findLastScored(rounds)?.score ?? null;
  const passed = latestScore !== null && latestScore >= threshold;
  const activePhase = rounds.at(-1)?.phase ?? "done";
  const exhausted = !passed && rounds.length >= maxRounds && activePhase === "done";
  return {
    latestScore,
    passed,
    exhausted,
    text: formatStatusText(rounds, maxRounds, { passed, exhausted }, labels),
  };
}

function formatRoundBody(
  round: SelfReviewLoopItem,
  index: number,
  labels: SelfReviewLoopLabels,
): string {
  const phase = round.phase ?? "done";
  if (phase === "writing") return labels.roundWriting(index + 1);
  if (phase === "reviewing") return labels.roundReviewing(index + 1);
  return round.critique ?? round.draft;
}

interface ReviewView {
  threshold: number;
  maxRounds: number;
  writerName: string;
  criticName: string;
  writerColor: string;
  criticColor: string;
  labels: SelfReviewLoopLabels;
  format: (value: number) => string;
}

function resolveActor(
  actor: SelfReviewLoopBaseProps["writer"],
  fallbackName: string,
  fallbackColor: string,
) {
  return {
    name: actor?.name ?? fallbackName,
    color: actor?.color ?? fallbackColor,
  };
}

function resolveReviewConfig(
  props: SelfReviewLoopBaseProps,
  labels: SelfReviewLoopLabels,
): ReviewView {
  const writer = resolveActor(props.writer, labels.writer, "var(--ui-trail-strong)");
  const critic = resolveActor(props.critic, labels.critic, "var(--ui-context-file)");
  return {
    threshold: props.threshold ?? 85,
    maxRounds: Math.max(1, Math.min(12, props.maxRounds ?? 5)),
    writerName: writer.name,
    criticName: critic.name,
    writerColor: writer.color,
    criticColor: critic.color,
    labels,
    format: props.formatValue ?? formatReviewScore,
  };
}
function AgentDotLegend({ name, color }: { name: string; color: string }) {
  return (
    <span
      data-slot="self-review-loop-agent"
      className="inline-flex items-center gap-1.5 text-[11.5px] font-medium text-card-foreground"
    >
      <span aria-hidden="true" className="grid h-2.5 w-2.5 grid-cols-2 gap-[1px]">
        {[0, 1, 2, 3].map((i) => (
          <span
            key={i}
            style={{ backgroundColor: color, opacity: i % 2 === 0 ? 1 : 0.45 }}
            className="rounded-[1px]"
          />
        ))}
      </span>
      <span>{name}</span>
    </span>
  );
}

function RoundDeltaBadge({
  score,
  prevScore,
  format,
}: {
  score?: number;
  prevScore?: number;
  format: (value: number) => string;
}) {
  if (typeof score !== "number" || typeof prevScore !== "number") return null;
  const delta = Number((score - prevScore).toFixed(1));
  if (delta === 0) return null;
  return (
    <span
      className={cn(
        "shrink-0 text-[11px] font-medium tabular-nums",
        delta > 0 ? "text-success" : "text-destructive",
      )}
    >
      {delta > 0 ? `+${format(delta)}` : `-${format(-delta)}`}
    </span>
  );
}

interface RoundRowProps {
  round: SelfReviewLoopItem;
  index: number;
  prevScore?: number;
  view: ReviewView;
  onRoundSelect?: SelfReviewLoopBaseProps["onRoundSelect"];
}

function RoundRowContent({
  round,
  index,
  prevScore,
  view,
  passed,
}: RoundRowProps & { passed: boolean }) {
  return (
    <>
      <MiniScoreRing score={round.score} passed={passed} color={view.criticColor} />
      <span className="min-w-0 flex-1 truncate text-left text-card-foreground">
        {formatRoundBody(round, index, view.labels)}
      </span>
      <RoundDeltaBadge score={round.score} prevScore={prevScore} format={view.format} />
      {typeof round.score === "number" && (
        <span
          className={cn(
            "shrink-0 font-semibold tabular-nums",
            passed ? "text-success" : "text-card-foreground",
          )}
        >
          {view.format(round.score)}
        </span>
      )}
    </>
  );
}

function RoundRow(props: RoundRowProps) {
  const { round, index, view, onRoundSelect } = props;
  const passed = typeof round.score === "number" && round.score >= view.threshold;
  const titleTip = round.critique ? `${round.draft} · ${round.critique}` : round.draft;
  const tone = passed ? "bg-kept/10 ring-1 ring-kept/25" : "bg-muted/50";
  if (!onRoundSelect) {
    return (
      <li title={titleTip} data-slot="self-review-loop-round" className={cn(srlRow, tone)}>
        <RoundRowContent {...props} passed={passed} />
      </li>
    );
  }
  return (
    <li data-slot="self-review-loop-round" className="flex">
      <button
        type="button"
        title={titleTip}
        onClick={() => onRoundSelect(round, index)}
        className={cn(
          srlRow,
          tone,
          "w-full cursor-pointer border-0 font-sans outline-none hover:bg-muted focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring",
        )}
      >
        <RoundRowContent {...props} passed={passed} />
      </button>
    </li>
  );
}

const PlaceholderRow = () => (
  <li aria-hidden="true" className="flex h-7 items-center px-2.5">
    <span className="h-2 w-3/5 rounded-full bg-muted/80" />
  </li>
);

function RoundsListPanel({
  rounds,
  view,
  onRoundSelect,
}: {
  rounds: readonly SelfReviewLoopItem[];
  view: ReviewView;
  onRoundSelect?: SelfReviewLoopBaseProps["onRoundSelect"];
}) {
  const slots = Math.max(view.maxRounds, rounds.length);
  return (
    <div
      data-slot="self-review-loop-rounds"
      className="flex min-w-0 flex-1 flex-col gap-2 rounded-xl bg-muted/35 p-3 ring-1 ring-border/60"
    >
      <div className="flex items-center gap-3">
        <AgentDotLegend name={view.writerName} color={view.writerColor} />
        <AgentDotLegend name={view.criticName} color={view.criticColor} />
      </div>
      <ol aria-label={view.labels.roundList} className="m-0 flex list-none flex-col gap-1.5 p-0">
        {Array.from({ length: slots }, (_, idx) => {
          const round = rounds[idx];
          if (!round) return <PlaceholderRow key={`slot-${idx}`} />;
          return (
            <RoundRow
              key={round.id}
              round={round}
              index={idx}
              prevScore={idx > 0 ? rounds[idx - 1]?.score : undefined}
              view={view}
              onRoundSelect={onRoundSelect}
            />
          );
        })}
      </ol>
    </div>
  );
}
function toRad(deg: number): number {
  return ((deg - 90) * Math.PI) / 180;
}

function pointOnCircle(cx: number, cy: number, r: number, deg: number) {
  return {
    x: cx + r * Math.cos(toRad(deg)),
    y: cy + r * Math.sin(toRad(deg)),
  };
}

function arcPath(cx: number, cy: number, r: number, startDeg: number, endDeg: number): string {
  const p1 = pointOnCircle(cx, cy, r, startDeg);
  const p2 = pointOnCircle(cx, cy, r, endDeg);
  const large = endDeg - startDeg > 180 ? 1 : 0;
  return `M ${p1.x.toFixed(2)} ${p1.y.toFixed(2)} A ${r.toFixed(2)} ${r.toFixed(2)} 0 ${large} 1 ${p2.x.toFixed(2)} ${p2.y.toFixed(2)}`;
}

interface SpiralRingProps {
  r: number;
  round?: SelfReviewLoopItem;
  writerColor: string;
  criticColor: string;
  isFinalPass: boolean;
  isActive: boolean;
  reduced: boolean;
  gradId: string;
}

function ArcSegment({
  path,
  stroke,
  dot,
  isActive,
  showSpark,
}: {
  path: string;
  stroke: string;
  dot: { x: number; y: number };
  isActive: boolean;
  showSpark: boolean;
}) {
  return (
    <>
      <path
        d={path}
        fill="none"
        stroke={stroke}
        strokeWidth="2.1"
        strokeLinecap="round"
        opacity={isActive ? 1 : 0.78}
      />
      <circle cx={dot.x} cy={dot.y} r="2.2" fill={stroke} />
      {showSpark && (
        <motion.path
          d={path}
          fill="none"
          stroke="white"
          strokeWidth="2.6"
          strokeLinecap="round"
          strokeDasharray="18 280"
          initial={{ strokeDashoffset: 298 }}
          animate={{ strokeDashoffset: 0 }}
          transition={{ duration: 1.4, repeat: Infinity, ease: "linear" }}
        />
      )}
    </>
  );
}

function resolveRingTone(p: SpiralRingProps) {
  const phase = p.round?.phase ?? "done";
  const animated = p.isActive && !p.reduced;
  return {
    hasRound: Boolean(p.round),
    showCritic: Boolean(p.round && phase !== "writing"),
    wStroke: p.isFinalPass ? "var(--ui-kept)" : p.writerColor,
    cStroke: p.isFinalPass ? "var(--ui-kept)" : p.criticColor,
    wSpark: animated && phase === "writing",
    cSpark: animated && phase === "reviewing",
  };
}

function SpiralRing(p: SpiralRingProps) {
  const t = resolveRingTone(p);
  return (
    <g>
      <circle
        cx="96"
        cy="96"
        r={p.r + 5.5}
        fill={`url(#${p.gradId})`}
        opacity={t.hasRound ? 0.85 : 0.4}
      />
      <circle
        cx="96"
        cy="96"
        r={p.r}
        fill="none"
        stroke="var(--ui-border)"
        strokeWidth="1"
        opacity="0.55"
      />
      {t.hasRound && (
        <ArcSegment
          dot={pointOnCircle(96, 96, p.r, 0)}
          isActive={p.isActive}
          path={arcPath(96, 96, p.r, 4, 176)}
          showSpark={t.wSpark}
          stroke={t.wStroke}
        />
      )}
      {t.showCritic && (
        <ArcSegment
          dot={pointOnCircle(96, 96, p.r, 180)}
          isActive={p.isActive}
          path={arcPath(96, 96, p.r, 184, 356)}
          showSpark={t.cSpark}
          stroke={t.cStroke}
        />
      )}
    </g>
  );
}

interface SpiralMeterProps {
  rounds: readonly SelfReviewLoopItem[];
  maxRounds: number;
  threshold: number;
  writerColor: string;
  criticColor: string;
  latestScore: number | null;
  passed: boolean;
  view: ReviewView;
}

function CenterScoreBadge({
  latestScore,
  passed,
  view,
}: {
  latestScore: number | null;
  passed: boolean;
  view: ReviewView;
}) {
  return (
    <div
      className={cn(
        "absolute flex h-[68px] w-[68px] flex-col items-center justify-center rounded-full shadow-xs ring-1",
        passed ? "bg-card text-success ring-kept/45" : "bg-card text-card-foreground ring-border",
      )}
    >
      <span className="text-xl leading-5 font-semibold tracking-tight tabular-nums">
        {latestScore === null ? "—" : view.format(latestScore)}
      </span>
      <span className="mt-0.5 text-[10px] leading-3 text-muted-foreground">
        {passed ? view.labels.passed : view.labels.threshold(view.format(view.threshold))}
      </span>
    </div>
  );
}

function SpiralDiscDefs({ gradId }: { gradId: string }) {
  return (
    <defs>
      <linearGradient id={gradId} x1="0%" y1="0%" x2="0%" y2="100%">
        <stop offset="0%" stopColor="var(--ui-card)" stopOpacity="0.95" />
        <stop offset="100%" stopColor="var(--ui-muted)" stopOpacity="0.7" />
      </linearGradient>
    </defs>
  );
}

function SpiralMeter(props: SpiralMeterProps) {
  const reduced = Boolean(useReducedMotion());
  const gradId = `${useId().replaceAll(":", "")}-disc`;
  const slots = Math.max(1, Math.min(8, props.maxRounds));
  const stepR = 40 / Math.max(slots, 3);
  const lastIdx = props.rounds.length - 1;
  const lastR = 84 - Math.max(0, lastIdx) * stepR;

  return (
    <div
      aria-hidden="true"
      className="relative flex h-[192px] w-[192px] shrink-0 items-center justify-center"
    >
      <svg width="192" height="192" viewBox="0 0 192 192" className="overflow-visible">
        <SpiralDiscDefs gradId={gradId} />
        {Array.from({ length: slots }, (_, idx) => (
          <SpiralRing
            key={idx}
            criticColor={props.criticColor}
            gradId={gradId}
            isActive={idx === lastIdx}
            isFinalPass={props.passed && idx === lastIdx}
            r={84 - idx * stepR}
            reduced={reduced}
            round={props.rounds[idx]}
            writerColor={props.writerColor}
          />
        ))}
        {props.passed && lastIdx >= 0 && (
          <line
            x1="96"
            y1={96 - lastR}
            x2="96"
            y2="62"
            stroke="var(--ui-kept)"
            strokeWidth="2"
            strokeLinecap="round"
          />
        )}
      </svg>
      <CenterScoreBadge latestScore={props.latestScore} passed={props.passed} view={props.view} />
    </div>
  );
}

function MiniScoreRing({
  score,
  passed,
  color,
}: {
  score?: number;
  passed: boolean;
  color: string;
}) {
  const pct = Math.max(0, Math.min(100, score ?? 0)) / 100;
  const r = 5.5;
  const c = 2 * Math.PI * r;
  return (
    <svg aria-hidden="true" width="15" height="15" viewBox="0 0 16 16" className="shrink-0">
      <circle cx="8" cy="8" r={r} fill="none" stroke="var(--ui-border)" strokeWidth="1.6" />
      <circle
        cx="8"
        cy="8"
        r={r}
        fill="none"
        stroke={passed ? "var(--ui-kept)" : color}
        strokeWidth="1.8"
        strokeDasharray={`${pct * c} ${c}`}
        strokeLinecap="round"
        transform="rotate(-90 8 8)"
      />
    </svg>
  );
}
/** 去掉组件自身的属性，剩余原生属性透传到根节点 */
function nativeDivProps<TSource>(props: SelfReviewLoopProps<TSource>) {
  const {
    data: _data,
    adapter: _adapter,
    status: _status,
    error: _error,
    onRetry: _onRetry,
    loadingState: _loadingState,
    emptyState: _emptyState,
    errorState: _errorState,
    writer: _writer,
    critic: _critic,
    threshold: _threshold,
    maxRounds: _maxRounds,
    task: _task,
    title: _title,
    surface: _surface,
    formatValue: _formatValue,
    labels: _labels,
    onRoundSelect: _onRoundSelect,
    className: _className,
    ...rest
  } = props;
  return rest;
}

const EMPTY_ROUNDS: readonly SelfReviewLoopItem[] = [];

interface SectionProps {
  props: SelfReviewLoopBaseProps;
  rounds: readonly SelfReviewLoopItem[];
  status: DataStatus;
  view: ReviewView;
}

function ReviewHeader({ props, rounds, status, view }: SectionProps) {
  const summary = resolveStatusSummary(rounds, view.threshold, view.maxRounds, view.labels);
  const statusTone = summary.passed
    ? "text-success"
    : summary.exhausted
      ? "text-destructive"
      : "text-muted-foreground";
  return (
    <div data-slot="self-review-loop-header" className={srlHeader}>
      <div className="flex min-w-0 items-baseline gap-2">
        <span className="text-[13.5px] leading-5 font-semibold text-card-foreground">
          {props.title ?? view.labels.title}
        </span>
        {props.task && <span className="truncate text-xs text-muted-foreground">{props.task}</span>}
      </div>
      {status === "success" && (
        <span
          aria-live="polite"
          data-slot="self-review-loop-status"
          className={cn("shrink-0 text-xs font-medium tabular-nums", statusTone)}
        >
          {summary.text}
        </span>
      )}
    </div>
  );
}

function ReviewBody({ props, rounds, view }: Omit<SectionProps, "status">) {
  const summary = resolveStatusSummary(rounds, view.threshold, view.maxRounds, view.labels);
  return (
    <div data-slot="self-review-loop-body" className={srlBody}>
      <SpiralMeter
        rounds={rounds}
        maxRounds={view.maxRounds}
        threshold={view.threshold}
        writerColor={view.writerColor}
        criticColor={view.criticColor}
        latestScore={summary.latestScore}
        passed={summary.passed}
        view={view}
      />
      <RoundsListPanel rounds={rounds} view={view} onRoundSelect={props.onRoundSelect} />
    </div>
  );
}

export function SelfReviewLoop<TSource = readonly SelfReviewLoopItem[]>(
  props: SelfReviewLoopProps<TSource>,
) {
  const data = useAdaptedData(props);
  const rounds = data ?? EMPTY_ROUNDS;
  const status = resolveDataStatus(props.status, rounds.length === 0);
  const labels = useMemo(
    () => ({ ...DEFAULT_SELF_REVIEW_LOOP_LABELS, ...props.labels }),
    [props.labels],
  );
  const view = resolveReviewConfig(props, labels);

  return (
    <div
      {...nativeDivProps(props)}
      aria-busy={status === "loading" || undefined}
      data-slot="self-review-loop"
      data-surface={props.surface ?? "clean"}
      data-status={status}
      className={cn(srlRoot, props.className)}
    >
      <div className={srlFrame}>
        <ReviewHeader props={props} rounds={rounds} status={status} view={view} />
        <DataState
          status={status}
          error={props.error}
          onRetry={props.onRetry}
          loadingState={props.loadingState}
          emptyState={props.emptyState}
          errorState={props.errorState}
          labels={labels}
          skeletonRows={4}
          className="m-4"
        >
          <ReviewBody props={props} rounds={rounds} view={view} />
        </DataState>
      </div>
    </div>
  );
}
