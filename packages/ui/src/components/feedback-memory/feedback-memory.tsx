"use client";

/**
 * FeedbackMemory：把使用者提供的反馈连到智能体学到的规则（data，可经 adapter 转换），
 * 组件负责渲染证据连线、读屏摘要、加载 / 空 / 错误状态，并把保留与忘记交给 onKeep / onForget。
 */
import { useMemo } from "react";
import { cn } from "@matt-ui/utils";
import { DataState, resolveDataStatus, useAdaptedData } from "../data-state/index.js";
import type {
  FeedbackMemoryData,
  FeedbackMemoryLabels,
  FeedbackMemoryProps,
  FeedbackMemoryAgent,
} from "./feedback-memory.types.js";
import {
  DEFAULT_FEEDBACK_MEMORY_LABELS,
  memoryModel,
  type MemoryModel,
} from "./feedback-memory.model.js";
import { MemoryLinks, PixelMark } from "./feedback-memory.marks.js";
import { FeedbackNotes } from "./feedback-memory.notes.js";
import { RuleCard, type RuleReview } from "./feedback-memory.rules.js";
import {
  feedbackMemoryVariants,
  memoryBadge,
  memoryBoard,
  memoryHeading,
  memoryList,
  memoryMotion,
} from "./feedback-memory.variants.js";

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
