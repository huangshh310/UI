"use client";

import { cn } from "@matt-ui/utils";
import { ArrowLeft, Play } from "lucide-react";
import { useState } from "react";
import type {
  AccessTool,
  AccessToolCall,
  MapAgent,
  ToolAccessMapLabels,
  ToolAccessReplayPayload,
} from "./tool-access-map.types.js";

function formatJson(v: unknown): string {
  try {
    return JSON.stringify(v, null, 2);
  } catch {
    return String(v);
  }
}

function CallInputReadonly({
  call,
  canReplay,
  labels,
  onStartEdit,
}: {
  call: AccessToolCall;
  canReplay: boolean;
  labels: ToolAccessMapLabels;
  onStartEdit: () => void;
}) {
  return (
    <>
      <div className="flex items-center justify-between">
        <span className="text-[11px] font-semibold text-muted-foreground">
          {labels.inputHeading}
        </span>
        {canReplay && (
          <button
            type="button"
            onClick={onStartEdit}
            className="m-0 cursor-pointer appearance-none rounded-md border-0 bg-muted px-2 py-0.5 text-[11px] font-medium text-card-foreground hover:bg-muted/80"
          >
            {labels.editInput}
          </button>
        )}
      </div>
      <pre className="m-0 overflow-x-auto rounded-lg bg-muted/55 p-2 font-mono text-[11px] leading-5 text-card-foreground">
        {formatJson(call.input)}
      </pre>
    </>
  );
}

interface CallInputEditorProps {
  call: AccessToolCall;
  editing: boolean;
  draft: string;
  canReplay: boolean;
  labels: ToolAccessMapLabels;
  onDraftChange: (v: string) => void;
  onStartEdit: () => void;
  onCancel: () => void;
  onSubmit: () => void;
}

function CallInputEditor(props: CallInputEditorProps) {
  if (!props.editing) {
    return (
      <CallInputReadonly
        call={props.call}
        canReplay={props.canReplay}
        labels={props.labels}
        onStartEdit={props.onStartEdit}
      />
    );
  }
  return (
    <div className="flex flex-col gap-2">
      <textarea
        aria-label={props.labels.editInputAria}
        value={props.draft}
        onChange={(e) => props.onDraftChange(e.target.value)}
        rows={4}
        className="w-full rounded-lg border border-border bg-background p-2 font-mono text-xs text-foreground"
      />
      <div className="flex gap-2">
        <button
          type="button"
          onClick={props.onSubmit}
          className="m-0 inline-flex cursor-pointer appearance-none items-center gap-1 rounded-md border-0 bg-trail-strong px-2.5 py-1 text-xs font-medium text-white"
        >
          <Play size={11} aria-hidden="true" />
          <span>{props.labels.replay}</span>
        </button>
        <button
          type="button"
          onClick={props.onCancel}
          className="m-0 cursor-pointer appearance-none rounded-md border-0 bg-muted px-2.5 py-1 text-xs text-muted-foreground"
        >
          {props.labels.cancel}
        </button>
      </div>
    </div>
  );
}

function CallListSidebar({
  calls,
  currentId,
  labels,
  formatValue,
  onPick,
}: {
  calls: readonly AccessToolCall[];
  currentId: string;
  labels: ToolAccessMapLabels;
  formatValue: (ms: number) => string;
  onPick: (id: string) => void;
}) {
  return (
    <div className="flex flex-col gap-1">
      {calls.map((c, idx) => (
        <button
          key={c.id}
          type="button"
          aria-pressed={c.id === currentId}
          onClick={() => onPick(c.id)}
          className={cn(
            "m-0 flex cursor-pointer appearance-none items-center justify-between rounded-lg border-0 px-2.5 py-1.5 text-start text-xs",
            c.id === currentId
              ? "bg-muted font-semibold text-card-foreground"
              : "bg-transparent text-muted-foreground hover:bg-muted/50",
          )}
        >
          <span>{labels.callIndex(idx + 1)}</span>
          <span className="tabular-nums">{c.at ?? formatValue(c.durationMs ?? 0)}</span>
        </button>
      ))}
    </div>
  );
}

function formatCallOutput(call: AccessToolCall, labels: ToolAccessMapLabels): string {
  if (call.error) return labels.callError(call.error);
  if (call.output !== undefined) return formatJson(call.output);
  return labels.waitingOutput;
}

interface ToolCallsDrawerProps {
  tool: AccessTool;
  agent: MapAgent;
  calls: readonly AccessToolCall[];
  labels: ToolAccessMapLabels;
  formatValue: (ms: number) => string;
  onBack: () => void;
  onReplay?: (payload: ToolAccessReplayPayload) => void;
}

function DrawerTopBar({
  toolName,
  count,
  labels,
  onBack,
}: {
  toolName: string;
  count: number;
  labels: ToolAccessMapLabels;
  onBack: () => void;
}) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border/70 pb-2.5">
      <button
        type="button"
        onClick={onBack}
        className="m-0 inline-flex cursor-pointer appearance-none items-center gap-1.5 border-0 bg-transparent p-0 text-xs font-medium text-trail-strong hover:underline"
      >
        <ArrowLeft size={13} aria-hidden="true" />
        <span>{labels.backToMap}</span>
      </button>
      <span className="text-xs font-semibold text-card-foreground">
        {labels.drawerTitle(toolName, count)}
      </span>
    </div>
  );
}

function CallDetailPanel({
  current,
  tool,
  agent,
  labels,
  editing,
  draft,
  onReplay,
  onCancel,
  onDraftChange,
  onStartEdit,
  onFinishEdit,
}: {
  current: AccessToolCall;
  tool: AccessTool;
  agent: MapAgent;
  labels: ToolAccessMapLabels;
  editing: boolean;
  draft: string;
  onReplay?: (payload: ToolAccessReplayPayload) => void;
  onCancel: () => void;
  onDraftChange: (v: string) => void;
  onStartEdit: () => void;
  onFinishEdit: () => void;
}) {
  return (
    <div className="flex flex-col gap-2">
      <CallInputEditor
        call={current}
        canReplay={Boolean(onReplay)}
        draft={draft}
        editing={editing}
        labels={labels}
        onCancel={onCancel}
        onDraftChange={onDraftChange}
        onStartEdit={onStartEdit}
        onSubmit={() => {
          onReplay?.({ call: current, input: draft, tool, agent });
          onFinishEdit();
        }}
      />
      <span className="text-[11px] font-semibold text-muted-foreground">
        {labels.outputHeading}
      </span>
      <pre className="m-0 overflow-x-auto rounded-lg bg-muted/55 p-2 font-mono text-[11px] leading-5 text-card-foreground">
        {formatCallOutput(current, labels)}
      </pre>
    </div>
  );
}

function useDrawerState(calls: readonly AccessToolCall[]) {
  const [selectedId, setSelectedId] = useState(calls.at(-1)?.id ?? null);
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState("");
  const current = calls.find((c) => c.id === selectedId) ?? calls.at(-1);
  const pickCall = (id: string) => {
    setSelectedId(id);
    setEditing(false);
  };
  const startEdit = () => {
    if (!current) return;
    setDraft(formatJson(current.input));
    setEditing(true);
  };
  return { current, editing, draft, setDraft, setEditing, pickCall, startEdit };
}

export function ToolCallsDrawer(props: ToolCallsDrawerProps) {
  const s = useDrawerState(props.calls);
  return (
    <div
      data-slot="tool-access-map-drawer"
      className="flex flex-col gap-3 rounded-xl bg-card p-3.5 ring-1 ring-border"
    >
      <DrawerTopBar
        count={props.calls.length}
        labels={props.labels}
        onBack={props.onBack}
        toolName={props.tool.name}
      />
      {!s.current ? (
        <p className="m-0 py-6 text-center text-xs text-muted-foreground">{props.labels.noCalls}</p>
      ) : (
        <div className="grid grid-cols-1 gap-3 @min-[34rem]/tam:grid-cols-[11rem_minmax(0,1fr)]">
          <CallListSidebar
            calls={props.calls}
            currentId={s.current.id}
            formatValue={props.formatValue}
            labels={props.labels}
            onPick={s.pickCall}
          />
          <CallDetailPanel
            agent={props.agent}
            current={s.current}
            draft={s.draft}
            editing={s.editing}
            labels={props.labels}
            onCancel={() => s.setEditing(false)}
            onDraftChange={s.setDraft}
            onFinishEdit={() => s.setEditing(false)}
            onReplay={props.onReplay}
            onStartEdit={s.startEdit}
            tool={props.tool}
          />
        </div>
      )}
    </div>
  );
}
