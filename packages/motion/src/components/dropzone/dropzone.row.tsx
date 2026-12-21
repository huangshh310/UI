"use client";

import { Check, RotateCw, X } from "lucide-react";
import { motion } from "motion/react";
import { FileTypeBadge } from "./dropzone.icons.js";
import { formatDropzoneEta } from "./dropzone.model.js";
import type { DropzoneItem, DropzoneLabels, DropzoneSurface } from "./dropzone.types.js";
import { dzActionBtn, dzProgressFill, dzProgressTrack, dzRow } from "./dropzone.variants.js";

function DoneCheckMark({ surface }: { surface: DropzoneSurface }) {
  if (surface === "classic") {
    return <Check className="size-3.5 shrink-0 text-muted-foreground" aria-hidden="true" />;
  }
  return (
    <span
      aria-hidden="true"
      className="inline-flex size-3.5 shrink-0 items-center justify-center rounded-full bg-success text-success-foreground"
    >
      <Check className="size-2.5 stroke-[2.8]" />
    </span>
  );
}

function RowSubtitle({
  item,
  formatSize,
  labels,
}: {
  item: DropzoneItem;
  formatSize: (bytes: number) => string;
  labels: DropzoneLabels;
}) {
  if (item.status === "error" || item.status === "rejected") {
    return (
      <p className="mt-0.5 truncate text-[12px] text-destructive">
        {item.error ?? labels.uploadFailed}
      </p>
    );
  }
  if (item.status === "uploading") {
    const clamped = Math.min(1, Math.max(0, item.progress));
    const uploaded = formatSize(item.size * clamped);
    const total = formatSize(item.size);
    const eta = formatDropzoneEta(item.remainingSeconds, clamped, labels);
    return (
      <p className="mt-0.5 truncate text-[12px] text-muted-foreground">
        {labels.statusUploading(uploaded, total, eta)}
      </p>
    );
  }
  const text =
    item.status === "ready" ? labels.statusReady(formatSize(item.size)) : formatSize(item.size);
  return <p className="mt-0.5 truncate text-[12px] text-muted-foreground">{text}</p>;
}

function RowProgressBar({ item }: { item: DropzoneItem }) {
  const pct = Math.round(Math.min(1, Math.max(0, item.progress)) * 100);
  return (
    <div className={dzProgressTrack}>
      <progress value={pct} max={100} aria-label={item.name} className="sr-only" />
      <div
        aria-hidden="true"
        data-error={item.status === "error" || undefined}
        className={dzProgressFill}
        style={{ transform: `scaleX(${Math.max(0.02, pct / 100)})` }}
      />
    </div>
  );
}

function RowActions({
  item,
  canRetry,
  canRemove,
  labels,
  onRetry,
  onRemove,
}: {
  item: DropzoneItem;
  canRetry: boolean;
  canRemove: boolean;
  labels: DropzoneLabels;
  onRetry?: (item: DropzoneItem) => void;
  onRemove?: (item: DropzoneItem) => void;
}) {
  if (!canRetry && !canRemove) return null;
  return (
    <div className="flex shrink-0 items-center gap-0.5">
      {canRetry && (
        <button
          type="button"
          data-slot="dropzone-retry"
          aria-label={labels.retryItem(item.name)}
          onClick={() => onRetry?.(item)}
          className={dzActionBtn}
        >
          <RotateCw className="size-3.5" aria-hidden="true" />
        </button>
      )}
      {canRemove && (
        <button
          type="button"
          data-slot="dropzone-remove"
          aria-label={labels.removeItem(item.name)}
          onClick={() => onRemove?.(item)}
          className={dzActionBtn}
        >
          <X className="size-3.5" aria-hidden="true" />
        </button>
      )}
    </div>
  );
}

function resolveRowMotion(status: DropzoneItem["status"], reducedMotion: boolean) {
  if (reducedMotion) {
    return {
      layout: false as const,
      initial: false as const,
      animate: { opacity: 1, x: 0 },
      exit: undefined,
      transition: { duration: 0 },
    };
  }
  const animate =
    status === "error" ? { opacity: 1, x: [0, -4, 4, -2, 2, 0] } : { opacity: 1, x: 0 };
  return {
    layout: "position" as const,
    initial: { opacity: 0, y: -4 },
    animate,
    exit: { opacity: 0, height: 0, overflow: "hidden" },
    transition: { duration: 0.2 },
  };
}

/** 单个文件上传行 */
export function DropzoneFileRow(props: {
  item: DropzoneItem;
  surface: DropzoneSurface;
  interactive: boolean;
  allowRetry: boolean;
  reducedMotion: boolean;
  formatSize: (bytes: number) => string;
  labels: DropzoneLabels;
  onRetry?: (item: DropzoneItem) => void;
  onRemove?: (item: DropzoneItem) => void;
}) {
  const { item, surface, interactive, allowRetry, reducedMotion, formatSize, labels } = props;
  const showBar = item.status === "uploading" || item.status === "error";
  const motionProps = resolveRowMotion(item.status, reducedMotion);

  return (
    <motion.li
      {...motionProps}
      data-slot="dropzone-item"
      data-status={item.status}
      className={dzRow}
    >
      <FileTypeBadge name={item.name} surface={surface} />
      <div className="min-w-0 flex-1">
        <div className="flex min-w-0 items-center gap-1.5">
          <span className="truncate text-[13px] font-medium text-foreground">{item.name}</span>
          {item.status === "done" && <DoneCheckMark surface={surface} />}
        </div>
        <RowSubtitle item={item} formatSize={formatSize} labels={labels} />
        {showBar && <RowProgressBar item={item} />}
      </div>
      <RowActions
        item={item}
        canRetry={interactive && item.status === "error" && allowRetry}
        canRemove={interactive}
        labels={labels}
        onRetry={props.onRetry}
        onRemove={props.onRemove}
      />
    </motion.li>
  );
}
