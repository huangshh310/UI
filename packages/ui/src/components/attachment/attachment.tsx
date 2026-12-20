"use client";

/**
 * Attachment：触感工作室标本风附件卡片与输入胶囊。
 *
 * 摒弃传统 B 端灰框表格行，采用同心圆角、顶边微光、媒体微倾反馈、
 * 液态进度背景填充与拍立得竖版样本卡三种材质形态，
 * 覆盖 idle / uploading / processing / error / done 五种生命周期状态。
 */
import { cn } from "@matt-ui/utils";
import { useMemo } from "react";
import { AttachmentContext, DEFAULT_ATTACHMENT_LABELS } from "./attachment-parts.js";
import type { AttachmentProps } from "./attachment.types.js";
import { attachmentRootVariants } from "./attachment.variants.js";

const clampProgress = (value: number): number => Math.min(100, Math.max(0, Math.round(value)));

const LiquidProgressBackdrop = ({ progress, label }: { progress: number; label: string }) => (
  <>
    <progress value={progress} max={100} aria-label={label} className="sr-only" />
    <div
      aria-hidden="true"
      data-slot="attachment-progress"
      className="pointer-events-none absolute inset-0 z-0 overflow-hidden rounded-[inherit]"
    >
      <div
        className="h-full w-full origin-left bg-linear-to-r from-signal/8 via-signal/14 to-signal/22 transition-transform duration-(--ui-duration-normal) ease-(--ui-ease-out) motion-reduce:transition-none dark:from-signal/15 dark:via-signal/22 dark:to-signal/30"
        style={{ transform: `scaleX(${progress / 100})` }}
      >
        {progress > 0 && progress < 100 && (
          <span className="absolute inset-y-0 right-0 w-0.5 bg-signal/60 shadow-[0_0_8px_var(--ui-signal)]" />
        )}
      </div>
    </div>
  </>
);

export const Attachment = ({
  variant = "artifact",
  size = "default",
  state = "done",
  progress,
  labels,
  className,
  children,
  ...props
}: AttachmentProps) => {
  const safeProgress = progress !== undefined ? clampProgress(progress) : undefined;
  const mergedLabels = useMemo(() => ({ ...DEFAULT_ATTACHMENT_LABELS, ...labels }), [labels]);
  const ctx = useMemo(
    () => ({ variant, size, state, progress: safeProgress, labels: mergedLabels }),
    [variant, size, state, safeProgress, mergedLabels],
  );
  const busy = state === "uploading" || state === "processing";

  return (
    <AttachmentContext.Provider value={ctx}>
      <div
        data-slot="attachment"
        data-variant={variant}
        data-size={size}
        data-state={state}
        aria-busy={busy ? "true" : undefined}
        className={cn(attachmentRootVariants({ variant, size, state }), className)}
        {...props}
      >
        {state === "uploading" && safeProgress !== undefined && (
          <LiquidProgressBackdrop progress={safeProgress} label={mergedLabels.uploadProgress} />
        )}
        {children}
      </div>
    </AttachmentContext.Provider>
  );
};
