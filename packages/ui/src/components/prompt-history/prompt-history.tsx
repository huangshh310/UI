"use client";

import { cn } from "@matt-ui/utils";
import { useId, useState } from "react";
import { PromptDiffPanel, PromptHistoryToolbar } from "./prompt-history.extras.js";
import {
  buildPromptGraphLayout,
  filterPromptTurns,
  formatDefaultPromptCost,
  type LaidOutTurn,
} from "./prompt-history.graph.js";
import { PromptHistoryHeaderMark } from "./prompt-history.icons.js";
import { PromptHistoryList } from "./prompt-history.list.js";
import type { PromptHistoryFilter, PromptHistoryProps } from "./prompt-history.types.js";
import { promptHistoryStyles } from "./prompt-history.variants.js";

function extractRootProps(props: PromptHistoryProps) {
  const {
    turns: _t,
    head: _h,
    onEdit: _oe,
    onOpen: _oo,
    draft: _d,
    agent: _a,
    chat: _c,
    fileIcon: _fi,
    formatCost: _fc,
    title: _ti,
    surface: _s,
    searchable: _se,
    filterable: _fl,
    comparable: _co,
    pinnedIds: _pi,
    onTogglePin: _otp,
    onRetry: _or,
    className: _cn,
    ...rest
  } = props;
  return rest;
}

function sumTurnsCost(turns: PromptHistoryProps["turns"]): number | null {
  let total = 0;
  let has = false;
  for (const item of turns) {
    if (typeof item.cost === "number" && Number.isFinite(item.cost)) {
      total += item.cost;
      has = true;
    }
  }
  return has ? total : null;
}

function PromptHistoryHeader(props: {
  headingId: string;
  title: string;
  chat?: string;
  turnCount: number;
  versionCount: number;
  totalCost: number | null;
  formatCost: (amount: number) => string;
}) {
  const { headingId, title, chat, turnCount, versionCount, totalCost, formatCost } = props;
  return (
    <header data-slot="prompt-history-head">
      <PromptHistoryHeaderMark />
      <span id={headingId} data-slot="prompt-history-title" dir="auto" title={title}>
        {title}
      </span>
      {chat && (
        <span data-slot="prompt-history-chat" dir="auto" title={chat}>
          {chat}
        </span>
      )}
      <span data-slot="prompt-history-sum" aria-live="polite">
        {turnCount} 条提示
        {versionCount > 1 && (
          <span data-slot="prompt-history-versions"> · {versionCount} 个版本</span>
        )}
        {totalCost !== null && ` · ${formatCost(totalCost)}`}
      </span>
    </header>
  );
}

function usePromptHistoryView(props: PromptHistoryProps) {
  const surface = props.surface ?? "clean";
  const formatCost = props.formatCost ?? formatDefaultPromptCost;
  const [editingId, setEditingId] = useState<string | null>(null);
  const [focusId, setFocusId] = useState<string | null>(null);
  const [filter, setFilter] = useState<PromptHistoryFilter>("all");
  const [query, setQuery] = useState("");
  const [compareRow, setCompareRow] = useState<LaidOutTurn | null>(null);

  const pinnedSet = new Set(props.pinnedIds ?? []);
  const rowHeight = surface === "classic" ? 32 : 30;
  const fullLayout = buildPromptGraphLayout(props.turns, props.head, rowHeight);
  const visibleTurns = filterPromptTurns(props.turns, props.head, filter, query, pinnedSet);
  const layout = buildPromptGraphLayout(visibleTurns, props.head, rowHeight);
  const turnMap = new Map(props.turns.map((t) => [t.id, t]));
  const compareBase = compareRow?.siblingOriginId
    ? (turnMap.get(compareRow.siblingOriginId) ?? null)
    : null;

  const toggleCompare = (item: LaidOutTurn) =>
    setCompareRow((prev) => (prev?.turn.id === item.turn.id ? null : item));

  return {
    surface,
    formatCost,
    editingId,
    setEditingId,
    focusId,
    setFocusId,
    filter,
    setFilter,
    query,
    setQuery,
    compareRow,
    setCompareRow,
    toggleCompare,
    pinnedSet,
    fullLayout,
    layout,
    compareBase,
  };
}

function PromptHistoryDiffSection(props: {
  enabled: boolean;
  compareRow: LaidOutTurn | null;
  compareBase: PromptHistoryProps["turns"][number] | null;
  formatCost: (amount: number) => string;
  onClose: () => void;
  onOpen?: PromptHistoryProps["onOpen"];
}) {
  if (!props.enabled || !props.compareRow || !props.compareBase) return null;
  const { compareRow, compareBase, formatCost, onClose, onOpen } = props;
  return (
    <PromptDiffPanel
      baseTurn={compareBase}
      targetTurn={compareRow.turn}
      version={compareRow.version}
      formatCost={formatCost}
      onClose={onClose}
      onOpenTarget={onOpen ? () => onOpen(compareRow.branchLeaf) : undefined}
    />
  );
}

function PromptHistoryBody({
  headingId,
  props,
  view,
}: {
  headingId: string;
  props: PromptHistoryProps;
  view: ReturnType<typeof usePromptHistoryView>;
}) {
  const showPinned = Boolean(props.onTogglePin) || (props.pinnedIds?.length ?? 0) > 0;
  return (
    <>
      <PromptHistoryToolbar
        searchable={Boolean(props.searchable)}
        filterable={Boolean(props.filterable)}
        showPinnedFilter={showPinned}
        filter={view.filter}
        query={view.query}
        onFilterChange={view.setFilter}
        onQueryChange={view.setQuery}
      />
      <PromptHistoryList
        headingId={headingId}
        layout={view.layout}
        totalTurnCount={props.turns.length}
        rootProps={props}
        editingId={view.editingId}
        focusId={view.focusId}
        pinnedSet={view.pinnedSet}
        formatCost={view.formatCost}
        setEditingId={view.setEditingId}
        setFocusId={view.setFocusId}
        onCompare={view.toggleCompare}
      />
      <PromptHistoryDiffSection
        enabled={Boolean(props.comparable)}
        compareRow={view.compareRow}
        compareBase={view.compareBase}
        formatCost={view.formatCost}
        onClose={() => view.setCompareRow(null)}
        onOpen={props.onOpen}
      />
    </>
  );
}

export function PromptHistory(props: PromptHistoryProps) {
  const headingId = useId();
  const view = usePromptHistoryView(props);

  return (
    <div
      data-slot="prompt-history"
      data-surface={view.surface}
      className={cn("font-sans [&_*]:box-border", props.className)}
      {...extractRootProps(props)}
    >
      <style>{promptHistoryStyles}</style>
      <PromptHistoryHeader
        headingId={headingId}
        title={props.title ?? "Prompt History"}
        chat={props.chat}
        turnCount={props.turns.length}
        versionCount={view.fullLayout.versionCount}
        totalCost={sumTurnsCost(props.turns)}
        formatCost={view.formatCost}
      />
      <PromptHistoryBody headingId={headingId} props={props} view={view} />
    </div>
  );
}
