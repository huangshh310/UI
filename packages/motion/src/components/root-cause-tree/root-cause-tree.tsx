"use client";

/**
 * RootCauseTree：故障树根因定位组件。数据由使用者提供（data，可经 adapter 从自有接口转换），
 * 支持 OR/AND 逻辑门自动推导、宽窄自适应布局、证据面板与加载 / 空 / 错误状态视图。
 */
import { DataState, resolveDataStatus, useAdaptedData } from "@matt-ui/ui/data-state";
import { cn } from "@matt-ui/utils";
import { useReducedMotion } from "motion/react";
import {
  useCallback,
  useEffect,
  useImperativeHandle,
  useMemo,
  useRef,
  useState,
  type KeyboardEvent,
} from "react";
import { NarrowTreeList, nextTreeFocusId, WideTreeCanvas } from "./root-cause-tree.canvas.js";
import { EvidencePanel } from "./root-cause-tree.evidence.js";
import { stripRootCauseProps, TreeHeader } from "./root-cause-tree.header.js";
import {
  buildTreeSummary,
  computeWideLayout,
  DEFAULT_ROOT_CAUSE_LABELS,
  formatDefaultTime,
  type TreeSummary,
} from "./root-cause-tree.model.js";
import type {
  CauseNode,
  FailureRoot,
  RootCauseAction,
  RootCauseTreeData,
  RootCauseTreeLabels,
  RootCauseTreeProps,
} from "./root-cause-tree.types.js";
import { rctRoot } from "./root-cause-tree.variants.js";

function useContainerWidth() {
  const ref = useRef<HTMLDivElement>(null);
  const [width, setWidth] = useState(680);

  useEffect(() => {
    const el = ref.current;
    if (!el || typeof ResizeObserver === "undefined") return;
    setWidth(el.clientWidth || 680);
    const ro = new ResizeObserver((entries) => {
      const next = entries[0]?.contentRect.width;
      if (next && next > 0) setWidth(Math.round(next));
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  return { ref, width };
}

function useTreeInteraction(
  summary: TreeSummary,
  narrow: boolean,
  containerRef: React.RefObject<HTMLDivElement | null>,
  controlledId: string | null | undefined,
  defaultSelectedId: string | null | undefined,
  onSelectedIdChange: ((id: string | null) => void) | undefined,
) {
  const [innerSelected, setInnerSelected] = useState<string | null>(defaultSelectedId ?? null);
  const [focusedId, setFocusedId] = useState<string | null>(null);
  const selectedId = controlledId !== undefined ? controlledId : innerSelected;

  const commitSelected = useCallback(
    (next: string | null) => {
      if (controlledId === undefined) setInnerSelected(next);
      onSelectedIdChange?.(next);
    },
    [controlledId, onSelectedIdChange],
  );

  const handleSelect = useCallback(
    (id: string) => {
      setFocusedId(id);
      commitSelected(selectedId === id ? null : id);
    },
    [selectedId, commitSelected],
  );

  const handleKeyDown = useCallback(
    (e: KeyboardEvent<HTMLButtonElement>, id: string) => {
      if (e.key === "Escape") return commitSelected(null);
      const current = summary.byId.get(id);
      if (!current) return;
      const targetId = nextTreeFocusId(e.key, current, summary, narrow);
      if (!targetId) return;
      e.preventDefault();
      setFocusedId(targetId);
      containerRef.current
        ?.querySelector<HTMLButtonElement>(`[data-cause-id="${targetId}"]`)
        ?.focus();
    },
    [summary, narrow, containerRef, commitSelected],
  );

  const activeFocusId =
    focusedId && summary.byId.has(focusedId) ? focusedId : summary.defaultSelectedId;
  const activeItem =
    (selectedId ? summary.byId.get(selectedId) : undefined) ??
    summary.byId.get(summary.defaultSelectedId) ??
    summary.root;
  return { selectedId, activeFocusId, activeItem, handleSelect, handleKeyDown };
}

interface TreeBodyProps {
  failure: FailureRoot;
  summary: TreeSummary;
  width: number;
  narrow: boolean;
  reduced: boolean;
  formatTime: (ms: number) => string;
  labels: RootCauseTreeLabels;
  containerRef: React.RefObject<HTMLDivElement | null>;
  selectedId?: string | null;
  defaultSelectedId?: string | null;
  onSelectedIdChange?: (id: string | null) => void;
  onAction?: (cause: CauseNode, action: RootCauseAction) => void;
}

function TreeBody(props: TreeBodyProps) {
  const layout = useMemo(
    () => computeWideLayout(props.summary.root, props.width),
    [props.summary.root, props.width],
  );
  const ui = useTreeInteraction(
    props.summary,
    props.narrow,
    props.containerRef,
    props.selectedId,
    props.defaultSelectedId,
    props.onSelectedIdChange,
  );
  const shared = {
    failure: props.failure,
    summary: props.summary,
    selectedId: ui.selectedId,
    focusedId: ui.activeFocusId,
    formatTime: props.formatTime,
    labels: props.labels,
    onSelect: ui.handleSelect,
    onKeyDown: ui.handleKeyDown,
  };

  return (
    <>
      <div
        data-slot="root-cause-tree-viewport"
        role="tree"
        aria-label={props.labels.treeAriaLabel(props.failure.title)}
        className="min-w-0"
      >
        {props.narrow ? (
          <NarrowTreeList {...shared} />
        ) : (
          <WideTreeCanvas {...shared} layout={layout} reduced={props.reduced} />
        )}
      </div>
      <EvidencePanel
        item={ui.activeItem}
        summary={props.summary}
        formatTime={props.formatTime}
        labels={props.labels}
        reduced={props.reduced}
        onAction={props.onAction}
      />
    </>
  );
}

function TreeDataRegion<TSource>({
  raw,
  status,
  settled,
  summary,
  width,
  reduced,
  labels,
  containerRef,
}: {
  raw: Omit<RootCauseTreeProps<TSource>, "ref">;
  status: ReturnType<typeof resolveDataStatus>;
  settled?: FailureRoot;
  summary: TreeSummary | null;
  width: number;
  reduced: boolean;
  labels: RootCauseTreeLabels;
  containerRef: React.RefObject<HTMLDivElement | null>;
}) {
  return (
    <DataState
      status={status}
      error={raw.error}
      onRetry={raw.onRetry}
      loadingState={raw.loadingState}
      emptyState={raw.emptyState}
      errorState={raw.errorState}
      labels={labels}
      skeletonRows={4}
    >
      {settled && summary && (
        <TreeBody
          failure={settled}
          summary={summary}
          width={width}
          narrow={width < 520}
          reduced={reduced}
          formatTime={raw.formatTime ?? formatDefaultTime}
          labels={labels}
          containerRef={containerRef}
          selectedId={raw.selectedId}
          defaultSelectedId={raw.defaultSelectedId}
          onSelectedIdChange={raw.onSelectedIdChange}
          onAction={raw.onAction}
        />
      )}
    </DataState>
  );
}

function useHideRuledOut(
  controlled?: boolean,
  defaultVal = false,
  onChange?: (hide: boolean) => void,
) {
  const [inner, setInner] = useState(defaultVal);
  const value = controlled ?? inner;
  const toggle = () => {
    if (controlled === undefined) setInner(!value);
    onChange?.(!value);
  };
  return { hideRuledOut: value, toggleHide: toggle };
}

export function RootCauseTree<TSource = RootCauseTreeData>({
  ref: externalRef,
  ...raw
}: RootCauseTreeProps<TSource>) {
  const data = useAdaptedData(raw);
  const status = resolveDataStatus(raw.status, data === undefined);
  const reduced = Boolean(useReducedMotion());
  const { ref, width } = useContainerWidth();
  useImperativeHandle(externalRef, () => ref.current as HTMLDivElement);
  const { hideRuledOut, toggleHide } = useHideRuledOut(
    raw.hideRuledOut,
    raw.defaultHideRuledOut,
    raw.onHideRuledOutChange,
  );
  const labels = useMemo(() => ({ ...DEFAULT_ROOT_CAUSE_LABELS, ...raw.labels }), [raw.labels]);
  const settled = status === "success" ? data : undefined;
  const summary = useMemo(
    () => (settled ? buildTreeSummary(settled, hideRuledOut) : null),
    [settled, hideRuledOut],
  );

  return (
    <div
      {...stripRootCauseProps(raw)}
      ref={ref}
      aria-busy={status === "loading" || undefined}
      data-slot="root-cause-tree"
      data-surface={raw.surface ?? "clean"}
      data-status={status}
      className={cn(rctRoot, raw.className)}
    >
      <TreeHeader
        title={raw.title ?? labels.title}
        summary={summary}
        hideRuledOut={hideRuledOut}
        labels={labels}
        onToggleHide={toggleHide}
      />
      <TreeDataRegion
        raw={raw}
        status={status}
        settled={settled}
        summary={summary}
        width={width}
        reduced={reduced}
        labels={labels}
        containerRef={ref}
      />
    </div>
  );
}
