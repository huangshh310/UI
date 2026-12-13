"use client";

import { cn } from "@matt-ui/utils";
import { useId, useMemo, useRef, useState, type RefObject } from "react";
import { OverlapPixelMark } from "./agent-overlap-map.art.js";
import { OverlapCurves } from "./agent-overlap-map.curves.js";
import { OverlapDetail } from "./agent-overlap-map.detail.js";
import {
  buildOverlapModel,
  type OverlapAgentNode,
  type OverlapModel,
} from "./agent-overlap-map.model.js";
import {
  AgentChip,
  ConflictBadge,
  OverlapFooter,
  OverlapHeader,
} from "./agent-overlap-map.nodes.js";
import { computeFocus, useNarrowContainer, useOverlapState } from "./agent-overlap-map.state.js";
import type { AgentOverlapMapProps, OverlapHarness } from "./agent-overlap-map.types.js";
import { overlapStyles } from "./agent-overlap-map.variants.js";

interface BoardProps {
  model: OverlapModel;
  harnesses?: Readonly<Record<string, OverlapHarness>>;
  narrow: boolean;
  height?: number;
  state: ReturnType<typeof useOverlapState>;
  rootRef: RefObject<HTMLElement | null>;
}

function AgentColumn({
  list,
  narrow,
  activeAgents,
  board,
}: {
  list: readonly OverlapAgentNode[];
  narrow: boolean;
  activeAgents: Set<string> | null;
  board: BoardProps;
}) {
  return (
    <div className="flex min-w-0 flex-col justify-center gap-2.5">
      {list.map((agent) => (
        <AgentChip
          key={agent.key}
          agent={agent}
          harnesses={board.harnesses}
          narrow={narrow}
          selected={board.state.selectedAgentKey === agent.key}
          dimmed={activeAgents !== null && !activeAgents.has(agent.key)}
          onClick={(el) => board.state.toggleAgent(agent, el, board.rootRef.current)}
          onHover={board.state.setHoverAgent}
        />
      ))}
    </div>
  );
}

function ConflictColumn({
  activeConflicts,
  board,
}: {
  activeConflicts: Set<string> | null;
  board: BoardProps;
}) {
  const { model, narrow, state, rootRef } = board;
  return (
    <div
      className={cn("flex flex-col justify-center gap-2.5", narrow ? "items-end" : "items-center")}
    >
      {model.conflicts.map((conflict) => (
        <ConflictBadge
          key={conflict.id}
          conflict={conflict}
          selected={state.selectedConflictId === conflict.id}
          highlighted={state.highlightedConflictId === conflict.id}
          dimmed={activeConflicts !== null && !activeConflicts.has(conflict.id)}
          onClick={(el) => state.toggleConflict(conflict.id, el, rootRef.current)}
          onHighlight={state.setHighlight}
        />
      ))}
    </div>
  );
}

function OverlapBoard(board: BoardProps) {
  const { model, narrow, height, state } = board;
  const [stageEl, setStageEl] = useState<HTMLDivElement | null>(null);
  const focusConflict = state.selectedConflictId ?? state.highlightedConflictId;
  const focusAgent = focusConflict ? null : (state.selectedAgentKey ?? state.hoverAgent);
  const { activeConflicts, activeAgents } = computeFocus(model, focusConflict, focusAgent);
  return (
    <div
      ref={setStageEl}
      style={height ? { minHeight: height } : undefined}
      className={cn(
        "relative grid items-center py-2",
        narrow
          ? "grid-cols-[minmax(0,1fr)_auto] gap-x-8"
          : "grid-cols-[minmax(0,180px)_1fr_minmax(0,180px)] gap-x-6",
      )}
    >
      <OverlapCurves
        stageEl={stageEl}
        model={model}
        narrow={narrow}
        activeConflictIds={activeConflicts}
      />
      <AgentColumn
        list={narrow ? model.allAgents : model.left}
        narrow={narrow}
        activeAgents={activeAgents}
        board={board}
      />
      <ConflictColumn activeConflicts={activeConflicts} board={board} />
      {!narrow ? (
        <AgentColumn list={model.right} narrow={false} activeAgents={activeAgents} board={board} />
      ) : null}
    </div>
  );
}

function OverlapBody(board: BoardProps) {
  if (board.model.conflicts.length === 0) {
    return (
      <div className="flex items-center gap-2 py-8 text-xs text-muted-foreground">
        <OverlapPixelMark seed="sync" muted />
        <span>当前无重叠冲突 — 所有智能体均保持同步</span>
      </div>
    );
  }
  return (
    <>
      <OverlapBoard {...board} />
      <OverlapFooter model={board.model} />
    </>
  );
}

export function AgentOverlapMap(props: AgentOverlapMapProps) {
  const {
    people,
    conflicts,
    harnesses,
    height,
    title = "智能体冲突图谱",
    className,
    selectedConflictId: _sc,
    selectedPersonId: _sp,
    highlightedConflictId: _hc,
    onSelectConflict: _osc,
    onSelectPerson: _osp,
    onHighlightConflict: _ohc,
    ...rest
  } = props;
  const rootRef = useRef<HTMLElement>(null);
  const instanceId = useId();
  const narrow = useNarrowContainer(rootRef);
  const model = useMemo(() => buildOverlapModel(people, conflicts), [people, conflicts]);
  const state = useOverlapState(props, model, narrow);
  const board = { model, harnesses, narrow, height, state, rootRef };
  const openConflict = model.conflicts.find((c) => c.id === state.selectedConflictId) ?? null;
  const openAgent = state.selectedAgentKey
    ? (model.agents.get(state.selectedAgentKey) ?? null)
    : null;

  return (
    <section
      ref={rootRef}
      data-slot="agent-overlap-map"
      aria-label={`${title} ${instanceId}`}
      className={cn(overlapStyles.shell, className)}
      {...rest}
    >
      <OverlapHeader title={title} count={model.conflicts.length} />
      <OverlapBody {...board} />
      <OverlapDetail
        conflict={openConflict}
        agent={openAgent}
        model={model}
        harnesses={harnesses}
        anchor={state.anchor}
        triggerRef={state.triggerRef}
        onClose={state.closeAll}
      />
    </section>
  );
}
