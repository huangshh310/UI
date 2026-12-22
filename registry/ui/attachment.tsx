// 本文件由 scripts/generate-registry.mjs 从组件源码生成，请勿手工修改。
"use client";

/**
 * Attachment：触感工作室标本风附件卡片与输入胶囊。
 *
 * 摒弃传统 B 端灰框表格行，采用同心圆角、顶边微光、媒体微倾反馈、
 * 液态进度背景填充与拍立得竖版样本卡三种材质形态，
 * 覆盖 idle / uploading / processing / error / done 五种生命周期状态。
 */

import { ScrollArea } from "@/components/ui/scroll-area";
import { Shimmer } from "@/components/ui/shimmer";
import { cn } from "@/lib/utils";
import { cva } from "class-variance-authority";
import { AlertCircle, Loader2, X } from "lucide-react";
import { createContext, type ComponentProps, useContext, useMemo } from "react";

export const attachmentRootVariants = cva(
  "group/attachment relative box-border flex min-w-0 overflow-hidden font-sans text-foreground transition-[transform,box-shadow,border-color,background-color] duration-(--ui-duration-normal) ease-(--ui-ease-out) motion-reduce:transition-none motion-reduce:transform-none",
  {
    variants: {
      variant: {
        artifact:
          "items-center border border-solid border-border bg-card shadow-[inset_0_1px_0_var(--ui-specular),0_2px_10px_-2px_color-mix(in_oklab,var(--ui-shadow-color)_7%,transparent)] hover:-translate-y-0.5 hover:shadow-[inset_0_1px_0_var(--ui-specular),0_12px_26px_-10px_color-mix(in_oklab,var(--ui-shadow-color)_14%,transparent)]",
        glass:
          "items-center border border-solid border-border/80 bg-card/75 backdrop-blur-xl shadow-[inset_0_1px_0_var(--ui-specular),0_4px_18px_-4px_color-mix(in_oklab,var(--ui-shadow-color)_9%,transparent)] hover:-translate-y-0.5 hover:bg-card/90",
        polaroid:
          "w-44 flex-col items-stretch gap-2.5 rounded-[22px] border border-solid border-border bg-card p-2 shadow-[inset_0_1px_0_var(--ui-specular),0_4px_16px_-4px_color-mix(in_oklab,var(--ui-shadow-color)_9%,transparent)] hover:-translate-y-1 hover:shadow-[inset_0_1px_0_var(--ui-specular),0_16px_30px_-12px_color-mix(in_oklab,var(--ui-shadow-color)_18%,transparent)] sm:w-48",
      },
      size: {
        default: "gap-3 rounded-[20px] p-2.5 pr-3",
        sm: "gap-2.5 rounded-2xl p-2 pr-2.5",
        xs: "gap-2 rounded-full py-1 pr-2 pl-1.5",
      },
      state: {
        idle: "border-dashed border-input/75 bg-card/60 shadow-none hover:border-signal/65 hover:bg-signal/[0.04]",
        uploading: "border-signal/35",
        processing: "border-signal/45 bg-signal/[0.04] dark:bg-signal/[0.09]",
        error: "border-destructive/50 bg-destructive/[0.05] dark:bg-destructive/[0.11]",
        done: "",
      },
    },
    compoundVariants: [
      {
        variant: "polaroid",
        size: ["default", "sm", "xs"],
        className: "gap-2.5 rounded-[22px] p-2",
      },
      {
        variant: "artifact",
        size: "xs",
        className: "hover:translate-y-0",
      },
      {
        variant: "glass",
        size: "xs",
        className: "hover:translate-y-0",
      },
    ],
    defaultVariants: {
      variant: "artifact",
      size: "default",
      state: "done",
    },
  },
);

export const attachmentMediaVariants = cva(
  "relative z-[1] box-border flex shrink-0 items-center justify-center overflow-hidden bg-secondary/75 text-foreground ring-1 ring-border/70 ring-inset transition-transform duration-(--ui-duration-normal) ease-(--ui-ease-out) motion-reduce:transition-none motion-reduce:transform-none",
  {
    variants: {
      variant: {
        artifact:
          "group-hover/attachment:-rotate-3 group-hover/attachment:scale-[1.06] [&_img]:size-full [&_img]:object-cover",
        glass:
          "bg-secondary/60 group-hover/attachment:-rotate-3 group-hover/attachment:scale-[1.06] [&_img]:size-full [&_img]:object-cover",
        polaroid:
          "aspect-[4/3] w-full rounded-[14px] bg-secondary/65 [&_img]:size-full [&_img]:object-cover [&_img]:transition-transform [&_img]:duration-(--ui-duration-slow) group-hover/attachment:[&_img]:scale-[1.05]",
      },
      size: {
        default: "size-12 rounded-[14px]",
        sm: "size-9 rounded-xl",
        xs: "size-6 rounded-full",
      },
      state: {
        idle: "bg-secondary/50 text-muted-foreground",
        uploading: "ring-signal/45",
        processing: "ring-signal/55",
        error: "bg-destructive/10 text-destructive ring-destructive/40",
        done: "",
      },
    },
    compoundVariants: [
      {
        variant: "polaroid",
        size: ["default", "sm", "xs"],
        className: "aspect-[4/3] h-auto w-full rounded-[14px]",
      },
    ],
    defaultVariants: {
      variant: "artifact",
      size: "default",
      state: "done",
    },
  },
);

export const attachmentRemoveVariants = cva(
  "box-border inline-flex shrink-0 cursor-pointer items-center justify-center rounded-full border-0 bg-transparent text-muted-foreground transition-[color,background-color,transform] duration-(--ui-duration-fast) outline-none hover:rotate-90 hover:bg-accent hover:text-foreground focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring disabled:pointer-events-none disabled:opacity-45 motion-reduce:transition-none motion-reduce:hover:rotate-0",
  {
    variants: {
      size: {
        default: "size-7",
        sm: "size-7",
        xs: "size-5",
      },
    },
    defaultVariants: {
      size: "default",
    },
  },
);
export type AttachmentVariant = "artifact" | "glass" | "polaroid";

export type AttachmentSize = "default" | "sm" | "xs";

export type AttachmentState = "idle" | "uploading" | "processing" | "error" | "done";

export type AttachmentTrayLayout = "ribbon" | "grid";

/** Attachment 内部生成的用户可见与无障碍文案 */
export interface AttachmentLabels {
  /** 上传进度条的无障碍名称 */
  uploadProgress: string;
  /** 移除附件按钮的默认无障碍名称 */
  remove: string;
  /** 附件托盘的默认无障碍区域名称 */
  tray: string;
}

export interface AttachmentProps extends ComponentProps<"div"> {
  /** 表面材质：雕塑感物理标本卡 / 通透磨砂浮舱 / 拍立得竖版样本卡 */
  variant?: AttachmentVariant;
  /** 尺寸层级：默认大卡 / 紧凑行卡 / 输入框胶囊（polaroid 变体固定竖版比例） */
  size?: AttachmentSize;
  /** 附件生命周期状态：待选虚线槽 / 液态上传中 / 智能解析中 / 异常态 / 已就绪 */
  state?: AttachmentState;
  /** 上传进度（0–100），在 state="uploading" 时驱动全卡液态填充背景 */
  progress?: number;
  /** 覆盖组件内部默认文案 */
  labels?: Partial<AttachmentLabels>;
}

export interface AttachmentMediaProps extends ComponentProps<"div"> {
  /** 关闭默认状态角标（如自定义状态图标时） */
  hideStatusBadge?: boolean;
}

export interface AttachmentBodyProps extends ComponentProps<"div"> {}

export interface AttachmentTitleProps extends ComponentProps<"div"> {
  /** 关闭 uploading / processing 时的自动标题流光效果 */
  disableShimmer?: boolean;
}

export interface AttachmentDescriptionProps extends ComponentProps<"p"> {}

export interface AttachmentActionsProps extends ComponentProps<"div"> {}

export interface AttachmentRemoveProps extends ComponentProps<"button"> {}

export interface AttachmentTriggerProps extends ComponentProps<"button"> {}

export interface AttachmentTrayProps extends ComponentProps<"section"> {
  /** 排列形态：横向滑动托盘（ribbon）或自适应画廊网格（grid） */
  layout?: AttachmentTrayLayout;
  /** 托盘的可访问区域名称 */
  label?: string;
  /** 覆盖组件内部默认文案 */
  labels?: Partial<Pick<AttachmentLabels, "tray">>;
}
const DEFAULT_ATTACHMENT_LABELS: AttachmentLabels = {
  uploadProgress: "上传进度",
  remove: "移除附件",
  tray: "附件列表",
};

interface AttachmentContextValue {
  variant: AttachmentVariant;
  size: AttachmentSize;
  state: AttachmentState;
  progress?: number;
  labels: AttachmentLabels;
}

const AttachmentContext = createContext<AttachmentContextValue>({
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
