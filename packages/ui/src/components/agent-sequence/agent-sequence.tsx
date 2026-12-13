"use client";

import { cn } from "@matt-ui/utils";
import { useId, useMemo, type CSSProperties } from "react";
import { SequenceDetail } from "./agent-sequence.detail.js";
import { SequenceBackdrop, SequenceLine, SequenceMark } from "./agent-sequence.diagram.js";
import { sequenceClock, sequenceModel, type SeqModel } from "./agent-sequence.model.js";
import {
  useSequenceEdges,
  useSequenceFocus,
  useSequenceSelection,
} from "./agent-sequence.state.js";
import type { AgentSequenceProps } from "./agent-sequence.types.js";
import { agentSequenceVariants, seqChip, seqMotion, seqRow } from "./agent-sequence.variants.js";

type SequenceView = {
  model: SeqModel;
  nav: ReturnType<typeof useSequenceSelection>;
  cardId: string;
  running: boolean;
  times: boolean;
};
function SequenceHeader({
  title,
  model,
  running,
  format,
}: {
  title: string;
  model: SeqModel;
  running: boolean;
  format: (ms: number) => string;
}) {
  const { working, failures, elapsed, rows } = model;
  return (
    <div className="mb-4 flex min-h-5 flex-wrap items-center gap-x-2 gap-y-1 text-muted-foreground tabular-nums">
      <h2 className="m-0 mr-auto max-w-full truncate text-[13px] leading-5 font-medium text-foreground">
        {title}
      </h2>
      {running && working > 0 ? (
        <span className="inline-flex items-center gap-1 text-info">
          <span className="size-1.5 rounded-full bg-current" />
          {working} 项进行中
        </span>
      ) : (
        failures > 0 && <span className="text-destructive">{failures} 项失败</span>
      )}
      <span>{rows.length} 条消息</span>
      {elapsed !== undefined && <span>{format(elapsed)}</span>}
    </div>
  );
}

function SequenceHeads({ model, nav, cardId, running }: SequenceView) {
  return (
    <div className="absolute inset-x-0 top-0 grid h-7 auto-cols-fr grid-flow-col">
      {model.columns.map((column) => {
        const { person } = column;
        const open = nav.item === column;
        return (
          <button
            key={person.id}
            type="button"
            className={seqChip}
            aria-haspopup="dialog"
            aria-expanded={open}
            aria-controls={open ? cardId : undefined}
            onClick={(e) => nav.toggle(e.currentTarget, person.id)}
          >
            <SequenceMark column={column} working={running && column.active} />
            <bdi className="truncate">{person.name}</bdi>
          </button>
        );
      })}
    </div>
  );
}

function SequenceMessages({ model, nav, cardId, times }: SequenceView) {
  const { rows, columns } = model;
  const focus = useSequenceFocus(rows);
  const selected = nav.item && "message" in nav.item ? nav.item : undefined;
  return (
    <ol aria-label="消息顺序" className="m-0 list-none p-0">
      {rows.map((row, index) => {
        const { message, from, to, name, top } = row;
        const open = selected === row;
        const dim = !!selected && !open && selected.pair !== row;
        return (
          <li
            key={message.id}
            className="absolute inset-x-0"
            style={{ top, height: from === to ? 44 : 36 }}
          >
            <button
              type="button"
              data-slot="sequence-row"
              aria-label={name}
              tabIndex={row === focus.active ? 0 : -1}
              aria-haspopup="dialog"
              aria-expanded={open}
              aria-controls={open ? cardId : undefined}
              title={message.label}
              className={cn(seqRow, dim && "opacity-35 hover:opacity-90 focus-visible:opacity-100")}
              onFocus={(e) => focus.focus(e.currentTarget, row)}
              onKeyDown={(e) => focus.keyDown(e, index)}
              onClick={(e) => nav.toggle(e.currentTarget, message.id, row)}
            >
              <SequenceLine row={row} last={from.index === columns.length - 1} times={times} />
            </button>
          </li>
        );
      })}
    </ol>
  );
}

function SequenceCanvas(view: SequenceView) {
  const { model, running, times } = view;
  const { columns, rows, height, longest } = model;
  const viewport = useSequenceEdges();
  const gutter = times ? `calc(var(--seq-gutter) + ${(longest - 4) * 7}px)` : "0px";
  return (
    <div
      data-slot="sequence-scroll"
      ref={viewport}
      className="overflow-x-auto overscroll-x-contain [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
    >
      <div
        className="relative"
        style={
          {
            marginLeft: gutter,
            minWidth: `calc(var(--seq-column) * ${columns.length})`,
            height: rows.length ? height : 88,
          } as CSSProperties
        }
      >
        <SequenceBackdrop model={model} running={running} />
        <SequenceHeads {...view} />
        <SequenceMessages {...view} />
        {!rows.length && (
          <span className="absolute inset-x-0 top-12 text-center text-muted-foreground">
            {running ? "等待消息" : "暂无消息"}
          </span>
        )}
      </div>
    </div>
  );
}

function SequenceDiagram(view: SequenceView) {
  const { nav, cardId, running } = view;
  return (
    <fieldset className="group/sequence relative m-0 min-w-0 border-0 p-0" dir="ltr">
      <legend className="sr-only">消息时序图</legend>
      <SequenceCanvas {...view} />
      <span
        aria-hidden
        className="pointer-events-none absolute inset-y-0 left-0 hidden w-6 bg-linear-to-r from-background to-transparent group-data-left/sequence:block"
      />
      <span
        aria-hidden
        className="pointer-events-none absolute inset-y-0 right-0 hidden w-6 bg-linear-to-l from-background to-transparent group-data-right/sequence:block"
      />
      {nav.item && nav.selection && (
        <SequenceDetail
          id={cardId}
          selection={nav.selection}
          item={nav.item}
          close={nav.close}
          running={running}
        />
      )}
    </fieldset>
  );
}

export function AgentSequence({
  participants,
  messages,
  title,
  running = true,
  times,
  onSelect,
  formatTime = sequenceClock,
  className,
  ...props
}: AgentSequenceProps) {
  const cardId = useId();
  const model = useMemo(
    () => sequenceModel(participants, messages, formatTime),
    [participants, messages, formatTime],
  );
  const nav = useSequenceSelection(model, onSelect);
  const showTimes = times ?? (!model.rows.length || model.elapsed !== undefined);
  const latest = model.rows.at(-1);
  return (
    <div data-slot="agent-sequence" className={cn(agentSequenceVariants, className)} {...props}>
      <style>{seqMotion}</style>
      {title && (
        <SequenceHeader title={title} model={model} running={running} format={formatTime} />
      )}
      <SequenceDiagram
        model={model}
        nav={nav}
        cardId={cardId}
        running={running}
        times={showTimes}
      />
      <output aria-live="polite" className="sr-only">
        {latest && <span key={latest.message.id}>{latest.name}</span>}
      </output>
    </div>
  );
}
