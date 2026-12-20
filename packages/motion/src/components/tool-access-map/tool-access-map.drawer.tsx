"use client";

import { cn } from "@matt-ui/utils";
import { ArrowLeft, Play } from "lucide-react";
import { useState } from "react";
import type { AccessTool, AccessToolCall, MapAgent } from "./tool-access-map.types.js";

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
  onStartEdit,
}: {
  call: AccessToolCall;
  canReplay: boolean;
  onStartEdit: () => void;
}) {
  return (
    <>
      <div className="flex items-center justify-between">
        <span className="text-[11px] font-semibold text-muted-foreground">输入参数</span>
        {canReplay && (
          <button
            type="button"
            onClick={onStartEdit}
            className="m-0 cursor-pointer appearance-none rounded-md border-0 bg-muted px-2 py-0.5 text-[11px] font-medium text-card-foreground hover:bg-muted/80"
          >
            编辑输入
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
        onStartEdit={props.onStartEdit}
      />
    );
  }
  return (
    <div className="flex flex-col gap-2">
      <textarea
        aria-label="编辑重放参数"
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
          <span>重放调用</span>
        </button>
        <button
          type="button"
          onClick={props.onCancel}
          className="m-0 cursor-pointer appearance-none rounded-md border-0 bg-muted px-2.5 py-1 text-xs text-muted-foreground"
        >
          取消
        </button>
      </div>
    </div>
  );
}

function CallListSidebar({
  calls,
  currentId,
  onPick,
}: {
  calls: readonly AccessToolCall[];
  currentId: string;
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
          <span>调用 #{idx + 1}</span>
          <span className="tabular-nums">{c.at ?? `${c.durationMs ?? 0}ms`}</span>
        </button>
      ))}
    </div>
  );
}

function formatCallOutput(call: AccessToolCall): string {
  if (call.error) return `错误：${call.error}`;
  if (call.output !== undefined) return formatJson(call.output);
  return "等待返回结果…";
}

interface ToolCallsDrawerProps {
  tool: AccessTool;
  agent: MapAgent;
  calls: readonly AccessToolCall[];
  onBack: () => void;
  onReplay?: (call: AccessToolCall, input: string, tool: AccessTool, agent: MapAgent) => void;
}

function DrawerTopBar({
  toolName,
  count,
  onBack,
}: {
  toolName: string;
  count: number;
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
        <span>返回权限地图</span>
      </button>
      <span className="text-xs font-semibold text-card-foreground">
        {toolName} · {count} 次调用
      </span>
    </div>
  );
}

export function ToolCallsDrawer(props: ToolCallsDrawerProps) {
  const [selectedId, setSelectedId] = useState(props.calls.at(-1)?.id ?? null);
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState("");
  const current = props.calls.find((c) => c.id === selectedId) ?? props.calls.at(-1);

  return (
    <div className="flex flex-col gap-3 rounded-xl bg-card p-3.5 ring-1 ring-border">
      <DrawerTopBar count={props.calls.length} onBack={props.onBack} toolName={props.tool.name} />
      {!current ? (
        <p className="m-0 py-6 text-center text-xs text-muted-foreground">该代理尚未调用此工具</p>
      ) : (
        <div className="grid grid-cols-1 gap-3 @min-[34rem]/tam:grid-cols-[11rem_minmax(0,1fr)]">
          <CallListSidebar
            calls={props.calls}
            currentId={current.id}
            onPick={(id) => {
              setSelectedId(id);
              setEditing(false);
            }}
          />
          <div className="flex flex-col gap-2">
            <CallInputEditor
              call={current}
              canReplay={Boolean(props.onReplay)}
              draft={draft}
              editing={editing}
              onCancel={() => setEditing(false)}
              onDraftChange={setDraft}
              onStartEdit={() => {
                setDraft(formatJson(current.input));
                setEditing(true);
              }}
              onSubmit={() => {
                props.onReplay?.(current, draft, props.tool, props.agent);
                setEditing(false);
              }}
            />
            <span className="text-[11px] font-semibold text-muted-foreground">返回结果</span>
            <pre className="m-0 overflow-x-auto rounded-lg bg-muted/55 p-2 font-mono text-[11px] leading-5 text-card-foreground">
              {formatCallOutput(current)}
            </pre>
          </div>
        </div>
      )}
    </div>
  );
}
