"use client";

/**
 * DocumentExtractionReview：源文档画布与结构化字段核对卡片。
 * 左侧渲染源文档与百分比定位框，右侧按顺序逐项处理待核对风险项并悬停连线高置信度字段，
 * 全部通过后解锁审批入账。支持数据适配（adapter）、受控/非受控状态与命令式句柄。
 */
import { DataState, resolveDataStatus, useAdaptedData } from "@matt-ui/ui/data-state";
import { cn } from "@matt-ui/utils";
import { MotionConfig } from "motion/react";
import { useCallback, useMemo, useRef, type RefObject } from "react";
import { DocumentCanvas, DocumentWireOverlay } from "./document-extract.canvas.js";
import {
  useDeElbowWire,
  useDocumentExtractHandle,
  useDocumentExtractState,
  type DocumentExtractController,
} from "./document-extract.hooks.js";
import {
  buildDocumentExtractModel,
  DEFAULT_DOCUMENT_EXTRACT_LABELS,
  type ComputedDocumentExtractModel,
} from "./document-extract.model.js";
import { DocumentFieldsList, DocumentFooter, DocumentHeader } from "./document-extract.panel.js";
import { DocumentCheckQueue } from "./document-extract.queue.js";
import type {
  DocumentExtractData,
  DocumentExtractLabels,
  DocumentExtractionReviewProps,
} from "./document-extract.types.js";
import { deGrid, dePanel, deRoot } from "./document-extract.variants.js";

function nativeDeArticleProps<TSource>(props: DocumentExtractionReviewProps<TSource>) {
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
    choices: _choices,
    defaultChoices: _defaultChoices,
    onChoose: _onChoose,
    pointedId: _pointedId,
    defaultPointedId: _defaultPointedId,
    onPointChange: _onPointChange,
    decision: _decision,
    defaultDecision: _defaultDecision,
    onApprove: _onApprove,
    onReject: _onReject,
    labels: _labels,
    className: _className,
    ...rest
  } = props;
  return rest;
}

interface ReviewContentProps {
  data: DocumentExtractData;
  model: ComputedDocumentExtractModel;
  ctrl: DocumentExtractController;
  labels: DocumentExtractLabels;
  hasApprove: boolean;
  hasReject: boolean;
}

function useDeElementRegistry() {
  const mapRef = useRef<Map<string, HTMLElement>>(new Map());
  const register = useCallback((fieldId: string, el: HTMLElement | null) => {
    if (el) mapRef.current.set(fieldId, el);
    else mapRef.current.delete(fieldId);
  }, []);
  return { mapRef, register };
}

function DocumentPanelColumn({
  props,
  panelRef,
  checkCardRef,
  onRegisterRow,
}: {
  props: ReviewContentProps;
  panelRef: RefObject<HTMLDivElement | null>;
  checkCardRef: RefObject<HTMLDivElement | null>;
  onRegisterRow: (fieldId: string, el: HTMLElement | null) => void;
}) {
  const { data, model, ctrl, labels, hasApprove, hasReject } = props;
  return (
    <div ref={panelRef} data-slot="document-extract-panel" className={dePanel}>
      <DocumentHeader label={data.label} title={data.title} />
      <DocumentCheckQueue
        model={model}
        page={data.page}
        labels={labels}
        checkCardRef={checkCardRef}
        onChoose={ctrl.choose}
      />
      <DocumentFieldsList
        model={model}
        pointedId={ctrl.pointedId}
        labels={labels}
        onPoint={ctrl.point}
        onRegisterRow={onRegisterRow}
      />
      <DocumentFooter
        model={model}
        decision={ctrl.decision}
        labels={labels}
        hasApprove={hasApprove}
        hasReject={hasReject}
        onApprove={() => ctrl.approve(model.canApprove)}
        onReject={ctrl.reject}
      />
    </div>
  );
}

function DocumentExtractBody(props: ReviewContentProps) {
  const stageRef = useRef<HTMLDivElement | null>(null);
  const trayRef = useRef<HTMLDivElement | null>(null);
  const panelRef = useRef<HTMLDivElement | null>(null);
  const checkCardRef = useRef<HTMLDivElement | null>(null);
  const boxes = useDeElementRegistry();
  const rows = useDeElementRegistry();
  const wireRefs = useMemo(
    () => ({
      rootRef: stageRef,
      trayRef,
      panelRef,
      boxRefs: boxes.mapRef,
      rowRefs: rows.mapRef,
      checkCardRef,
    }),
    [boxes.mapRef, rows.mapRef],
  );
  const wire = useDeElbowWire(wireRefs, props.model.wireTarget);

  return (
    <div ref={stageRef} className={cn("relative", deGrid)}>
      <DocumentCanvas
        page={props.data.page}
        fields={props.data.fields}
        boxStates={props.model.boxStates}
        pointedId={props.ctrl.pointedId}
        trayRef={trayRef}
        onRegisterBox={boxes.register}
        ariaLabel={props.labels.canvasAriaLabel}
      />
      <DocumentPanelColumn
        props={props}
        panelRef={panelRef}
        checkCardRef={checkCardRef}
        onRegisterRow={rows.register}
      />
      <DocumentWireOverlay wire={wire} />
    </div>
  );
}

export function DocumentExtractionReview<TSource = DocumentExtractData>(
  props: DocumentExtractionReviewProps<TSource>,
) {
  const data = useAdaptedData(props);
  const dataStatus = resolveDataStatus(props.status, !data || data.fields.length === 0);
  const labels = useMemo(
    () => ({ ...DEFAULT_DOCUMENT_EXTRACT_LABELS, ...props.labels }),
    [props.labels],
  );
  const ctrl = useDocumentExtractState(props, data);
  const model = useMemo(
    () =>
      data ? buildDocumentExtractModel(data, ctrl.choices, ctrl.pointedId, ctrl.decision) : null,
    [data, ctrl.choices, ctrl.pointedId, ctrl.decision],
  );
  useDocumentExtractHandle(props.handleRef, ctrl, model);

  return (
    <MotionConfig reducedMotion="user">
      <article
        data-slot="document-extraction-review"
        className={cn(deRoot, props.className)}
        {...nativeDeArticleProps(props)}
      >
        <DataState
          status={dataStatus}
          error={props.error}
          onRetry={props.onRetry}
          loadingState={props.loadingState}
          emptyState={props.emptyState}
          errorState={props.errorState}
          labels={labels}
        >
          {data && model && (
            <DocumentExtractBody
              data={data}
              model={model}
              ctrl={ctrl}
              labels={labels}
              hasApprove={Boolean(props.onApprove)}
              hasReject={Boolean(props.onReject)}
            />
          )}
        </DataState>
      </article>
    </MotionConfig>
  );
}
