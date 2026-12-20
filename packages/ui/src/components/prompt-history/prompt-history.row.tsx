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
import type { PromptHistoryLabels, PromptTurn } from "./prompt-history.types.js";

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

interface PromptRowActionButtonsProps {
  canCompare: boolean;
  canRetry: boolean;
  canPin: boolean;
  isPinned: boolean;
  onCompare?: () => void;
  onRetry?: () => void;
  onTogglePin?: () => void;
  labels: PromptHistoryLabels;
}

function PromptRowActionButtons(props: PromptRowActionButtonsProps) {
  const { labels } = props;
  return (
    <>
      {props.canCompare && props.onCompare && (
        <button
          type="button"
          aria-label={labels.compare}
          title={labels.compareHint}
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
          aria-label={labels.retryPrompt}
          title={labels.retry}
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
          aria-label={props.isPinned ? labels.unpin : labels.pin}
          aria-pressed={props.isPinned}
          onClick={props.onTogglePin}
          className="inline-flex size-5 cursor-pointer items-center justify-center rounded transition-colors hover:bg-[var(--ph-fill)]"
          style={{ color: props.isPinned ? "var(--ui-warning)" : "var(--ph-faint)" }}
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
  labels: PromptHistoryLabels;
}) {
  const { row, formatCost, fileIcon, labels } = props;
  const status = row.turn.status ?? "done";

  return (
    <span data-slot="prompt-history-meta">
      {row.version !== null && (
        <span data-slot="prompt-history-version" title={labels.version(row.version)}>
          v{row.version}
        </span>
      )}
      {status === "failed" && <span data-slot="prompt-history-badge">{labels.failed}</span>}
      {status === "stopped" && <span style={{ color: "var(--ph-faint)" }}>{labels.stopped}</span>}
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
        labels={labels}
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
  { canEdit, canOpen }: { canEdit: boolean; canOpen: boolean },
  labels: PromptHistoryLabels,
): string {
  const parts = [row.turn.prompt || labels.emptyPrompt];
  if (row.version !== null) parts.push(labels.version(row.version));
  if (row.turn.status === "writing") parts.push(labels.replying(agentName));
  if (row.turn.files && row.turn.files.length > 0)
    parts.push(labels.fileCount(row.turn.files.length));
  if (!row.isLive && canOpen) parts.push(labels.openBranchHint);
  else if (row.isLive && canEdit) parts.push(labels.editHint);
  return parts.join(labels.separator);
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
  labels: PromptHistoryLabels;
}) {
  const { row, agentName, tabStop, canEdit, canOpen, onClick, onKeyDown, bindNode, labels } = props;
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
      aria-label={buildPillAriaLabel(row, agentName, { canEdit, canOpen }, labels)}
      title={tooltip}
      onClick={interactive ? onClick : undefined}
      onKeyDown={onKeyDown}
    >
      <span
        data-slot="prompt-history-prompt"
        data-writing={isWriting ? "true" : undefined}
        dir="auto"
      >
        {row.turn.prompt || <em className="font-normal opacity-50">{labels.emptyPrompt}</em>}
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
  onRetryPrompt?: (turn: PromptTurn) => void;
  labels: PromptHistoryLabels;
}

function PromptRowViewBody(props: PromptHistoryRowProps) {
  const { row, agentName, tabStop, canEdit, canOpen, isPinned, comparable, formatCost, fileIcon } =
    props;
  const status = row.turn.status ?? "done";
  const retryable = Boolean(props.onRetryPrompt) && (status === "failed" || status === "stopped");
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
        labels={props.labels}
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
        onRetry={props.onRetryPrompt ? () => props.onRetryPrompt?.(row.turn) : undefined}
        labels={props.labels}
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
          labels={props.labels}
        />
      ) : (
        <PromptRowViewBody {...props} />
      )}
    </li>
  );
}
