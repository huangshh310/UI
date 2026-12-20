"use client";

/**
 * SourceMap：结构化提取字段与原始文档引用片段的溯源映射视图。
 * 文档与字段由使用者提供（data，可经 adapter 转换）；当前文档、自动轮播与选中字段均支持受控与非受控，
 * 并提供加载、空、错误状态。
 */
import {
  DataState,
  resolveDataStatus,
  useAdaptedData,
  type DataStatus,
} from "@matt-ui/ui/data-state";
import { cn } from "@matt-ui/utils";
import { useReducedMotion } from "motion/react";
import { useEffect, useMemo, useRef, useState } from "react";
import { InputDocCard, OutputFieldsCard } from "./source-map.cards.js";
import { DEFAULT_SOURCE_MAP_LABELS, useControllable } from "./source-map.model.js";
import { mapFieldToneIndices } from "./source-map.parts.js";
import type {
  SourceMapBaseProps,
  SourceMapItem,
  SourceMapLabels,
  SourceMapProps,
} from "./source-map.types.js";
import { smGrid, smRoot } from "./source-map.variants.js";
import { SourceMapWires } from "./source-map.wires.js";

/** 去掉组件自身的属性，剩余原生属性透传到根节点 */
function nativeDivProps<TSource>(props: SourceMapProps<TSource>) {
  const {
    data: _data,
    adapter: _adapter,
    status: _status,
    error: _error,
    onRetry: _onRetry,
    loadingState: _loadingState,
    emptyState: _emptyState,
    errorState: _errorState,
    model: _model,
    docIndex: _docIndex,
    defaultDocIndex: _defaultDocIndex,
    onDocIndexChange: _onDocIndexChange,
    playing: _playing,
    defaultPlaying: _defaultPlaying,
    onPlayingChange: _onPlayingChange,
    selected: _selected,
    defaultSelected: _defaultSelected,
    onSelectedChange: _onSelectedChange,
    onSelect: _onSelect,
    surface: _surface,
    labels: _labels,
    className: _className,
    ...rest
  } = props;
  return rest;
}

const EMPTY_DOCS: readonly SourceMapItem[] = [];

function useSourceMapState(props: SourceMapBaseProps, docs: readonly SourceMapItem[]) {
  const total = docs.length;
  const [rawIndex, setDocIndex] = useControllable(
    props.docIndex,
    props.defaultDocIndex ?? 0,
    props.onDocIndexChange,
  );
  const [playing, setPlaying] = useControllable(
    props.playing,
    props.defaultPlaying ?? false,
    props.onPlayingChange,
  );
  const [selectedId, setSelectedId] = useControllable<string | null>(
    props.selected,
    props.defaultSelected ?? null,
    props.onSelectedChange,
  );
  const [hoveredId, setHoveredId] = useState<string | null>(null);
  const docIndex = total > 0 ? ((rawIndex % total) + total) % total : 0;
  const doc = docs[docIndex];
  const activeFieldId = hoveredId ?? selectedId;
  const step = (delta: number) => setDocIndex((docIndex + delta + total) % total);
  const toggleSelected = (id: string) => setSelectedId(selectedId === id ? null : id);

  const stepRef = useRef(step);
  useEffect(() => {
    stepRef.current = step;
  });
  useEffect(() => {
    if (!playing || total <= 1 || activeFieldId) return;
    const timer = window.setInterval(() => stepRef.current(1), 4500);
    return () => window.clearInterval(timer);
  }, [playing, total, activeFieldId]);

  const toneMap = useMemo(
    () => (doc ? mapFieldToneIndices(doc) : new Map<string, number>()),
    [doc],
  );
  return {
    doc,
    docIndex,
    total,
    playing,
    setPlaying,
    activeFieldId,
    setHoveredId,
    toggleSelected,
    step,
    toneMap,
  };
}

interface SourceMapGridProps {
  props: SourceMapBaseProps;
  docs: readonly SourceMapItem[];
  labels: SourceMapLabels;
}

function SourceMapGrid({ props, docs, labels }: SourceMapGridProps) {
  const s = useSourceMapState(props, docs);
  const gridRef = useRef<HTMLDivElement>(null);
  const reduced = Boolean(useReducedMotion());
  const currentDoc = s.doc;
  if (!currentDoc) return null;

  return (
    <div ref={gridRef} data-slot="source-map-grid" className={smGrid}>
      <SourceMapWires
        activeFieldId={s.activeFieldId}
        docId={currentDoc.id}
        gridRef={gridRef}
        reduced={reduced}
        toneMap={s.toneMap}
      />
      <InputDocCard
        activeFieldId={s.activeFieldId}
        doc={currentDoc}
        docIndex={s.docIndex}
        labels={labels}
        onFocusField={s.toggleSelected}
        onNext={() => s.step(1)}
        onPrev={() => s.step(-1)}
        onTogglePlay={() => s.setPlaying(!s.playing)}
        playing={s.playing}
        totalDocs={s.total}
      />
      <OutputFieldsCard
        activeFieldId={s.activeFieldId}
        doc={currentDoc}
        labels={labels}
        modelName={props.model?.name ?? labels.modelName}
        modelSubtitle={props.model?.subtitle ?? labels.modelSubtitle}
        onActivate={(field) => {
          s.toggleSelected(field.id);
          props.onSelect?.(field, currentDoc);
        }}
        onHover={s.setHoveredId}
        toneMap={s.toneMap}
      />
    </div>
  );
}

export function SourceMap<TSource = readonly SourceMapItem[]>(props: SourceMapProps<TSource>) {
  const docs = useAdaptedData(props) ?? EMPTY_DOCS;
  const status: DataStatus = resolveDataStatus(props.status, docs.length === 0);
  const labels = useMemo(() => ({ ...DEFAULT_SOURCE_MAP_LABELS, ...props.labels }), [props.labels]);

  return (
    <div
      {...nativeDivProps(props)}
      aria-busy={status === "loading" || undefined}
      data-slot="source-map"
      data-surface={props.surface ?? "clean"}
      data-status={status}
      className={cn(smRoot, props.className)}
    >
      <DataState
        status={status}
        error={props.error}
        onRetry={props.onRetry}
        loadingState={props.loadingState}
        emptyState={props.emptyState}
        errorState={props.errorState}
        labels={labels}
        skeletonRows={5}
      >
        <SourceMapGrid props={props} docs={docs} labels={labels} />
      </DataState>
    </div>
  );
}
