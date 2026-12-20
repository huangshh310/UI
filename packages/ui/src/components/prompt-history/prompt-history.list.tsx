"use client";

import { type CSSProperties, type KeyboardEvent, useRef } from "react";
import type { LaidOutTurn, PromptGraphLayout } from "./prompt-history.graph.js";
import { PromptHistoryRow } from "./prompt-history.row.js";
import type { PromptHistoryBaseProps, PromptHistoryLabels } from "./prompt-history.types.js";

function PromptRailSvg({ layout }: { layout: PromptGraphLayout }) {
  return (
    <svg
      data-slot="prompt-history-rail"
      width={layout.railWidth}
      height={layout.totalHeight}
      aria-hidden="true"
    >
      {layout.edges.map((edge) => (
        <path
          key={edge.key}
          data-slot="prompt-history-line"
          data-live={edge.isLive ? "true" : undefined}
          data-fork={edge.isFork ? "true" : undefined}
          d={edge.d}
          pathLength={1}
        />
      ))}
      {layout.dots.map((dot) => (
        <circle
          key={dot.id}
          data-slot="prompt-history-dot"
          data-live={dot.isLive ? "true" : undefined}
          data-head={dot.isHead ? "true" : undefined}
          cx={dot.cx}
          cy={dot.cy}
          r={dot.isHead ? 4.5 : 3.5}
        />
      ))}
    </svg>
  );
}

function resolveKeyTarget(key: string, rowIndex: number, count: number): number {
  if (key === "ArrowDown") return Math.min(count - 1, rowIndex + 1);
  if (key === "ArrowUp") return Math.max(0, rowIndex - 1);
  if (key === "Home") return 0;
  if (key === "End") return count - 1;
  return -1;
}

function BoundPromptRow(props: {
  row: LaidOutTurn;
  rootProps: PromptHistoryBaseProps;
  labels: PromptHistoryLabels;
  activeTabId: string | null;
  editingId: string | null;
  pinnedSet: ReadonlySet<string>;
  formatCost: (amount: number) => string;
  onStartEdit: () => void;
  onSubmitEdit: (text: string) => void;
  onCancelEdit: () => void;
  onStepKey: (event: KeyboardEvent<HTMLButtonElement>) => void;
  bindNode: (node: HTMLButtonElement | null) => void;
  onCompare: (row: LaidOutTurn) => void;
}) {
  const { row, rootProps, labels, activeTabId, editingId, pinnedSet, formatCost } = props;
  const agent = rootProps.agent ?? { id: "assistant", name: labels.agentName };
  const draft = rootProps.draft;

  return (
    <PromptHistoryRow
      row={row}
      agentId={agent.id}
      agentName={agent.name}
      tabStop={activeTabId === row.turn.id}
      isEditing={editingId === row.turn.id || draft?.id === row.turn.id}
      draftText={draft?.id === row.turn.id ? draft.text : undefined}
      canEdit={Boolean(rootProps.onEdit)}
      canOpen={Boolean(rootProps.onOpen)}
      isPinned={pinnedSet.has(row.turn.id)}
      comparable={Boolean(rootProps.comparable)}
      formatCost={formatCost}
      fileIcon={rootProps.fileIcon}
      onStartEdit={props.onStartEdit}
      onSubmitEdit={props.onSubmitEdit}
      onCancelEdit={props.onCancelEdit}
      onOpenBranch={() => rootProps.onOpen?.(row.branchLeaf)}
      onKeyDown={props.onStepKey}
      bindNode={props.bindNode}
      onTogglePin={rootProps.onTogglePin}
      onCompare={props.onCompare}
      onRetryPrompt={rootProps.onRetryPrompt}
      labels={labels}
    />
  );
}

export interface PromptHistoryListProps {
  headingId: string;
  layout: PromptGraphLayout;
  rootProps: PromptHistoryBaseProps;
  labels: PromptHistoryLabels;
  editingId: string | null;
  focusId: string | null;
  pinnedSet: ReadonlySet<string>;
  formatCost: (amount: number) => string;
  setEditingId: (id: string | null) => void;
  setFocusId: (id: string) => void;
  onCompare: (row: LaidOutTurn) => void;
}

function computeActiveTabId(layout: PromptGraphLayout, focusId: string | null): string | null {
  const hasFocus = focusId !== null && layout.rows.some((r) => r.turn.id === focusId);
  return hasFocus ? focusId : (layout.headId ?? layout.rows[0]?.turn.id ?? null);
}

function stepPromptRowFocus(
  event: KeyboardEvent<HTMLButtonElement>,
  idx: number,
  rows: readonly LaidOutTurn[],
  pillMap: Record<string, HTMLButtonElement | null>,
  setFocusId: (id: string) => void,
) {
  const nextIdx = resolveKeyTarget(event.key, idx, rows.length);
  const target = nextIdx >= 0 && nextIdx !== idx ? rows[nextIdx] : undefined;
  if (!target) return;
  event.preventDefault();
  setFocusId(target.turn.id);
  pillMap[target.turn.id]?.focus();
}

function PromptHistoryFilledList(props: PromptHistoryListProps) {
  const { headingId, layout, rootProps, editingId, focusId, pinnedSet, formatCost } = props;
  const pillRefs = useRef<Record<string, HTMLButtonElement | null>>({});
  const activeTabId = computeActiveTabId(layout, focusId);
  const listStyle = {
    "--ph-rows": layout.rows.length,
    "--ph-gutter": `${layout.gutter}px`,
  } as CSSProperties;

  return (
    <ol
      data-slot="prompt-history-list"
      data-scrolls={layout.rows.length > 14 ? "true" : undefined}
      aria-labelledby={headingId}
      style={listStyle}
    >
      <PromptRailSvg layout={layout} />
      {layout.rows.map((row) => (
        <BoundPromptRow
          key={row.turn.id}
          row={row}
          rootProps={rootProps}
          labels={props.labels}
          activeTabId={activeTabId}
          editingId={editingId}
          pinnedSet={pinnedSet}
          formatCost={formatCost}
          onStartEdit={() => props.setEditingId(row.turn.id)}
          onSubmitEdit={(text) => {
            props.setEditingId(null);
            rootProps.onEdit?.(row.turn, text);
          }}
          onCancelEdit={() => {
            props.setEditingId(null);
            window.requestAnimationFrame(() => pillRefs.current[row.turn.id]?.focus());
          }}
          onStepKey={(e) =>
            stepPromptRowFocus(e, row.rowIndex, layout.rows, pillRefs.current, props.setFocusId)
          }
          bindNode={(node) => {
            pillRefs.current[row.turn.id] = node;
          }}
          onCompare={props.onCompare}
        />
      ))}
    </ol>
  );
}

export function PromptHistoryList(props: PromptHistoryListProps) {
  if (props.layout.rows.length === 0) {
    return (
      <p
        data-slot="prompt-history-no-matches"
        className="m-0 px-4 py-7 text-center text-[13px]"
        style={{ color: "var(--ph-muted)" }}
      >
        {props.labels.noMatches}
      </p>
    );
  }
  return <PromptHistoryFilledList {...props} />;
}
