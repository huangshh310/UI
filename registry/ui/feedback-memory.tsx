// 本文件由 scripts/generate-registry.mjs 从组件源码生成，请勿手工修改。
"use client";

/**
 * FeedbackMemory：把使用者提供的反馈连到智能体学到的规则（data，可经 adapter 转换），
 * 组件负责渲染证据连线、读屏摘要、加载 / 空 / 错误状态，并把保留与忘记交给 onKeep / onForget。
 */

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
import { Repeat } from "lucide-react";
import { type ComponentProps, type ReactNode, useMemo } from "react";

export const feedbackMemoryVariants =
  "@container/memory mx-auto box-border w-full max-w-[680px] min-w-0 rounded-xl bg-card font-sans text-[13px] leading-5 text-card-foreground shadow-sm ring-1 ring-border [&_*]:box-border";

export const memoryColors = [
  "text-window-system",
  "text-palette-purple",
  "text-context-user",
  "text-context-tool",
  "text-conflict",
];
export const memoryBoard =
  "grid grid-cols-[minmax(0,1fr)] items-center gap-y-2.5 p-4 @min-[560px]/memory:grid-cols-[minmax(0,1fr)_92px_minmax(0,1fr)]";
export const memoryHeading =
  "flex h-[18px] min-w-0 items-center gap-1.5 text-xs leading-4 font-medium text-muted-foreground";
export const memoryList = "m-0 grid min-w-0 list-none gap-2 p-0";
export const memoryCard =
  "relative flex h-[60px] min-w-0 flex-col justify-center rounded-xl px-3 motion-safe:animate-[memory-card-in_var(--ui-duration-slow)_var(--ui-ease-out)]";
export const memoryPort =
  "absolute top-1/2 hidden size-1.5 -translate-y-1/2 rounded-full bg-current ring-2 ring-card @min-[560px]/memory:block";
export const memoryButton =
  "relative m-0 inline-flex h-[22px] shrink-0 cursor-pointer appearance-none items-center justify-center rounded-md border-0 bg-card px-2 font-sans text-xs leading-[22px] font-medium text-card-foreground shadow-xs ring-1 ring-border outline-none transition-colors duration-(--ui-duration-fast) before:absolute before:-inset-y-2.5 before:-inset-x-0.5 hover:bg-muted focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring active:bg-accent";
export const memoryBadge =
  "inline-block max-w-full truncate rounded-sm px-1.5 text-[11.5px] leading-[18px] font-medium";
export const memoryMotion = `
@media (prefers-reduced-motion: no-preference) {
  @keyframes memory-card-in { from { opacity: 0; transform: translateY(4px) } }
  @keyframes memory-rule-in { from { background-color: color-mix(in srgb,currentColor 14%,transparent) } }
  @keyframes memory-draw { from { stroke-dashoffset: 1 } }
  @keyframes memory-scan { 0%,100% { opacity: .2 } 50% { opacity: 1 } }
  @keyframes memory-ping { from { transform: scale(1); opacity: .45 } to { transform: scale(3.6); opacity: 0 } }
}`;
export interface MemoryFeedback {
  id: string;
  text: string;
  author?: string;
  source?: { label: string; icon?: ReactNode };
  at?: string;
  /** 促成的规则 id；省略表示仍在学习 */
  rule?: string;
}

export interface MemoryRule {
  id: string;
  text: string;
  topic?: string;
  color?: string;
  used?: number;
  /** new 表示待审核，kept 或省略表示已保留 */
  state?: "new" | "kept";
}

/** 学习规则的智能体身份 */
export interface FeedbackMemoryAgent {
  id: string;
  name: string;
  color?: string;
}

/** 组件数据模型：由使用者直接提供，或经 adapter 从自有接口数据转换 */
export interface FeedbackMemoryData {
  /** 按时间从早到晚排列的反馈 */
  feedback: readonly MemoryFeedback[];
  /** 已学到或待审核的规则 */
  rules: readonly MemoryRule[];
}

/** 组件内部生成的全部文案；含变量的文案为函数 */
export interface FeedbackMemoryLabels extends DataStateLabels {
  /** 区域的默认可访问名称 */
  title: string;
  feedbackHeading: string;
  earlier: (count: number) => string;
  noFeedback: string;
  /** 规则列标题；未提供 agent 时 name 为 undefined */
  learnedHeading: (agentName: string | undefined) => string;
  learningHeading: (agentName: string | undefined) => string;
  newCount: (count: number) => string;
  learningPlaceholder: string;
  noRules: string;
  becameRule: (rule: string) => string;
  stillLearning: string;
  notKept: string;
  corrections: (count: number) => string;
  newRule: string;
  keep: string;
  forget: string;
  used: (count: number) => string;
  notUsed: string;
  summaryKept: (count: number) => string;
  summaryLearning: (count: number) => string;
  summaryPending: (count: number) => string;
}

export interface FeedbackMemoryBaseProps
  extends Omit<ComponentProps<"section">, "children">, DataStatusProps {
  /** 智能体名称和像素标记，id 决定标记形状 */
  agent?: FeedbackMemoryAgent;
  /** 展示最近几条反馈；更早的只显示数量，仍计入规则证据 */
  limit?: number;
  /** 覆盖组件内部文案 */
  labels?: Partial<FeedbackMemoryLabels>;
  /** 保留待审核规则；未提供时不渲染 Keep 按钮 */
  onKeep?: (id: string) => void;
  /** 忘记待审核规则；未提供时不渲染 Forget 按钮 */
  onForget?: (id: string) => void;
}

export type FeedbackMemoryProps<TSource = FeedbackMemoryData> = FeedbackMemoryBaseProps &
  DataSourceProps<FeedbackMemoryData, TSource>;
function PixelMark({ seed, learning = false }: { seed: string; learning?: boolean }) {
  let hash = 7;
  for (let i = 0; i < seed.length; i++) hash = (Math.imul(hash, 31) + seed.charCodeAt(i)) | 0;
  hash ^= hash >>> 16;
  return (
    <span aria-hidden className="grid size-full grid-cols-3 grid-rows-3 gap-[12%]">
      {Array.from({ length: 9 }, (_, i) => {
        const on = i === 0 || i === 8 || (hash & (1 << i)) !== 0;
        return (
          <span
            key={i}
            className={cn(
              "bg-current",
              !on && "opacity-15",
              learning &&
                "motion-safe:animate-[memory-scan_calc(var(--ui-duration-slow)*3)_ease-in-out_infinite]",
            )}
            style={
              learning ? { animationDelay: `calc(var(--ui-duration-instant) * ${i})` } : undefined
            }
          />
        );
      })}
    </span>
  );
}

function MemoryLinks({ notes, rows }: Pick<MemoryModel, "notes" | "rows">) {
  if (!notes.length || !rows.length) return null;
  // 卡片高 60、间距 8。两列按各自总高度居中，起点取卡片中线。
  const count = Math.max(notes.length, rows.length);
  const center = (length: number, index: number) => (count - length) * 34 + 30 + index * 68;
  return (
    <svg
      aria-hidden
      data-slot="feedback-memory-links"
      className="pointer-events-none col-start-2 row-start-2 hidden h-full w-full overflow-visible @min-[560px]/memory:block"
      viewBox={`0 0 92 ${count * 68 - 8}`}
      preserveAspectRatio="none"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.5}
      strokeOpacity={0.65}
    >
      {notes.map(({ item, row }, index) => {
        if (!row) return null;
        const y = center(notes.length, index),
          target = center(rows.length, row.index);
        return (
          <path
            key={`${item.id}:${row.rule.id}`}
            className={cn(
              row.tone,
              "motion-safe:animate-[memory-draw_var(--ui-duration-slow)_var(--ui-ease-standard)]",
            )}
            style={{ color: row.rule.color }}
            pathLength={1}
            strokeDasharray="1 1"
            d={`M0 ${y} C46 ${y} 46 ${target} 92 ${target}`}
          />
        );
      })}
    </svg>
  );
}
const plural = (count: number, one: string, many: string) => `${count} ${count === 1 ? one : many}`;

export const DEFAULT_FEEDBACK_MEMORY_LABELS: FeedbackMemoryLabels = {
  ...DEFAULT_DATA_STATE_LABELS,
  loading: "Loading feedback memory",
  empty: "No feedback or rules yet",
  error: "Couldn't load feedback memory",
  retry: "Retry",
  title: "Feedback memory",
  feedbackHeading: "Your feedback",
  earlier: (count) => `+${count} earlier`,
  noFeedback: "No feedback yet",
  learnedHeading: (name) => (name ? `What ${name} learned` : "What was learned"),
  learningHeading: (name) => (name ? `${name} is learning` : "Learning"),
  newCount: (count) => `${count} new`,
  learningPlaceholder: "Learning from your feedback…",
  noRules: "No rules kept yet",
  becameRule: (rule) => `became the rule: ${rule}`,
  stillLearning: "still learning from it",
  notKept: "not kept",
  corrections: (count) => plural(count, "correction", "corrections"),
  newRule: "New",
  keep: "Keep",
  forget: "Forget",
  used: (count) => `Used ${count}×`,
  notUsed: "Not used yet",
  summaryKept: (count) => `${plural(count, "rule", "rules")} kept`,
  summaryLearning: (count) => `Learning from ${plural(count, "correction", "corrections")}`,
  summaryPending: (count) => `${count} new to review`,
};

interface RuleRow {
  rule: MemoryRule;
  index: number;
  tone: string;
  count: number;
  pending: boolean;
}

function ruleRows(rules: readonly MemoryRule[]) {
  const lookup = new Map<string, RuleRow>();
  rules.forEach((rule, index) => {
    lookup.set(rule.id, {
      rule,
      index,
      tone: memoryColors[index % memoryColors.length]!,
      count: 0,
      pending: rule.state === "new",
    });
  });
  return lookup;
}

function memoryModel(
  feedback: readonly MemoryFeedback[],
  rules: readonly MemoryRule[],
  limit: number,
  labels: FeedbackMemoryLabels,
) {
  const lookup = ruleRows(rules);
  let learning = 0;
  for (const item of feedback) {
    if (item.rule === undefined) {
      learning++;
      continue;
    }
    const row = lookup.get(item.rule);
    if (row) row.count++;
  }
  const rows = Array.from(lookup.values());
  const pending = rows.filter((row) => row.pending).length;
  const earlier = Math.max(0, feedback.length - Math.max(0, Math.floor(limit)));
  const notes = feedback
    .slice(earlier)
    .map((item) => ({ item, row: item.rule === undefined ? undefined : lookup.get(item.rule) }));
  const summary = [labels.summaryKept(rows.length - pending)];
  if (learning) summary.unshift(labels.summaryLearning(learning));
  if (pending) summary.push(labels.summaryPending(pending));
  return { notes, rows, earlier, learning, pending, summary: summary.join(", ") };
}
type MemoryModel = ReturnType<typeof memoryModel>;
function NoteByline({ author, source, at }: MemoryFeedback) {
  if (!author && !source && !at) return null;
  return (
    <div className="flex h-4 items-center gap-1.5 text-xs leading-4 text-muted-foreground">
      {author && (
        <>
          <span className="size-3 shrink-0 text-card-foreground">
            <PixelMark seed={author} />
          </span>
          <span title={author} className="min-w-0 truncate font-medium text-card-foreground">
            {author}
          </span>
        </>
      )}
      {source && (
        <span title={source.label} className="flex min-w-0 items-center gap-1">
          {source.icon && (
            <span
              aria-hidden
              className="grid size-3 shrink-0 place-items-center text-card-foreground [&_svg]:size-3"
            >
              {source.icon}
            </span>
          )}
          <span className="truncate">{source.label}</span>
        </span>
      )}
      {at && (
        <span title={at} className="ml-auto max-w-1/4 truncate text-right tabular-nums">
          {at}
        </span>
      )}
    </div>
  );
}

type NoteProps = MemoryModel["notes"][number] & { labels: FeedbackMemoryLabels };

function FeedbackNote({ item, row, labels }: NoteProps) {
  const learning = item.rule === undefined;
  const forgotten = !row && !learning;
  const relation = row
    ? labels.becameRule(row.rule.text)
    : learning
      ? labels.stillLearning
      : labels.notKept;
  return (
    <li
      data-slot="feedback-memory-note"
      className={cn(memoryCard, "gap-0.5 bg-foreground/[0.035]")}
    >
      <NoteByline {...item} />
      <span
        className={cn("truncate", forgotten && "text-muted-foreground line-through")}
        title={item.text}
      >
        “{item.text}”
      </span>
      <span className="sr-only">, {relation}</span>
      <span
        aria-hidden
        style={{ color: row?.rule.color }}
        className={cn(
          memoryPort,
          "-right-[3px]",
          row?.tone,
          learning && "text-trail",
          forgotten && "border border-solid border-transparent bg-card shadow-xs",
        )}
      >
        {learning && (
          <span className="absolute inset-0 rounded-full bg-current motion-safe:animate-[memory-ping_calc(var(--ui-duration-slow)*3)_ease-out_infinite]" />
        )}
      </span>
    </li>
  );
}

function FeedbackNotes({
  notes,
  earlier,
  labels,
}: Pick<MemoryModel, "notes" | "earlier"> & { labels: FeedbackMemoryLabels }) {
  return (
    <>
      <div
        className={cn(
          memoryHeading,
          "row-start-3 mt-2.5 @min-[560px]/memory:col-start-1 @min-[560px]/memory:row-start-1 @min-[560px]/memory:mt-0",
        )}
      >
        {labels.feedbackHeading}
        {earlier > 0 && <span className="ml-auto font-normal">{labels.earlier(earlier)}</span>}
      </div>
      <ul
        aria-label={labels.feedbackHeading}
        data-slot="feedback-memory-notes"
        className={cn(
          memoryList,
          "row-start-4 @min-[560px]/memory:col-start-1 @min-[560px]/memory:row-start-2",
        )}
      >
        {notes.map((note) => (
          <FeedbackNote key={note.item.id} {...note} labels={labels} />
        ))}
        {!notes.length && !earlier && (
          <li className={cn(memoryCard, "bg-foreground/[0.035] text-muted-foreground")}>
            {labels.noFeedback}
          </li>
        )}
      </ul>
    </>
  );
}
function Strength({ count }: { count: number }) {
  return (
    <span aria-hidden className="flex h-3.5 shrink-0 gap-0.5">
      {[1, 2, 3, 4, 5].map((n) => (
        <span
          key={n}
          className={cn(
            "w-[3px] rounded-full bg-current transition-colors duration-(--ui-duration-normal)",
            n > count && "bg-foreground/10",
          )}
        />
      ))}
    </span>
  );
}
function Topic({ label }: { label: string }) {
  return (
    <span title={label} className={cn(memoryBadge, "min-w-0 bg-current/15")}>
      <span className="text-[color-mix(in_srgb,currentColor_52%,var(--color-card-foreground))]">
        {label}
      </span>
    </span>
  );
}

/** 规则卡片的审核出口：未提供的回调不渲染对应按钮 */
type RuleReview = Pick<FeedbackMemoryBaseProps, "onKeep" | "onForget">;

interface RuleCardProps {
  row: RuleRow;
  review: RuleReview;
  labels: FeedbackMemoryLabels;
}
function RuleUsage({ used, labels }: { used?: number; labels: FeedbackMemoryLabels }) {
  const usage = used ? labels.used(used) : labels.notUsed;
  return (
    <span className="ml-auto flex min-w-0 items-center gap-1 text-muted-foreground" title={usage}>
      {!!used && (
        <Repeat
          aria-hidden
          size={14}
          strokeWidth={1.5}
          className="shrink-0 @max-[280px]/memory:hidden @min-[560px]/memory:@max-[600px]/memory:hidden"
        />
      )}
      <span className="truncate">{usage}</span>
    </span>
  );
}

function ReviewActions({ id, review, labels }: { id: string } & Omit<RuleCardProps, "row">) {
  const { onKeep, onForget } = review;
  return (
    <>
      {onKeep && (
        <button
          type="button"
          data-slot="feedback-memory-keep"
          className={cn(
            memoryButton,
            "ml-auto bg-foreground text-background hover:bg-foreground/85 active:bg-foreground/80",
          )}
          onClick={() => onKeep(id)}
        >
          {labels.keep}
        </button>
      )}
      {onForget && (
        <button
          type="button"
          data-slot="feedback-memory-forget"
          className={cn(memoryButton, !onKeep && "ml-auto")}
          onClick={() => onForget(id)}
        >
          {labels.forget}
        </button>
      )}
    </>
  );
}

function RuleDetails({ row, review, labels }: RuleCardProps) {
  const { rule, count, pending } = row;
  const corrections = labels.corrections(count);
  return (
    <div className="flex min-w-0 items-center gap-1.5 text-xs leading-[18px]">
      {rule.topic && <Topic label={rule.topic} />}
      {pending ? (
        <>
          <span className="sr-only">{corrections}</span>
          <span className="truncate text-muted-foreground">{labels.newRule}</span>
          <ReviewActions id={rule.id} review={review} labels={labels} />
        </>
      ) : (
        <>
          <span className="min-w-0 truncate text-muted-foreground" title={corrections}>
            {corrections}
          </span>
          <RuleUsage used={rule.used} labels={labels} />
        </>
      )}
    </div>
  );
}
function RuleCard({ row, review, labels }: RuleCardProps) {
  const { rule, tone, count, pending } = row;
  return (
    <li
      data-slot="feedback-memory-rule"
      data-state={pending ? "new" : "kept"}
      style={{ color: rule.color }}
      className={cn(
        memoryCard,
        tone,
        "gap-1 bg-card pl-3.5 shadow-xs ring-1 ring-border dark:bg-foreground/5",
        pending &&
          "gap-0.5 motion-safe:animate-[memory-rule-in_calc(var(--ui-duration-slow)*3)_ease-out]",
      )}
    >
      {count > 0 && <span aria-hidden className={cn(memoryPort, "-left-[3px]")} />}
      <div className="flex min-w-0 items-center justify-between gap-2.5">
        <span className="truncate font-medium text-card-foreground" title={rule.text}>
          {rule.text}
        </span>
        <Strength count={count} />
      </div>
      <RuleDetails row={row} review={review} labels={labels} />
    </li>
  );
}
interface LearnedProps {
  agent?: FeedbackMemoryAgent;
  model: MemoryModel;
  review: RuleReview;
  labels: FeedbackMemoryLabels;
}
function LearnedRules({ agent, model, review, labels }: LearnedProps) {
  const { learning, pending, rows } = model;
  const heading = labels.learnedHeading(agent?.name);
  return (
    <>
      <div className={cn(memoryHeading, "row-start-1 @min-[560px]/memory:col-start-3")}>
        <span className="size-4 shrink-0 p-0.5 text-window-system" style={{ color: agent?.color }}>
          <PixelMark seed={agent?.id ?? "agent"} learning={learning > 0} />
        </span>
        <span className="truncate">{learning ? labels.learningHeading(agent?.name) : heading}</span>
        {pending > 0 && (
          <span className={cn(memoryBadge, "ml-auto shrink-0 bg-trail/10 text-trail-strong")}>
            {labels.newCount(pending)}
          </span>
        )}
      </div>
      <ul
        aria-label={heading}
        data-slot="feedback-memory-rules"
        className={cn(memoryList, "row-start-2 @min-[560px]/memory:col-start-3")}
      >
        {rows.map((row) => (
          <RuleCard key={row.rule.id} row={row} review={review} labels={labels} />
        ))}
        {!rows.length && (
          <li className="px-3 py-5 text-muted-foreground">
            {learning ? labels.learningPlaceholder : labels.noRules}
          </li>
        )}
      </ul>
    </>
  );
}

interface MemoryBoardProps extends Omit<LearnedProps, "model"> {
  data: FeedbackMemoryData;
  limit: number;
}
function MemoryBoard({ data, limit, labels, ...rest }: MemoryBoardProps) {
  const model = useMemo(
    () => memoryModel(data.feedback, data.rules, limit, labels),
    [data.feedback, data.rules, limit, labels],
  );
  return (
    <>
      <output className="sr-only">{model.summary}</output>
      <div data-slot="feedback-memory-board" className={memoryBoard}>
        <FeedbackNotes notes={model.notes} earlier={model.earlier} labels={labels} />
        <MemoryLinks notes={model.notes} rows={model.rows} />
        <LearnedRules model={model} labels={labels} {...rest} />
      </div>
    </>
  );
}

/** 去掉组件自身的属性，剩余原生属性透传到根节点 */
function nativeSectionProps<TSource>(props: FeedbackMemoryProps<TSource>) {
  const {
    data: _data,
    adapter: _adapter,
    status: _status,
    error: _error,
    onRetry: _onRetry,
    loadingState: _loadingState,
    emptyState: _emptyState,
    errorState: _errorState,
    agent: _agent,
    limit: _limit,
    labels: _labels,
    onKeep: _onKeep,
    onForget: _onForget,
    className: _className,
    ...rest
  } = props;
  return rest;
}

const isEmptyMemory = (data: FeedbackMemoryData | undefined) =>
  !data || (data.feedback.length === 0 && data.rules.length === 0);

export function FeedbackMemory<TSource = FeedbackMemoryData>(props: FeedbackMemoryProps<TSource>) {
  const data = useAdaptedData(props);
  const status = resolveDataStatus(props.status, isEmptyMemory(data));
  const labels = useMemo(
    () => ({ ...DEFAULT_FEEDBACK_MEMORY_LABELS, ...props.labels }),
    [props.labels],
  );
  return (
    <section
      aria-label={labels.title}
      aria-busy={status === "loading" || undefined}
      data-slot="feedback-memory"
      data-status={status}
      className={cn(feedbackMemoryVariants, props.className)}
      {...nativeSectionProps(props)}
    >
      <style>{memoryMotion}</style>
      <DataState
        status={status}
        error={props.error}
        onRetry={props.onRetry}
        loadingState={props.loadingState}
        emptyState={props.emptyState}
        errorState={props.errorState}
        labels={labels}
        className="p-4"
      >
        {data && (
          <MemoryBoard
            data={data}
            limit={props.limit ?? 8}
            agent={props.agent}
            review={{ onKeep: props.onKeep, onForget: props.onForget }}
            labels={labels}
          />
        )}
      </DataState>
    </section>
  );
}
