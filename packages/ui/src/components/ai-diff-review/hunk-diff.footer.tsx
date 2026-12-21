"use client";

import { ArrowUpRight, CheckCircle2, CornerDownLeft, Loader2 } from "lucide-react";
import type { ComputedDiffModel } from "./hunk-diff.model.js";
import type { HunkDiffLabels } from "./hunk-diff.types.js";
import { hdFooter, hdFooterGhostBtn, hdFooterPrimaryBtn } from "./hunk-diff.variants.js";

function ProgressPills({
  model,
  focusedIndex,
}: {
  model: ComputedDiffModel;
  focusedIndex: number;
}) {
  return (
    <div aria-hidden="true" className="hidden @min-[26rem]/hdiff:flex items-center gap-1">
      {model.hunks.map((item, idx) => {
        const isFocused = idx === focusedIndex && !model.streaming;
        const tone = !item.visible
          ? "bg-muted-foreground/20"
          : item.verdict === "accepted"
            ? "bg-success"
            : item.verdict === "rejected"
              ? "bg-destructive"
              : isFocused
                ? "bg-trail"
                : "bg-muted-foreground/45";
        return (
          <span key={item.hunk.id} className={`h-1 w-3.5 rounded-full transition-colors ${tone}`} />
        );
      })}
    </div>
  );
}

function FooterStatusText({
  model,
  applied,
  labels,
}: {
  model: ComputedDiffModel;
  applied: boolean;
  labels: HunkDiffLabels;
}) {
  if (model.streaming) {
    return (
      <span className="inline-flex items-center gap-1.5 text-xs text-muted-foreground">
        <Loader2 className="size-3.5 animate-spin motion-reduce:animate-none" aria-hidden="true" />
        <span>{labels.writingChanges}</span>
      </span>
    );
  }
  if (applied) {
    return (
      <span className="inline-flex items-center gap-1.5 text-xs font-medium text-success">
        <CheckCircle2 className="size-3.5 shrink-0" aria-hidden="true" />
        <span>{labels.appliedTo(model.fileName)}</span>
      </span>
    );
  }
  if (model.pendingCount > 0) {
    return (
      <span className="text-xs text-muted-foreground">
        {labels.leftToReview(model.pendingCount, model.hunks.length)}
      </span>
    );
  }
  return (
    <span className="text-xs text-muted-foreground">
      {labels.verdictsSummary(model.acceptedCount, model.rejectedCount)}
    </span>
  );
}

interface FooterActionProps {
  model: ComputedDiffModel;
  applied: boolean;
  hasOnApply: boolean;
  hasOnOpenFile: boolean;
  labels: HunkDiffLabels;
  onRejectAll: () => void;
  onAcceptAll: () => void;
  onApply: () => void;
  onOpenFile: () => void;
}

function FooterActionGroup(p: FooterActionProps) {
  if (p.applied) {
    if (!p.hasOnOpenFile) return null;
    return (
      <button type="button" onClick={p.onOpenFile} className={hdFooterPrimaryBtn}>
        <span>{p.labels.openFile(p.model.fileName)}</span>
        <ArrowUpRight className="size-3.5" aria-hidden="true" />
      </button>
    );
  }
  if (p.model.pendingCount === 0 && !p.model.streaming) {
    if (!p.hasOnApply) return null;
    const text =
      p.model.acceptedCount > 0
        ? p.labels.applyChanges(p.model.acceptedCount)
        : p.labels.discardAll;
    return (
      <button type="button" onClick={p.onApply} className={hdFooterPrimaryBtn}>
        <span>{text}</span>
        <CornerDownLeft className="size-3" aria-hidden="true" />
      </button>
    );
  }
  return (
    <div className="flex items-center gap-1.5">
      <button
        type="button"
        disabled={p.model.streaming}
        onClick={p.onRejectAll}
        className={hdFooterGhostBtn}
      >
        {p.labels.rejectAll}
      </button>
      <button
        type="button"
        disabled={p.model.streaming}
        onClick={p.onAcceptAll}
        className={hdFooterPrimaryBtn}
      >
        {p.labels.acceptAll}
      </button>
    </div>
  );
}

/** 底部审阅进度药丸与动态操作栏 */
export function HunkDiffFooter({
  model,
  focusedIndex,
  applied,
  hasOnApply,
  hasOnOpenFile,
  labels,
  onRejectAll,
  onAcceptAll,
  onApply,
  onOpenFile,
}: {
  model: ComputedDiffModel;
  focusedIndex: number;
  applied: boolean;
  hasOnApply: boolean;
  hasOnOpenFile: boolean;
  labels: HunkDiffLabels;
  onRejectAll: () => void;
  onAcceptAll: () => void;
  onApply: () => void;
  onOpenFile: () => void;
}) {
  return (
    <footer data-slot="hunk-diff-footer" className={hdFooter}>
      <div className="flex min-w-0 items-center gap-3">
        <ProgressPills model={model} focusedIndex={focusedIndex} />
        <FooterStatusText model={model} applied={applied} labels={labels} />
      </div>
      <FooterActionGroup
        model={model}
        applied={applied}
        hasOnApply={hasOnApply}
        hasOnOpenFile={hasOnOpenFile}
        labels={labels}
        onRejectAll={onRejectAll}
        onAcceptAll={onAcceptAll}
        onApply={onApply}
        onOpenFile={onOpenFile}
      />
    </footer>
  );
}
