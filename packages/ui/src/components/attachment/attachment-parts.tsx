"use client";

/**
 * Attachment 的上下文与组合子部件：
 * 媒体标本槽、标题流光、描述、浮动操作区、独立移除钮、整卡触发层与横向托盘。
 */
import { cn } from "@matt-ui/utils";
import { AlertCircle, Loader2, X } from "lucide-react";
import { createContext, useContext } from "react";
import { ScrollArea } from "../scroll-area/index.js";
import { Shimmer } from "../shimmer/index.js";
import type {
  AttachmentActionsProps,
  AttachmentBodyProps,
  AttachmentDescriptionProps,
  AttachmentLabels,
  AttachmentMediaProps,
  AttachmentRemoveProps,
  AttachmentSize,
  AttachmentState,
  AttachmentTitleProps,
  AttachmentTrayProps,
  AttachmentTriggerProps,
  AttachmentVariant,
} from "./attachment.types.js";
import { attachmentMediaVariants, attachmentRemoveVariants } from "./attachment.variants.js";

export const DEFAULT_ATTACHMENT_LABELS: AttachmentLabels = {
  uploadProgress: "上传进度",
  remove: "移除附件",
  tray: "附件列表",
};

export interface AttachmentContextValue {
  variant: AttachmentVariant;
  size: AttachmentSize;
  state: AttachmentState;
  progress?: number;
  labels: AttachmentLabels;
}

export const AttachmentContext = createContext<AttachmentContextValue>({
  variant: "artifact",
  size: "default",
  state: "done",
  labels: DEFAULT_ATTACHMENT_LABELS,
});

const useAttachmentContext = () => useContext(AttachmentContext);

const MediaStatusBadge = ({ state }: { state: AttachmentState }) => {
  if (state === "uploading" || state === "processing") {
    return (
      <span
        aria-hidden="true"
        data-slot="attachment-status"
        className="pointer-events-none absolute right-1 bottom-1 inline-flex size-4 items-center justify-center rounded-full bg-card/92 text-info shadow-xs ring-1 ring-border/70"
      >
        <Loader2 className="size-2.5 animate-spin motion-reduce:animate-none" />
      </span>
    );
  }
  if (state === "error") {
    return (
      <span
        aria-hidden="true"
        data-slot="attachment-status"
        className="pointer-events-none absolute right-1 bottom-1 inline-flex size-4 items-center justify-center rounded-full bg-destructive text-destructive-foreground shadow-xs"
      >
        <AlertCircle className="size-2.5" />
      </span>
    );
  }
  return null;
};

export const AttachmentMedia = ({
  hideStatusBadge = false,
  className,
  children,
  ...props
}: AttachmentMediaProps) => {
  const { variant, size, state } = useAttachmentContext();
  const showBadge = !hideStatusBadge && size !== "xs";

  return (
    <div
      data-slot="attachment-media"
      data-variant={variant}
      data-state={state}
      className={cn(attachmentMediaVariants({ variant, size, state }), className)}
      {...props}
    >
      {children}
      {showBadge && <MediaStatusBadge state={state} />}
    </div>
  );
};

export const AttachmentBody = ({ className, ...props }: AttachmentBodyProps) => {
  const { variant, size } = useAttachmentContext();
  return (
    <div
      data-slot="attachment-body"
      className={cn(
        "relative z-[1] flex min-w-0 flex-1 flex-col",
        variant === "polaroid" ? "gap-0.5 px-1.5 pb-1" : size === "xs" ? "gap-0" : "gap-0.5",
        className,
      )}
      {...props}
    />
  );
};

export const AttachmentTitle = ({
  disableShimmer = false,
  className,
  children,
  ...props
}: AttachmentTitleProps) => {
  const { size, state } = useAttachmentContext();
  const shouldShimmer = !disableShimmer && (state === "uploading" || state === "processing");

  return (
    <div
      data-slot="attachment-title"
      className={cn(
        "truncate font-medium tracking-tight text-foreground",
        size === "xs" ? "max-w-36 text-xs leading-tight" : "text-sm leading-snug",
        className,
      )}
      {...props}
    >
      {shouldShimmer ? (
        <Shimmer
          active
          tone="foreground"
          size={size === "xs" ? "xs" : "sm"}
          className="font-medium"
        >
          {children}
        </Shimmer>
      ) : (
        children
      )}
    </div>
  );
};

export const AttachmentDescription = ({ className, ...props }: AttachmentDescriptionProps) => {
  const { size, state } = useAttachmentContext();
  return (
    <p
      data-slot="attachment-description"
      className={cn(
        "m-0 truncate font-mono tabular-nums",
        size === "xs" ? "text-[11px] leading-tight" : "text-xs leading-normal",
        state === "error"
          ? "text-destructive"
          : state === "processing"
            ? "text-info"
            : "text-muted-foreground",
        className,
      )}
      {...props}
    />
  );
};

export const AttachmentActions = ({ className, ...props }: AttachmentActionsProps) => {
  const { variant } = useAttachmentContext();
  return (
    <div
      data-slot="attachment-actions"
      className={cn(
        "relative z-20 flex shrink-0 items-center gap-1",
        variant === "polaroid" &&
          "absolute top-3 right-3 rounded-full bg-card/88 p-0.5 shadow-sm ring-1 ring-border/70 backdrop-blur-md",
        className,
      )}
      {...props}
    />
  );
};

export const AttachmentRemove = ({
  "aria-label": ariaLabel,
  className,
  type = "button",
  ...props
}: AttachmentRemoveProps) => {
  const { size, labels } = useAttachmentContext();
  return (
    <button
      type={type}
      aria-label={ariaLabel ?? labels.remove}
      data-slot="attachment-remove"
      className={cn(attachmentRemoveVariants({ size }), className)}
      {...props}
    >
      <X aria-hidden="true" className={size === "xs" ? "size-3" : "size-3.5"} />
    </button>
  );
};

export const AttachmentTrigger = ({
  className,
  type = "button",
  ...props
}: AttachmentTriggerProps) => (
  <button
    type={type}
    data-slot="attachment-trigger"
    className={cn(
      "absolute inset-0 z-10 m-0 cursor-pointer rounded-[inherit] border-0 bg-transparent p-0 outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:-outline-offset-2 focus-visible:outline-ring disabled:pointer-events-none",
      className,
    )}
    {...props}
  />
);

export const AttachmentTray = ({
  layout = "ribbon",
  label,
  labels,
  className,
  children,
  ...props
}: AttachmentTrayProps) => {
  const trayLabel = label ?? labels?.tray ?? DEFAULT_ATTACHMENT_LABELS.tray;
  if (layout === "ribbon") {
    return (
      <section
        aria-label={trayLabel}
        data-slot="attachment-tray"
        data-layout="ribbon"
        className={cn("min-w-0", className)}
        {...props}
      >
        <ScrollArea
          orientation="horizontal"
          viewportClassName="py-1 focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring rounded-2xl"
        >
          <div className="flex w-max flex-nowrap items-center gap-2">{children}</div>
        </ScrollArea>
      </section>
    );
  }

  return (
    <section
      aria-label={trayLabel}
      data-slot="attachment-tray"
      data-layout="grid"
      className={cn("flex flex-wrap items-start gap-3", className)}
      {...props}
    >
      {children}
    </section>
  );
};
