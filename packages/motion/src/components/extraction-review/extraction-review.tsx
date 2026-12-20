"use client";

/**
 * ExtractionReview：核对智能体从文档中抽取的字段、来源连线与纠错教训。
 * 数据由使用者提供（data，可经 adapter 从自有接口数据转换），支持受控文档/字段选择与加载/空/错误状态。
 */
import { DataState, resolveDataStatus, useAdaptedData } from "@matt-ui/ui/data-state";
import { cn } from "@matt-ui/utils";
import { MotionConfig } from "motion/react";
import { useId, useMemo, useState, type ReactNode } from "react";
import { ExrCasesCard } from "./extraction-review.cases.js";
import { exrCss } from "./extraction-review.css.js";
import {
  DEFAULT_EXTRACTION_REVIEW_LABELS,
  EXR_DEFAULT_REASONS,
  formatExtractionCount,
} from "./extraction-review.model.js";
import type {
  ExtractionReviewData,
  ExtractionReviewLabels,
  ExtractionReviewProps,
  FailureCase,
  ReviewDoc,
} from "./extraction-review.types.js";
import { exrCard, exrRoot } from "./extraction-review.variants.js";
import { DocTabs, Workspace } from "./extraction-review.workspace.js";

const EMPTY_CASES: readonly FailureCase[] = [];

function nativeSectionProps<TSource>(props: ExtractionReviewProps<TSource>) {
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
    reasons: _reasons,
    activeDocId: _activeDocId,
    defaultDocId: _defaultDocId,
    onActiveDocIdChange: _onActiveDocIdChange,
    activeFieldId: _activeFieldId,
    defaultFieldId: _defaultFieldId,
    onActiveFieldIdChange: _onActiveFieldIdChange,
    onCheckField: _onCheckField,
    onSaveCase: _onSaveCase,
    formatValue: _formatValue,
    labels: _labels,
    className: _className,
    "aria-label": _ariaLabel,
    ...rest
  } = props;
  return rest;
}

function ReviewHeader({ title }: { title: ReactNode }) {
  return (
    <header
      data-slot="extraction-review-header"
      className="flex items-center justify-between gap-2 px-1"
    >
      <h2 className="m-0 text-sm font-medium text-foreground">{title}</h2>
    </header>
  );
}

function useReviewState<TSource>(props: ExtractionReviewProps<TSource>) {
  const data = useAdaptedData(props);
  const isEmpty = !data || data.docs.length === 0;
  const dataStatus = resolveDataStatus(props.status, isEmpty);
  const labels = useMemo(
    () => ({ ...DEFAULT_EXTRACTION_REVIEW_LABELS, ...props.labels }),
    [props.labels],
  );
  const [innerDocId, setInnerDocId] = useState(props.defaultDocId);
  const activeKey = props.activeDocId ?? innerDocId;
  const doc = data ? (data.docs.find((d) => d.id === activeKey) ?? data.docs[0]) : undefined;
  const selectDoc = (id: string) => {
    if (props.activeDocId === undefined) setInnerDocId(id);
    props.onActiveDocIdChange?.(id);
  };
  return {
    data,
    doc,
    activeKey,
    dataStatus,
    labels,
    selectDoc,
    activeReasons: props.reasons?.length ? props.reasons : EXR_DEFAULT_REASONS,
    formatValue: props.formatValue ?? formatExtractionCount,
  };
}

function ReviewBody<TSource>({
  props,
  data,
  doc,
  activeKey,
  labels,
  activeReasons,
  formatValue,
  selectDoc,
}: {
  props: ExtractionReviewProps<TSource>;
  data: ExtractionReviewData;
  doc: ReviewDoc;
  activeKey: string | undefined;
  labels: ExtractionReviewLabels;
  activeReasons: typeof EXR_DEFAULT_REASONS;
  formatValue: (value: number) => string;
  selectDoc: (id: string) => void;
}) {
  return (
    <>
      <DocTabs
        docs={data.docs}
        activeDocId={doc.id}
        navLabel={labels.documentsNav}
        selectDoc={selectDoc}
      />
      <Workspace
        key={doc.id}
        doc={doc}
        model={data.model}
        controlledFieldId={props.activeFieldId}
        defaultFieldId={activeKey === props.defaultDocId ? props.defaultFieldId : undefined}
        onFieldChange={props.onActiveFieldIdChange}
        activeReasons={activeReasons}
        labels={labels}
        onCheckField={props.onCheckField}
        onSaveCase={props.onSaveCase}
      />
      <ExrCasesCard
        cases={data.cases ?? EMPTY_CASES}
        modelName={data.model.name}
        labels={labels}
        formatValue={formatValue}
      />
    </>
  );
}

export function ExtractionReview<TSource = ExtractionReviewData>(
  props: ExtractionReviewProps<TSource>,
) {
  const uid = useId();
  const state = useReviewState(props);
  const showHeader = props.title !== undefined || state.dataStatus !== "success";

  return (
    <MotionConfig reducedMotion="user">
      <section
        {...nativeSectionProps(props)}
        data-slot="extraction-review"
        data-status={state.dataStatus}
        aria-busy={state.dataStatus === "loading" || undefined}
        aria-label={props["aria-label"] ?? `${state.labels.title} ${uid}`}
        className={cn(exrRoot, props.className)}
      >
        <style>{exrCss}</style>
        {showHeader && <ReviewHeader title={props.title ?? state.labels.title} />}
        <DataState
          status={state.dataStatus}
          error={props.error}
          onRetry={props.onRetry}
          loadingState={props.loadingState}
          emptyState={props.emptyState}
          errorState={props.errorState}
          labels={state.labels}
          skeletonRows={4}
          className={cn(exrCard, "p-6")}
        >
          {state.data && state.doc && (
            <ReviewBody
              props={props}
              data={state.data}
              doc={state.doc}
              activeKey={state.activeKey}
              labels={state.labels}
              activeReasons={state.activeReasons}
              formatValue={state.formatValue}
              selectDoc={state.selectDoc}
            />
          )}
        </DataState>
      </section>
    </MotionConfig>
  );
}
