"use client";

import { Check, Loader2, X } from "lucide-react";
import type { CodeSpan } from "./hunk-diff.lexer.js";
import type { ComputedHunk, NumberedRow } from "./hunk-diff.model.js";
import type { HunkDiffLabels, HunkDiffLineKind, HunkDiffView } from "./hunk-diff.types.js";
import {
  hdBadgeAccepted,
  hdBadgeRejected,
  hdHunkAcceptBtn,
  hdHunkCard,
  hdHunkGhostBtn,
  hdHunkHeader,
  hdKbd,
} from "./hunk-diff.variants.js";

function CodeTokens({ spans, kind }: { spans: CodeSpan[]; kind: HunkDiffLineKind }) {
  const highlightClass =
    kind === "add"
      ? "rounded-[3px] bg-success/22 px-0.5 text-foreground"
      : kind === "del"
        ? "rounded-[3px] bg-destructive/22 px-0.5 text-foreground"
        : "";

  return (
    <>
      {spans.map((span, idx) => {
        const toneClass =
          span.tone === "keyword"
            ? "font-semibold text-foreground"
            : span.tone === "punct"
              ? "text-muted-foreground"
              : "text-foreground";
        return (
          <span key={idx} className={span.changed ? highlightClass : toneClass}>
            {span.text}
          </span>
        );
      })}
    </>
  );
}

function rowToneClasses(kind: HunkDiffLineKind): { row: string; bar: string; sign: string } {
  if (kind === "add") {
    return {
      row: "bg-success/[0.08] dark:bg-success/[0.12]",
      bar: "bg-success",
      sign: "text-success",
    };
  }
  if (kind === "del") {
    return {
      row: "bg-destructive/[0.08] dark:bg-destructive/[0.12]",
      bar: "bg-destructive",
      sign: "text-destructive",
    };
  }
  return { row: "", bar: "bg-transparent", sign: "text-transparent" };
}

function DiffCodeLine({ row, side }: { row: NumberedRow | null; side?: "left" | "right" }) {
  if (!row) {
    return <div aria-hidden="true" className="min-h-[22px] bg-muted/45 dark:bg-white/[0.03]" />;
  }
  const tone = rowToneClasses(row.kind);
  const lineNo =
    side === "left" ? row.oldNo : side === "right" ? row.newNo : (row.newNo ?? row.oldNo);
  const sign = row.kind === "add" ? "+" : row.kind === "del" ? "−" : " ";

  return (
    <div
      className={`relative flex min-h-[22px] items-stretch font-mono text-[12px] leading-[22px] ${tone.row}`}
    >
      <span aria-hidden="true" className={`w-[2px] shrink-0 ${tone.bar}`} />
      <span className="w-9 shrink-0 pr-2 text-right text-[11px] text-muted-foreground select-none">
        {lineNo ?? ""}
      </span>
      <span aria-hidden="true" className={`w-4 shrink-0 text-center select-none ${tone.sign}`}>
        {sign}
      </span>
      <code className="min-w-0 flex-1 pr-3 whitespace-pre">
        <CodeTokens spans={row.spans} kind={row.kind} />
      </code>
    </div>
  );
}

interface HunkActionsProps {
  item: ComputedHunk;
  focused: boolean;
  applied: boolean;
  labels: HunkDiffLabels;
  onAccept: () => void;
  onReject: () => void;
  onUndo: () => void;
}

function HunkActions(p: HunkActionsProps) {
  const { item, focused, applied, labels, onAccept, onReject, onUndo } = p;
  if (item.writing) {
    return (
      <span className="inline-flex items-center gap-1.5 text-xs text-muted-foreground">
        <Loader2 className="size-3 animate-spin motion-reduce:animate-none" aria-hidden="true" />
        <span>{labels.writing}</span>
      </span>
    );
  }
  if (item.verdict !== "pending") {
    const isAccepted = item.verdict === "accepted";
    return (
      <div className="flex items-center gap-1.5">
        {!applied && (
          <button type="button" onClick={onUndo} className={hdHunkGhostBtn}>
            {labels.undo}
          </button>
        )}
        <span className={isAccepted ? hdBadgeAccepted : hdBadgeRejected}>
          {isAccepted ? labels.accepted : labels.rejected}
        </span>
      </div>
    );
  }
  return (
    <div className="flex items-center gap-1.5">
      <button type="button" onClick={onReject} className={hdHunkGhostBtn}>
        <X className="size-3" aria-hidden="true" />
        <span>{labels.reject}</span>
        <kbd className={hdKbd}>R</kbd>
      </button>
      <button
        type="button"
        data-primary={focused || undefined}
        onClick={onAccept}
        className={hdHunkAcceptBtn}
      >
        <Check className="size-3" aria-hidden="true" />
        <span>{labels.accept}</span>
        <kbd className={hdKbd}>A</kbd>
      </button>
    </div>
  );
}

function HunkCodeViewport({ item, view }: { item: ComputedHunk; view: HunkDiffView }) {
  return (
    <>
      {view === "split" && (
        <div className="hidden @min-[35rem]/hdiff:grid grid-cols-2 divide-x divide-border/70 dark:divide-white/8">
          <div className="min-w-0 overflow-hidden">
            {item.splitRows.map((pair) => (
              <DiffCodeLine key={`${pair.key}-l`} row={pair.left} side="left" />
            ))}
          </div>
          <div className="min-w-0 overflow-hidden">
            {item.splitRows.map((pair) => (
              <DiffCodeLine key={`${pair.key}-r`} row={pair.right} side="right" />
            ))}
          </div>
        </div>
      )}
      <div
        className={
          view === "split" ? "overflow-x-auto @min-[35rem]/hdiff:hidden" : "overflow-x-auto"
        }
      >
        <div className="w-max min-w-full">
          {item.unifiedRows.map((row) => (
            <DiffCodeLine key={row.key} row={row} />
          ))}
        </div>
      </div>
    </>
  );
}

interface HunkDiffCardProps extends HunkActionsProps {
  view: HunkDiffView;
  onFocus: () => void;
}

/** 单个变更块卡片：支持 Unified 单栏与 Split 左右分栏对照 */
export function HunkDiffCard(props: HunkDiffCardProps) {
  const { item, view, focused, labels, onFocus } = props;
  if (!item.visible) return null;

  return (
    <div
      data-slot="hunk-diff-card"
      data-hunk-id={item.hunk.id}
      data-verdict={item.verdict}
      data-focused={focused || undefined}
      className={hdHunkCard}
    >
      <div className={hdHunkHeader}>
        <button
          type="button"
          onClick={onFocus}
          className="flex min-w-0 cursor-pointer items-center gap-2 border-0 bg-transparent p-0 text-left focus-visible:outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring"
        >
          <span className="truncate font-mono text-[12px] font-medium text-foreground">
            <span className="mr-1 italic text-muted-foreground" aria-hidden="true">
              ƒ
            </span>
            {item.hunk.scope}
          </span>
          <span className="hidden @min-[32rem]/hdiff:inline shrink-0 font-mono text-[11px] text-muted-foreground">
            {labels.linesRange(item.rangeStart, item.rangeEnd)}
          </span>
        </button>
        <HunkActions {...props} />
      </div>
      <HunkCodeViewport item={item} view={view} />
    </div>
  );
}
