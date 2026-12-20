"use client";

/**
 * JudgeBracket：淘汰赛评审对阵图。候选方案、裁决与评审进度由使用者经 data（可配合 adapter）提供，
 * 组件负责渲染晋级路径、对决详情、加载 / 空 / 错误状态与采用回调；固定查看的场次支持受控与非受控。
 */
import { cn } from "@matt-ui/utils";
import { GitMerge, LoaderCircle } from "lucide-react";
import { useId, useMemo, useState } from "react";
import { DataState, resolveDataStatus, useAdaptedData } from "../data-state/index.js";
import { BracketBoard } from "./judge-bracket.board.js";
import { BracketDetail } from "./judge-bracket.detail.js";
import {
  buildBracket,
  DEFAULT_JUDGE_BRACKET_LABELS,
  type BracketMatch,
  type BracketModel,
} from "./judge-bracket.model.js";
import type {
  JudgeBracketBaseProps,
  JudgeBracketData,
  JudgeBracketLabels,
  JudgeBracketProps,
} from "./judge-bracket.types.js";
import { bracketShell, bracketStyles } from "./judge-bracket.variants.js";

const defaultFormatScore = (score: number) => score.toFixed(1);

interface HeaderProps extends Pick<JudgeBracketBaseProps, "title" | "task"> {
  bracket: BracketModel | null;
  total: number;
  labels: JudgeBracketLabels;
}

function HeaderProgress({
  bracket,
  total,
  labels,
}: Required<Pick<HeaderProps, "labels">> & {
  bracket: BracketModel;
  total: number;
}) {
  const { champion, current, completed } = bracket;
  return (
    <output className="ml-auto flex max-w-[65%] shrink-0 items-center gap-2.5 text-xs text-muted-foreground">
      {current.judging && (
        <span className="inline-flex shrink-0 items-center gap-1 rounded-sm bg-trail/10 px-1.5 py-0.5 text-[11px] leading-4 text-trail-strong">
          <LoaderCircle
            aria-hidden="true"
            size={11}
            className="animate-spin [animation-duration:calc(3*var(--ui-duration-slow))] motion-reduce:animate-none"
          />
          {labels.judgingBadge}
        </span>
      )}
      <span className="min-w-0 truncate tabular-nums" title={champion?.name}>
        {champion
          ? labels.champion(champion.name)
          : labels.progress(current.stage, completed, total)}
      </span>
    </output>
  );
}

function BracketHeader({ title, task, bracket, total, labels }: HeaderProps) {
  const heading = title ?? labels.title;
  return (
    <div data-slot="judge-header" className="mb-3 flex min-w-0 items-center gap-2">
      <GitMerge aria-hidden="true" size={16} className="shrink-0 rotate-90 text-muted-foreground" />
      <h2 className="m-0 min-w-0 truncate text-[13px] leading-5 font-semibold" title={heading}>
        {heading}
      </h2>
      {task && (
        <span title={task} className="min-w-0 flex-1 truncate text-muted-foreground">
          {task}
        </span>
      )}
      {bracket && <HeaderProgress bracket={bracket} total={total} labels={labels} />}
    </div>
  );
}

function useSelectedMatch(props: JudgeBracketBaseProps, bracket: BracketModel | null) {
  const { selectedMatch, defaultSelectedMatch, onSelectedMatchChange } = props;
  const [inner, setInner] = useState<string | null>(defaultSelectedMatch ?? null);
  const key = selectedMatch === undefined ? inner : selectedMatch;
  const match = key ? bracket?.rounds.flat().find((item) => item.key === key) : undefined;
  const pinned = match?.pair.some(Boolean) ? match : undefined;
  const select = (next: BracketMatch | null) => {
    const value = next && next !== pinned ? next.key : null;
    if (selectedMatch === undefined) setInner(value);
    onSelectedMatchChange?.(value);
  };
  return { pinned, select };
}

interface ContentProps {
  props: JudgeBracketBaseProps;
  data: JudgeBracketData;
  bracket: BracketModel | null;
  labels: JudgeBracketLabels;
}

function BracketContent({ props, data, bracket, labels }: ContentProps) {
  const { pinned, select } = useSelectedMatch(props, bracket);
  const detailsId = useId();
  const count = data.contenders.length;
  if (!bracket) return <output>{labels.invalidCount(count)}</output>;
  const selected = pinned ?? bracket.current;
  const formatScore = props.formatScore ?? defaultFormatScore;
  return (
    <>
      <BracketBoard
        {...bracket}
        label={labels.board(count, props.judge)}
        detailsId={detailsId}
        selected={selected}
        pinned={Boolean(pinned)}
        labels={labels}
        formatScore={formatScore}
        onSelect={select}
      />
      <BracketDetail
        id={detailsId}
        match={selected}
        judge={props.judge}
        labels={labels}
        formatScore={formatScore}
        onPick={props.onPick}
      />
    </>
  );
}

/** 去掉组件自身的属性，剩余原生属性透传到根节点 */
function nativeDivProps<TSource>(props: JudgeBracketProps<TSource>) {
  const {
    data: _data,
    adapter: _adapter,
    status: _status,
    error: _error,
    onRetry: _onRetry,
    loadingState: _loadingState,
    emptyState: _emptyState,
    errorState: _errorState,
    title: _title,
    judge: _judge,
    task: _task,
    selectedMatch: _selectedMatch,
    defaultSelectedMatch: _defaultSelectedMatch,
    onSelectedMatchChange: _onSelectedMatchChange,
    formatScore: _formatScore,
    labels: _labels,
    onPick: _onPick,
    className: _className,
    ...rest
  } = props;
  return rest;
}

export function JudgeBracket<TSource = JudgeBracketData>(props: JudgeBracketProps<TSource>) {
  const data = useAdaptedData(props);
  const status = resolveDataStatus(props.status, !data?.contenders.length);
  const labels = useMemo(
    () => ({ ...DEFAULT_JUDGE_BRACKET_LABELS, ...props.labels }),
    [props.labels],
  );
  const bracket = useMemo(() => (data ? buildBracket(data, labels) : null), [data, labels]);
  const settled = status === "success" ? data : undefined;
  return (
    <div
      data-slot="judge-bracket"
      data-status={status}
      aria-busy={status === "loading" || undefined}
      className={cn(bracketShell, props.className)}
      {...nativeDivProps(props)}
    >
      <style>{bracketStyles}</style>
      <BracketHeader
        title={props.title}
        task={props.task}
        bracket={settled ? bracket : null}
        total={(data?.contenders.length ?? 1) - 1}
        labels={labels}
      />
      <DataState
        status={status}
        error={props.error}
        onRetry={props.onRetry}
        loadingState={props.loadingState}
        emptyState={props.emptyState}
        errorState={props.errorState}
        labels={labels}
      >
        {settled && (
          <BracketContent props={props} data={settled} bracket={bracket} labels={labels} />
        )}
      </DataState>
    </div>
  );
}
