"use client";

/**
 * AskFilter：自然语言筛选输入组件，支持短语下划线与 SVG 连线挂接胶囊、歧义计数消解及多义项切换。
 */
import { cn } from "@matt-ui/utils";
import { useCallback, useMemo, useRef, useState } from "react";
import { AfDisambiguationBar } from "./ask-filter.disambiguation.js";
import { AfFooterRow, AfReadingsPopover } from "./ask-filter.footer.js";
import { AfInputPill, AfThreadsLayer } from "./ask-filter.header.js";
import { useAskFilterRuntime } from "./ask-filter.hooks.js";
import { useAskFilterThreads } from "./ask-filter.layout.js";
import { AfMetaBar } from "./ask-filter.meta.js";
import {
  DEFAULT_ASK_FILTER_LABELS,
  defaultAfReadback,
  findAfTabMatch,
  isAfClauseUnsure,
  pickAfDivProps,
} from "./ask-filter.model.js";
import { AfChipsRow } from "./ask-filter.overlays.js";
import type { AskFilterClause, AskFilterData, AskFilterProps } from "./ask-filter.types.js";
import { AF_CARD_SHELL_CLASS, AF_KEYFRAMES_CSS } from "./ask-filter.variants.js";

const resolveAfSource = (props: AskFilterProps, source?: AskFilterData) => {
  const base: Partial<AskFilterData> = source ?? {};
  return {
    read: props.read ?? base.read,
    count: props.count ?? base.count,
    readback: props.readback ?? base.readback ?? defaultAfReadback,
    suggestions: props.suggestions ?? base.suggestions ?? [],
  };
};

const resolveAfMeta = (props: AskFilterProps, source?: AskFilterData) => {
  const labels = { ...DEFAULT_ASK_FILTER_LABELS, ...props.labels };
  const base: Partial<AskFilterData> = source ?? {};
  return {
    labels,
    label: props.label ?? base.label,
    total: props.total ?? base.total ?? 0,
    unit: props.unit ?? base.unit ?? "条结果",
    placeholder: props.placeholder ?? labels.placeholder,
  };
};

const useAfDomRefs = () => {
  const rootRef = useRef<HTMLDivElement | null>(null);
  const stageRef = useRef<HTMLDivElement | null>(null);
  const inputRef = useRef<HTMLInputElement | null>(null);
  const firstOptionRef = useRef<HTMLButtonElement | null>(null);
  const phraseRefs = useRef<Map<string, HTMLSpanElement>>(new Map());
  const chipRefs = useRef<Map<string, HTMLElement>>(new Map());

  const onRootNode = useCallback((node: HTMLDivElement | null) => {
    rootRef.current = node;
  }, []);
  const onStageNode = useCallback((node: HTMLDivElement | null) => {
    stageRef.current = node;
  }, []);
  const onInputNode = useCallback((node: HTMLInputElement | null) => {
    inputRef.current = node;
  }, []);
  const onPhraseNode = useCallback((id: string, node: HTMLSpanElement | null) => {
    if (node) phraseRefs.current.set(id, node);
    else phraseRefs.current.delete(id);
  }, []);
  const onChipNode = useCallback((id: string, node: HTMLElement | null) => {
    if (node) chipRefs.current.set(id, node);
    else chipRefs.current.delete(id);
  }, []);

  return {
    rootRef,
    stageRef,
    inputRef,
    firstOptionRef,
    phraseRefs,
    chipRefs,
    onRootNode,
    onStageNode,
    onInputNode,
    onPhraseNode,
    onChipNode,
  };
};

const useAfRuntimeSetup = (
  allProps: AskFilterProps,
  meta: ReturnType<typeof resolveAfMeta>,
  source: ReturnType<typeof resolveAfSource>,
  dom: ReturnType<typeof useAfDomRefs>,
) =>
  useAskFilterRuntime({
    read: source.read,
    count: source.count,
    defaultQuery: allProps.defaultQuery ?? "",
    defaultClauses: allProps.defaultClauses ?? [],
    disabled: allProps.disabled ?? false,
    readOnly: allProps.readOnly ?? false,
    errorFallback: meta.labels.errorFallback,
    handleRef: allProps.handleRef,
    onFilters: allProps.onFilters,
    onQueryChange: allProps.onQueryChange,
    onClausesChange: allProps.onClausesChange,
    inputRef: dom.inputRef,
    rootRef: dom.rootRef,
    chipRefs: dom.chipRefs,
  });

const useAfChipClick = (
  firstOptionRef: ReturnType<typeof useAfDomRefs>["firstOptionRef"],
  setOpenMenu: ReturnType<typeof useAskFilterRuntime>["setOpenMenu"],
) =>
  useCallback(
    (clause: AskFilterClause, anchor: HTMLElement) => {
      if (isAfClauseUnsure(clause) && clause.question) {
        firstOptionRef.current?.focus();
        return;
      }
      setOpenMenu((prev) =>
        prev?.clauseId === clause.id ? null : { clauseId: clause.id, anchor },
      );
    },
    [firstOptionRef, setOpenMenu],
  );

const useAskFilterController = (allProps: AskFilterProps) => {
  const meta = resolveAfMeta(allProps, allProps.data);
  const source = resolveAfSource(allProps, allProps.data);
  const dom = useAfDomRefs();
  const [scrollLeft, setScrollLeft] = useState(0);
  const runtime = useAfRuntimeSetup(allProps, meta, source, dom);
  const openClauseId = runtime.openMenu?.clauseId ?? null;

  const threadPaths = useAskFilterThreads({
    stageRef: dom.stageRef,
    phraseRefs: dom.phraseRefs,
    chipRefs: dom.chipRefs,
    clauses: runtime.clauses,
    showThreads: runtime.showThreads,
    openClauseId,
    hoveredClauseId: runtime.hoveredClauseId,
    scrollLeft,
  });
  const openClause = useMemo(
    () => runtime.clauses.find((clause) => clause.id === openClauseId) ?? null,
    [openClauseId, runtime.clauses],
  );
  const tabMatch = findAfTabMatch(
    runtime.query,
    source.suggestions,
    !runtime.hasSubmitted && !runtime.reading,
  );
  const handleChipClick = useAfChipClick(dom.firstOptionRef, runtime.setOpenMenu);

  return {
    meta,
    source,
    dom,
    runtime,
    openClauseId,
    openClause,
    tabMatch,
    threadPaths,
    scrollLeft,
    setScrollLeft,
    handleChipClick,
  };
};

type AfController = ReturnType<typeof useAskFilterController>;

interface AfPanelProps {
  ctrl: AfController;
  disabled: boolean;
  readOnly: boolean;
}

const AfInteractiveStage = ({ ctrl, disabled, readOnly }: AfPanelProps) => {
  const { onStageNode, onInputNode, onPhraseNode, onChipNode } = ctrl.dom;
  return (
    <div ref={onStageNode} className="relative">
      <AfInputPill
        query={ctrl.runtime.query}
        placeholder={ctrl.meta.placeholder}
        clauses={ctrl.runtime.clauses}
        showThreads={ctrl.runtime.showThreads}
        openClauseId={ctrl.openClauseId}
        hoveredClauseId={ctrl.runtime.hoveredClauseId}
        scrollLeft={ctrl.scrollLeft}
        reading={ctrl.runtime.reading}
        disabled={disabled}
        readOnly={readOnly}
        tabMatch={ctrl.tabMatch}
        labels={ctrl.meta.labels}
        onInputNode={onInputNode}
        onPhraseNode={onPhraseNode}
        onQueryChange={ctrl.runtime.updateQuery}
        onSubmit={() => void ctrl.runtime.submit()}
        onStop={ctrl.runtime.stopReading}
        onScrollLeftChange={ctrl.setScrollLeft}
      />
      <AfThreadsLayer paths={ctrl.threadPaths} generation={ctrl.runtime.parseGeneration} />
      <AfChipsRow
        query={ctrl.runtime.query}
        clauses={ctrl.runtime.clauses}
        generation={ctrl.runtime.parseGeneration}
        reading={ctrl.runtime.reading}
        suggestions={ctrl.source.suggestions}
        hasSubmitted={ctrl.runtime.hasSubmitted}
        openClauseId={ctrl.openClauseId}
        disabled={disabled}
        readOnly={readOnly}
        labels={ctrl.meta.labels}
        onChipNode={onChipNode}
        onSuggestionSelect={(text) => void ctrl.runtime.submit(text)}
        onChipClick={ctrl.handleChipClick}
        onHoverChange={ctrl.runtime.setHoveredClauseId}
      />
    </div>
  );
};

interface AfCardPanelsProps extends AfPanelProps {
  error: AskFilterProps["error"];
}

const AfCardPanels = ({ ctrl, error, disabled, readOnly }: AfCardPanelsProps) => {
  const { runtime, meta, source, dom, tabMatch, openClause } = ctrl;
  const readbackText =
    runtime.resolvedFilters.length > 0
      ? source.readback(runtime.resolvedFilters)
      : meta.labels.showingEverything;
  const activeError = error ?? runtime.internalError;
  return (
    <>
      <div className="mt-3 min-h-11">
        {runtime.unsureClause && !activeError ? (
          <AfDisambiguationBar
            clause={runtime.unsureClause}
            optionCounts={runtime.optionCounts}
            disabled={disabled}
            readOnly={readOnly}
            firstOptionRef={dom.firstOptionRef}
            onSelect={runtime.answer}
          />
        ) : (
          <AfFooterRow
            error={activeError}
            reading={runtime.reading}
            isDirty={runtime.isDirty}
            hasSubmitted={runtime.hasSubmitted}
            hasTypingQuery={runtime.query.trim().length > 0}
            hasTabMatch={Boolean(tabMatch)}
            readbackText={readbackText}
            canClear={runtime.query.trim().length > 0 || runtime.hasSubmitted}
            disabled={disabled}
            readOnly={readOnly}
            labels={meta.labels}
            onClear={runtime.clear}
          />
        )}
      </div>
      <AfReadingsPopover
        clause={openClause}
        anchorEl={runtime.openMenu?.anchor ?? null}
        labels={meta.labels}
        onSelect={runtime.choose}
        onClose={runtime.closeMenu}
      />
    </>
  );
};

export const AskFilter = (allProps: AskFilterProps) => {
  const ctrl = useAskFilterController(allProps);
  const { onRootNode } = ctrl.dom;
  const disabled = Boolean(allProps.disabled);
  const readOnly = Boolean(allProps.readOnly);

  return (
    <div
      ref={onRootNode}
      data-slot="ask-filter"
      data-disabled={disabled || undefined}
      data-readonly={readOnly || undefined}
      aria-disabled={disabled || undefined}
      className={cn(AF_CARD_SHELL_CLASS, allProps.className)}
      {...pickAfDivProps(allProps)}
    >
      <style>{AF_KEYFRAMES_CSS}</style>
      <AfMetaBar
        label={ctrl.meta.label}
        total={ctrl.meta.total}
        unit={ctrl.meta.unit}
        reading={ctrl.runtime.reading}
        countRange={ctrl.runtime.countRange}
        exactCount={ctrl.runtime.exactCount}
        labels={ctrl.meta.labels}
      />
      <AfInteractiveStage ctrl={ctrl} disabled={disabled} readOnly={readOnly} />
      <AfCardPanels ctrl={ctrl} error={allProps.error} disabled={disabled} readOnly={readOnly} />
      {allProps.children && (
        <div
          data-slot="ask-filter-results"
          className="mt-4 min-w-0 border-t border-solid border-border/70 pt-4"
        >
          {allProps.children}
        </div>
      )}
    </div>
  );
};
