"use client";

/**
 * AiCitation：现代行内引用角标、来源胶囊条与分层溯源预览卡片。
 * 数据由使用者提供（data，可经 adapter 转换），支持加载 / 空 / 错误状态与受控来源切换。
 */
import { cn } from "@matt-ui/utils";
import { useId, useMemo, useState } from "react";
import { DataState, resolveDataStatus, useAdaptedData } from "../data-state/index.js";
import {
  CitationAnswerBlock,
  CitationSourcePreview,
  CitationSourceStrip,
  defaultFormatDate,
  defaultFormatScore,
} from "./ai-citation.parts.js";
import type {
  AiCitationData,
  AiCitationLabels,
  AiCitationProps,
  AiCitationSource,
  AiCitationVariant,
} from "./ai-citation.types.js";
import { citationShellVariants, DEFAULT_AI_CITATION_LABELS } from "./ai-citation.variants.js";

function nativeDivProps<TSource>(props: AiCitationProps<TSource>) {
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
    variant: _variant,
    activeId: _activeId,
    defaultActiveId: _defaultActiveId,
    onActiveIdChange: _onActiveIdChange,
    onSelect: _onSelect,
    formatValue: _formatValue,
    formatDate: _formatDate,
    labels: _labels,
    className: _className,
    ...rest
  } = props;
  return rest;
}

function CitationContent({
  data,
  active,
  variant,
  labels,
  formatValue,
  formatDate,
  onPick,
}: {
  data: AiCitationData;
  active?: AiCitationSource;
  variant: AiCitationVariant;
  labels: AiCitationLabels;
  formatValue: (score: number) => string;
  formatDate: (date: Date | string | number) => string;
  onPick: (src: AiCitationSource) => void;
}) {
  return (
    <>
      {data.answer && (
        <CitationAnswerBlock
          answer={data.answer}
          sources={data.sources}
          activeId={active?.id}
          labels={labels}
          onPick={onPick}
        />
      )}
      <CitationSourceStrip
        sources={data.sources}
        activeId={active?.id}
        labels={labels}
        onPick={onPick}
      />
      {active && (
        <CitationSourcePreview
          source={active}
          inline={variant === "inline"}
          formatValue={formatValue}
          formatDate={formatDate}
          labels={labels}
        />
      )}
    </>
  );
}

function useCitationState<TSource>(props: AiCitationProps<TSource>) {
  const data = useAdaptedData(props);
  const sources = data?.sources ?? [];
  const status = resolveDataStatus(props.status, sources.length === 0);
  const labels = useMemo(
    () => ({ ...DEFAULT_AI_CITATION_LABELS, ...props.labels }),
    [props.labels],
  );
  const [innerActiveId, setInnerActiveId] = useState(props.defaultActiveId ?? "");
  const currentId = props.activeId ?? innerActiveId;
  const active = sources.find((src) => src.id === currentId) ?? sources[0];

  const handlePick = (src: AiCitationSource) => {
    if (props.activeId === undefined) setInnerActiveId(src.id);
    props.onActiveIdChange?.(src.id);
    props.onSelect?.(src);
  };

  return {
    status,
    settled: status === "success" ? data : undefined,
    variant: props.variant ?? "card",
    labels,
    active,
    formatValue: props.formatValue ?? defaultFormatScore,
    formatDate: props.formatDate ?? defaultFormatDate,
    handlePick,
  };
}

export function AiCitation<TSource = AiCitationData>(props: AiCitationProps<TSource>) {
  const s = useCitationState(props);
  const titleId = useId();

  return (
    <div
      data-slot="ai-citation"
      data-variant={s.variant}
      data-status={s.status}
      aria-labelledby={props.title ? titleId : undefined}
      aria-busy={s.status === "loading" || undefined}
      className={cn(citationShellVariants({ variant: s.variant }), props.className)}
      {...nativeDivProps(props)}
    >
      {props.title && (
        <h2
          id={titleId}
          data-slot="citation-header"
          className="m-0 text-sm leading-5 font-semibold text-foreground"
        >
          {props.title}
        </h2>
      )}
      <DataState
        status={s.status}
        error={props.error}
        onRetry={props.onRetry}
        loadingState={props.loadingState}
        emptyState={props.emptyState}
        errorState={props.errorState}
        labels={s.labels}
      >
        {s.settled && (
          <CitationContent
            data={s.settled}
            active={s.active}
            variant={s.variant}
            labels={s.labels}
            formatValue={s.formatValue}
            formatDate={s.formatDate}
            onPick={s.handlePick}
          />
        )}
      </DataState>
    </div>
  );
}
