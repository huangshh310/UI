"use client";

/**
 * AnimatedFileUpload 拖拽上传区按钮、图标徽章与约束标签。
 */
import { cn } from "@matt-ui/utils";
import { UploadCloud } from "lucide-react";
import { motion } from "motion/react";
import type { DragEvent, ReactNode } from "react";
import type {
  AnimatedFileUploadLabels,
  AnimatedFileUploadVariant,
} from "./animated-file-upload.types.js";
import {
  DROPZONE_BASE,
  DROPZONE_ICON_CLASSES,
  DROPZONE_INVALID_CLASSES,
  DROPZONE_LAYOUT_CLASSES,
  DROPZONE_VARIANT_CLASSES,
} from "./animated-file-upload.variants.js";

const DropzoneBadge = ({
  dragging,
  compact,
  reduceMotion,
}: {
  dragging: boolean;
  compact: boolean;
  reduceMotion: boolean;
}) => (
  <motion.span
    aria-hidden="true"
    animate={dragging && !reduceMotion ? { y: -3, scale: 1.06 } : { y: 0, scale: 1 }}
    transition={reduceMotion ? { duration: 0 } : { type: "spring", stiffness: 460, damping: 24 }}
    className={cn(
      DROPZONE_ICON_CLASSES,
      compact ? "size-8 rounded-lg" : "size-10 rounded-xl",
      dragging && "border-signal/40 bg-signal/10 text-signal",
    )}
  >
    <UploadCloud className={compact ? "size-4" : "size-5"} />
  </motion.span>
);

const MetaBadges = ({
  maxSize,
  maxFiles,
  formatSize,
  labels,
}: {
  maxSize?: number;
  maxFiles?: number;
  formatSize: (bytes: number) => string;
  labels: AnimatedFileUploadLabels;
}) => {
  if (maxSize === undefined && maxFiles === undefined) return null;
  return (
    <span className="flex flex-wrap items-center justify-center gap-1.5">
      {maxSize !== undefined && (
        <span className="rounded-full border border-solid border-border/75 bg-background/80 px-2 py-0.5 font-mono text-[11px] text-muted-foreground dark:border-white/10">
          {labels.maxSizeBadge(formatSize(maxSize))}
        </span>
      )}
      {maxFiles !== undefined && (
        <span className="rounded-full border border-solid border-border/75 bg-background/80 px-2 py-0.5 font-mono text-[11px] text-muted-foreground dark:border-white/10">
          {labels.maxFilesBadge(maxFiles)}
        </span>
      )}
    </span>
  );
};

const DropzoneTrail = ({
  compact,
  showMetaBadges,
  maxSize,
  maxFiles,
  formatSize,
  labels,
}: {
  compact: boolean;
  showMetaBadges: boolean;
  maxSize?: number;
  maxFiles?: number;
  formatSize: (bytes: number) => string;
  labels: AnimatedFileUploadLabels;
}) => {
  if (compact) {
    return (
      <span className="shrink-0 rounded-lg border border-solid border-border/80 bg-background px-2.5 py-1 text-xs font-medium text-foreground shadow-[0_1px_2px_rgba(0,0,0,0.03)] dark:border-white/12 dark:bg-card">
        {labels.browse}
      </span>
    );
  }
  if (!showMetaBadges) return null;
  return (
    <MetaBadges maxSize={maxSize} maxFiles={maxFiles} formatSize={formatSize} labels={labels} />
  );
};

export interface DropzoneButtonProps {
  dragging: boolean;
  disabled: boolean;
  readOnly: boolean;
  invalid: boolean;
  errorId?: string;
  variant: AnimatedFileUploadVariant;
  compact: boolean;
  showMetaBadges: boolean;
  maxSize?: number;
  maxFiles?: number;
  label: ReactNode;
  description: ReactNode;
  reduceMotion: boolean;
  formatSize: (bytes: number) => string;
  labels: AnimatedFileUploadLabels;
  onBrowse: () => void;
  onDragState: (active: boolean) => void;
  onDropFiles: (files: File[]) => void;
}

export const DropzoneButton = (props: DropzoneButtonProps) => {
  const { dragging, disabled, readOnly, invalid, variant, compact, reduceMotion, labels } = props;
  const locked = disabled || readOnly;
  const onLeave = (e: DragEvent<HTMLButtonElement>) => {
    if (!e.currentTarget.contains(e.relatedTarget as Node | null)) props.onDragState(false);
  };
  const onDrop = (e: DragEvent<HTMLButtonElement>) => {
    e.preventDefault();
    props.onDragState(false);
    const dropped = locked ? [] : Array.from(e.dataTransfer.files ?? []);
    if (dropped.length > 0) props.onDropFiles(dropped);
  };
  return (
    <button
      type="button"
      disabled={locked}
      aria-describedby={invalid ? props.errorId : undefined}
      data-slot="upload-dropzone"
      data-dragging={dragging ? "" : undefined}
      data-invalid={invalid ? "" : undefined}
      onClick={props.onBrowse}
      onDragEnter={(e) => (e.preventDefault(), !locked && props.onDragState(true))}
      onDragOver={(e) => e.preventDefault()}
      onDragLeave={onLeave}
      onDrop={onDrop}
      className={cn(
        DROPZONE_BASE,
        DROPZONE_VARIANT_CLASSES[variant],
        compact ? DROPZONE_LAYOUT_CLASSES.compact : DROPZONE_LAYOUT_CLASSES.regular,
        invalid && DROPZONE_INVALID_CLASSES,
      )}
    >
      <span className={cn("flex items-center gap-3", !compact && "flex-col")}>
        <DropzoneBadge dragging={dragging} compact={compact} reduceMotion={reduceMotion} />
        <span className="flex flex-col gap-0.5">
          <span className="text-[13px] font-medium text-foreground">
            {dragging ? labels.dropRelease : props.label}
          </span>
          <span className="text-xs text-muted-foreground">{props.description}</span>
        </span>
      </span>
      <DropzoneTrail {...props} />
    </button>
  );
};
