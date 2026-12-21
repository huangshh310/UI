"use client";

import { AlertCircle, AlertTriangle, CheckCircle2 } from "lucide-react";
import type { DropzoneSummary } from "./dropzone.model.js";
import type { DropzoneLabels, DropzoneSurface } from "./dropzone.types.js";
import { dzClearBtn, dzFooter } from "./dropzone.variants.js";

function WarningIcon({ surface }: { surface: DropzoneSurface }) {
  if (surface === "classic") {
    return <AlertTriangle className="size-3.5 shrink-0 text-muted-foreground" aria-hidden="true" />;
  }
  return <AlertCircle className="size-3.5 shrink-0 text-warning" aria-hidden="true" />;
}

function UploadingSummaryText({
  summary,
  surface,
  formatSize,
  labels,
}: {
  summary: DropzoneSummary;
  surface: DropzoneSurface;
  formatSize: (bytes: number) => string;
  labels: DropzoneLabels;
}) {
  const text = labels.uploadingSummary(
    summary.uploading,
    summary.total,
    formatSize(summary.uploadedBytes),
    formatSize(summary.activeTotalBytes),
  );
  const shimmer = surface === "clean" ? "animate-pulse motion-reduce:animate-none" : "";
  return (
    <span data-uploading="true" className={`text-muted-foreground ${shimmer}`}>
      {text}
    </span>
  );
}

function SummaryContent({
  summary,
  surface,
  formatSize,
  labels,
}: {
  summary: DropzoneSummary;
  surface: DropzoneSurface;
  formatSize: (bytes: number) => string;
  labels: DropzoneLabels;
}) {
  if (summary.total === 0) {
    return <span className="text-muted-foreground">{labels.emptySummary}</span>;
  }
  if (summary.uploading > 0) {
    return (
      <UploadingSummaryText
        summary={summary}
        surface={surface}
        formatSize={formatSize}
        labels={labels}
      />
    );
  }
  if (summary.failed > 0) {
    return (
      <span className="inline-flex items-center gap-1.5 text-foreground">
        <WarningIcon surface={surface} />
        <span>{labels.partialSummary(summary.done, summary.total)}</span>
      </span>
    );
  }
  if (summary.done === summary.total) {
    return (
      <span className="inline-flex items-center gap-1.5 text-foreground">
        {surface === "clean" && (
          <CheckCircle2 className="size-3.5 shrink-0 text-success" aria-hidden="true" />
        )}
        <span>{labels.allDoneSummary(summary.done)}</span>
      </span>
    );
  }
  return <span className="text-muted-foreground">{labels.readySummary(summary.total)}</span>;
}

/** 底部摘要与清空操作栏 */
export function DropzoneFooter({
  summary,
  surface,
  interactive,
  formatSize,
  labels,
  onClear,
}: {
  summary: DropzoneSummary;
  surface: DropzoneSurface;
  interactive: boolean;
  formatSize: (bytes: number) => string;
  labels: DropzoneLabels;
  onClear: () => void;
}) {
  const showClear = interactive && summary.total > 0 && summary.uploading === 0;
  return (
    <div data-slot="dropzone-footer" className={dzFooter}>
      <SummaryContent summary={summary} surface={surface} formatSize={formatSize} labels={labels} />
      {showClear && (
        <button type="button" data-slot="dropzone-clear" onClick={onClear} className={dzClearBtn}>
          {labels.clear}
        </button>
      )}
    </div>
  );
}
