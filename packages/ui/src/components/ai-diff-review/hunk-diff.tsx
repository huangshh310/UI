"use client";

/**
 * HunkDiffReview：Hunk 级流式代码差异审阅卡片，支持单栏/分栏视图、词法级行内高亮、
 * 单块接受/拒绝/撤销、批量裁决、完整键盘快捷键与命令式句柄。
 */
import { cn } from "@matt-ui/utils";
import { useMemo, useRef } from "react";
import { DataState, resolveDataStatus, useAdaptedData } from "../data-state/index.js";
import { HunkDiffCard } from "./hunk-diff.card.js";
import { HunkDiffFooter } from "./hunk-diff.footer.js";
import { HunkDiffHeader } from "./hunk-diff.header.js";
import {
  useDiffHandle,
  useDiffKeyboard,
  useHunkDiffActions,
  useHunkDiffState,
  type HunkDiffActions,
  type HunkDiffState,
} from "./hunk-diff.hooks.js";
import {
  buildHunkDiffModel,
  DEFAULT_HUNK_DIFF_LABELS,
  type ComputedDiffModel,
} from "./hunk-diff.model.js";
import type {
  HunkDiffData,
  HunkDiffLabels,
  HunkDiffReviewBaseProps,
  HunkDiffReviewProps,
} from "./hunk-diff.types.js";
import { hdBodyScroll, hdRoot } from "./hunk-diff.variants.js";

function nativeArticleProps<TSource>(props: HunkDiffReviewProps<TSource>) {
  const {
    data: _data,
    adapter: _adapter,
    status: _status,
    error: _error,
    onRetry: _onRetry,
    loadingState: _loadingState,
    emptyState: _emptyState,
    errorState: _errorState,
    handleRef: _handleRef,
    shown: _shown,
    bodyHeight: _bodyHeight,
    view: _view,
    defaultView: _defaultView,
    onViewChange: _onViewChange,
    verdicts: _verdicts,
    defaultVerdicts: _defaultVerdicts,
    onVerdictsChange: _onVerdictsChange,
    applied: _applied,
    onApply: _onApply,
    onOpenFile: _onOpenFile,
    labels: _labels,
    className: _className,
    ...rest
  } = props;
  return rest;
}

interface ScrollBodyProps {
  model: ComputedDiffModel;
  state: HunkDiffState;
  actions: HunkDiffActions;
  bodyHeight: number;
  labels: HunkDiffLabels;
}

function HunkDiffScrollArea({ model, state, actions, bodyHeight, labels }: ScrollBodyProps) {
  return (
    <div
      // oxlint-disable-next-line jsx-a11y/no-noninteractive-tabindex -- 纯滚动差异区域需要键盘聚焦
      tabIndex={0}
      aria-label={labels.scrollRegion}
      className={hdBodyScroll}
      style={{ height: bodyHeight }}
    >
      {model.hunks.map((item, idx) => (
        <HunkDiffCard
          key={item.hunk.id}
          item={item}
          view={state.view}
          focused={idx === state.focusedIndex && !model.streaming}
          applied={state.applied}
          labels={labels}
          onFocus={() => state.setFocusedIndex(idx)}
          onAccept={() => actions.setSingleVerdict(item.hunk.id, "accepted")}
          onReject={() => actions.setSingleVerdict(item.hunk.id, "rejected")}
          onUndo={() => actions.setSingleVerdict(item.hunk.id, "pending")}
        />
      ))}
      {!model.streaming && (
        <div className="flex items-center gap-3 py-1 text-[11.5px] text-muted-foreground">
          <span className="h-px flex-1 bg-border/80 dark:bg-white/10" aria-hidden="true" />
          <span>{labels.noOtherChanges(model.fileName)}</span>
          <span className="h-px flex-1 bg-border/80 dark:bg-white/10" aria-hidden="true" />
        </div>
      )}
    </div>
  );
}

function HunkDiffBody({
  data,
  model,
  state,
  actions,
  props,
  labels,
}: {
  data: HunkDiffData;
  model: ComputedDiffModel;
  state: HunkDiffState;
  actions: HunkDiffActions;
  props: HunkDiffReviewBaseProps;
  labels: HunkDiffLabels;
}) {
  return (
    <>
      <HunkDiffHeader
        title={data.title}
        model={model}
        view={state.view}
        labels={labels}
        onViewChange={state.setView}
      />
      <HunkDiffScrollArea
        model={model}
        state={state}
        actions={actions}
        bodyHeight={props.bodyHeight ?? 440}
        labels={labels}
      />
      <HunkDiffFooter
        model={model}
        focusedIndex={state.focusedIndex}
        applied={state.applied}
        hasOnApply={Boolean(props.onApply)}
        hasOnOpenFile={Boolean(props.onOpenFile)}
        labels={labels}
        onRejectAll={() => actions.setPendingAll("rejected")}
        onAcceptAll={() => actions.setPendingAll("accepted")}
        onApply={actions.applyAll}
        onOpenFile={() => props.onOpenFile?.(data.file)}
      />
    </>
  );
}

export function HunkDiffReview<TSource = HunkDiffData>(props: HunkDiffReviewProps<TSource>) {
  const rootRef = useRef<HTMLElement>(null);
  const data = useAdaptedData(props);
  const status = resolveDataStatus(props.status, !data || data.hunks.length === 0);
  const labels = useMemo(() => ({ ...DEFAULT_HUNK_DIFF_LABELS, ...props.labels }), [props.labels]);
  const state = useHunkDiffState(data, props);
  const model = useMemo(
    () => (data ? buildHunkDiffModel(data, state.verdicts, props.shown) : null),
    [data, state.verdicts, props.shown],
  );
  const actions = useHunkDiffActions(data, props, state, Boolean(model?.streaming));
  const toggleView = useDiffHandle(props.handleRef, state, actions);
  useDiffKeyboard(rootRef, actions, toggleView);

  return (
    <article
      ref={rootRef}
      // oxlint-disable-next-line jsx-a11y/no-noninteractive-tabindex -- 支持容器级键盘审阅快捷键
      tabIndex={0}
      aria-label={labels.region}
      aria-busy={status === "loading" || undefined}
      data-slot="hunk-diff-review"
      data-status={status}
      data-view={state.view}
      data-applied={state.applied || undefined}
      className={cn(hdRoot, props.className)}
      {...nativeArticleProps(props)}
    >
      <DataState
        status={status}
        error={props.error}
        onRetry={props.onRetry}
        loadingState={props.loadingState}
        emptyState={props.emptyState}
        errorState={props.errorState}
        labels={labels}
        skeletonRows={6}
      >
        {status === "success" && data && model && (
          <HunkDiffBody
            data={data}
            model={model}
            state={state}
            actions={actions}
            props={props}
            labels={labels}
          />
        )}
      </DataState>
    </article>
  );
}
