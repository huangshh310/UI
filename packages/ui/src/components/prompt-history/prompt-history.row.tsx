"use client";

import { GitCompare, RotateCcw, Star } from "lucide-react";
import type { KeyboardEvent, ReactNode } from "react";
import { PromptInlineEditor } from "./prompt-history.editor.js";
import type { LaidOutTurn } from "./prompt-history.graph.js";
import {
  BranchOpenGlyph,
  EditPencilGlyph,
  PromptAgentPixelMark,
  renderBuiltInFileIcon,
  splitFileName,
} from "./prompt-history.icons.js";
import type { PromptTurn } from "./prompt-history.types.js";

function PromptFilesBadge({
  files,
  writing,
  fileIcon,
}: {
  files: readonly string[];
  writing: boolean;
  fileIcon?: (name: string) => ReactNode;
}) {
  if (files.length === 0) return null;
  const { base, ext } = splitFileName(files[0]!);
  const more = files.length - 1;

  return (
    <span
      data-slot="prompt-history-files"
      data-writing={writing ? "true" : undefined}
      title={files.join("\n")}
    >
      <span className="flex shrink-0 items-center gap-0.5">
        {files.slice(0, 2).map((file) => (
          <span key={file} className="grid size-3.5 place-items-center">
            {fileIcon?.(file) ?? renderBuiltInFileIcon(file)}
          </span>
        ))}
      </span>
      <span data-slot="prompt-history-file" dir="auto">
        <span className="min-w-0 truncate">{base}</span>
        {ext && <span className="shrink-0">{ext}</span>}
      </span>
      {more > 0 && <span style={{ color: "var(--ph-faint)" }}>+{more}</span>}
    </span>
  );
}

function PromptRowActionButtons(props: {
  canCompare: boolean;
  canRetry: boolean;
  canPin: boolean;
  isPinned: boolean;
  onCompare?: () => void;
  onRetry?: () => void;
  onTogglePin?: () => void;
}) {
  return (
    <>
      {props.canCompare && props.onCompare && (
        <button
          type="button"
          aria-label="对比版本"
          title="与同父上一版本对比"
          onClick={props.onCompare}
          className="inline-flex h-[18px] cursor-pointer items-center gap-0.5 rounded px-1 text-[11px] font-medium transition-colors hover:bg-[var(--ph-fill)]"
          style={{ color: "var(--ph-muted)" }}
        >
          <GitCompare className="size-3" />
        </button>
      )}
      {props.canRetry && props.onRetry && (
        <button
          type="button"
          aria-label="重试该提示词"
          title="重试"
          onClick={props.onRetry}
          className="inline-flex size-5 cursor-pointer items-center justify-center rounded transition-colors hover:bg-[var(--ph-fill)]"
          style={{ color: "var(--ph-muted)" }}
        >
          <RotateCcw className="size-3" />
        </button>
      )}
      {props.canPin && props.onTogglePin && (
        <button
          type="button"
          aria-label={props.isPinned ? "取消收藏" : "收藏此提示词"}
          aria-pressed={props.isPinned}
          onClick={props.onTogglePin}
          className="inline-flex size-5 cursor-pointer items-center justify-center rounded transition-colors hover:bg-[var(--ph-fill)]"
          style={{ color: props.isPinned ? "#e8b000" : "var(--ph-faint)" }}
        >
          <Star className="size-3" fill={props.isPinned ? "currentColor" : "none"} />
        </button>
      )}
    </>
  );
}

function PromptRowMeta(props: {
  row: LaidOutTurn;
  formatCost: (amount: number) => string;
  fileIcon?: (name: string) => ReactNode;
  isPinned: boolean;
  canPin: boolean;
  canCompare: boolean;
  canRetry: boolean;
  onTogglePin?: () => void;
  onCompare?: () => void;
  onRetry?: () => void;
}) {
  const { row, formatCost, fileIcon } = props;
  const status = row.turn.status ?? "done";

  return (
    <span data-slot="prompt-history-meta">
      {row.version !== null && (
        <span data-slot="prompt-history-version" title={`版本 ${row.version}`}>
          v{row.version}
        </span>
      )}
      {status === "failed" && <span data-slot="prompt-history-badge">失败</span>}
      {status === "stopped" && <span style={{ color: "var(--ph-faint)" }}>已中止</span>}
      <PromptFilesBadge
        files={row.turn.files ?? []}
        writing={status === "writing"}
        fileIcon={fileIcon}
      />
      <PromptRowActionButtons
        canCompare={props.canCompare}
        canRetry={props.canRetry}
        canPin={props.canPin}
        isPinned={props.isPinned}
        onCompare={props.onCompare}
        onRetry={props.onRetry}
        onTogglePin={props.onTogglePin}
      />
      {typeof row.turn.cost === "number" && (
        <span data-slot="prompt-history-cost">{formatCost(row.turn.cost)}</span>
      )}
    </span>
  );
}

function buildPillAriaLabel(
  row: LaidOutTurn,
  agentName: string,
  canEdit: boolean,
  canOpen: boolean,
): string {
  const parts = [row.turn.prompt || "空提示词"];
  if (row.version !== null) parts.push(`版本 ${row.version}`);
  if (row.turn.status === "writing") parts.push(`${agentName} 正在回复`);
  if (row.turn.files && row.turn.files.length > 0) parts.push(`${row.turn.files.length} 个文件`);
  if (!row.isLive && canOpen) parts.push("已切离的分支，点击打开");
  else if (row.isLive && canEdit) parts.push("点击编辑分支");
  return parts.join("，");
}

function PromptPillButton(props: {
  row: LaidOutTurn;
  agentName: string;
  tabStop: boolean;
  canEdit: boolean;
  canOpen: boolean;
  onClick?: () => void;
  onKeyDown: (event: KeyboardEvent<HTMLButtonElement>) => void;
  bindNode: (node: HTMLButtonElement | null) => void;
}) {
  const { row, agentName, tabStop, canEdit, canOpen, onClick, onKeyDown, bindNode } = props;
  const interactive = row.isLive ? canEdit : canOpen;
  const isWriting = row.turn.status === "writing";
  const tooltip = row.turn.model ? `${row.turn.prompt} · ${row.turn.model}` : row.turn.prompt;

  return (
    <button
      ref={bindNode}
      type="button"
      data-slot="prompt-history-pill"
      tabIndex={tabStop ? 0 : -1}
      aria-disabled={interactive ? undefined : "true"}
      aria-label={buildPillAriaLabel(row, agentName, canEdit, canOpen)}
      title={tooltip}
      onClick={interactive ? onClick : undefined}
      onKeyDown={onKeyDown}
    >
      <span
        data-slot="prompt-history-prompt"
        data-writing={isWriting ? "true" : undefined}
        dir="auto"
      >
        {row.turn.prompt || <em className="font-normal opacity-50">空提示词</em>}
      </span>
      {interactive && (
        <span data-slot="prompt-history-pen">
          {row.isLive ? <EditPencilGlyph /> : <BranchOpenGlyph />}
        </span>
      )}
    </button>
  );
}

export interface PromptHistoryRowProps {
  row: LaidOutTurn;
  agentId: string;
  agentName: string;
  tabStop: boolean;
  isEditing: boolean;
  draftText?: string;
  canEdit: boolean;
  canOpen: boolean;
  isPinned: boolean;
  comparable: boolean;
  formatCost: (amount: number) => string;
  fileIcon?: (name: string) => ReactNode;
  onStartEdit: () => void;
  onSubmitEdit: (text: string) => void;
  onCancelEdit: () => void;
  onOpenBranch: () => void;
  onKeyDown: (event: KeyboardEvent<HTMLButtonElement>) => void;
  bindNode: (node: HTMLButtonElement | null) => void;
  onTogglePin?: (turn: PromptTurn) => void;
  onCompare?: (row: LaidOutTurn) => void;
  onRetry?: (turn: PromptTurn) => void;
}

function PromptRowViewBody(props: PromptHistoryRowProps) {
  const { row, agentName, tabStop, canEdit, canOpen, isPinned, comparable, formatCost, fileIcon } =
    props;
  const status = row.turn.status ?? "done";
  const retryable = Boolean(props.onRetry) && (status === "failed" || status === "stopped");
  return (
    <>
      <PromptPillButton
        row={row}
        agentName={agentName}
        tabStop={tabStop}
        canEdit={canEdit}
        canOpen={canOpen}
        onClick={row.isLive ? props.onStartEdit : props.onOpenBranch}
        onKeyDown={props.onKeyDown}
        bindNode={props.bindNode}
      />
      <PromptRowMeta
        row={row}
        formatCost={formatCost}
        fileIcon={fileIcon}
        isPinned={isPinned}
        canPin={Boolean(props.onTogglePin)}
        canCompare={comparable && row.siblingOriginId !== null}
        canRetry={retryable}
        onTogglePin={props.onTogglePin ? () => props.onTogglePin?.(row.turn) : undefined}
        onCompare={props.onCompare ? () => props.onCompare?.(row) : undefined}
        onRetry={props.onRetry ? () => props.onRetry?.(row.turn) : undefined}
      />
    </>
  );
}

export function PromptHistoryRow(props: PromptHistoryRowProps) {
  const { row, agentId, isEditing, draftText, onSubmitEdit, onCancelEdit } = props;
  const status = row.turn.status ?? "done";

  return (
    <li
      data-id={row.turn.id}
      data-slot="prompt-history-row"
      data-live={row.isLive ? "true" : undefined}
      data-head={row.isHead ? "true" : undefined}
      data-status={status}
      data-editing={isEditing ? "true" : undefined}
      aria-current={row.isHead ? "step" : undefined}
    >
      <PromptAgentPixelMark agentId={agentId} turnId={row.turn.id} busy={status === "writing"} />
      {isEditing ? (
        <PromptInlineEditor
          initialText={row.turn.prompt}
          draftText={draftText}
          focusOnMount={draftText === undefined}
          onSubmit={onSubmitEdit}
          onCancel={onCancelEdit}
        />
      ) : (
        <PromptRowViewBody {...props} />
      )}
    </li>
  );
}
