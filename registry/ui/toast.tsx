// 本文件由 scripts/generate-registry.mjs 从组件源码生成，请勿手工修改。
"use client";

/**
 * Toast：磨砂悬浮堆叠通知系统与 useToast 钩子，支持多方位停靠与无障碍实时播报。
 */

import { cn } from "@/lib/utils";
import { Toast as BaseToast } from "@base-ui/react/toast";
import { AlertCircle, AlertTriangle, CheckCircle2, Info, X } from "lucide-react";
import { type CSSProperties, type ReactNode, useCallback, useMemo } from "react";

/** 默认文案，可经 ToastProvider 的 labels 覆盖 */
export const DEFAULT_TOAST_LABELS: ToastLabels = {
  close: "关闭通知",
};

export const TOAST_PLACEMENT_CLASS: Record<ToastPlacement, string> = {
  "bottom-right": "right-4 bottom-4 sm:right-6 sm:bottom-6",
  "bottom-center": "bottom-4 left-1/2 -translate-x-1/2 sm:bottom-6",
  "top-right": "top-4 right-4 sm:top-6 sm:right-6",
  "top-center": "top-4 left-1/2 -translate-x-1/2 sm:top-6",
};

export const TOAST_TONE_BADGE_CLASS: Record<ToastTone, string> = {
  default: "bg-secondary text-muted-foreground",
  signal: "bg-signal/12 text-info dark:bg-signal/22",
  success: "bg-success/12 text-success dark:bg-success/18",
  warning: "bg-warning/14 text-warning dark:bg-warning/18",
  destructive: "bg-destructive/12 text-destructive dark:bg-destructive/18",
};

export const TOAST_CARD_CLASS =
  "flex w-[376px] max-w-[calc(100vw-2rem)] items-start gap-3 rounded-2xl border border-solid border-border/85 bg-popover/90 px-4 py-3.5 text-popover-foreground shadow-lg backdrop-blur-xl backdrop-saturate-150 transition-[opacity,transform] duration-(--ui-duration-fast) ease-(--ui-ease-out) motion-reduce:transition-none data-starting-style:translate-y-2 data-starting-style:scale-[0.97] data-starting-style:opacity-0 data-ending-style:translate-y-1 data-ending-style:scale-[0.97] data-ending-style:opacity-0 dark:border-foreground/12 dark:bg-popover/88";

export const TOAST_ACTION_CLASS =
  "mt-0.5 h-7 shrink-0 cursor-pointer rounded-lg border border-solid border-border bg-card px-2.5 font-sans text-xs font-medium text-foreground shadow-xs transition-colors duration-(--ui-duration-fast) hover:bg-accent focus-visible:outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring";

export const TOAST_CLOSE_CLASS =
  "mt-0.5 inline-flex size-6 shrink-0 cursor-pointer items-center justify-center rounded-lg border-0 bg-transparent text-muted-foreground transition-colors duration-(--ui-duration-fast) hover:bg-accent hover:text-foreground focus-visible:outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring";
export type ToastTone = "default" | "signal" | "success" | "warning" | "destructive";
export type ToastPlacement = "bottom-right" | "bottom-center" | "top-right" | "top-center";

export interface ToastInput {
  /** 通知标题 */
  title: string;
  /** 辅助说明 */
  description?: string;
  /** 语义色调 */
  tone?: ToastTone;
  /** 自定义左侧状态图标 */
  icon?: ReactNode;
  /** 动作按钮文案（如「撤销」）；需与 onAction 同时提供才渲染按钮 */
  actionLabel?: string;
  /** 动作按钮点击回调；未提供时不渲染动作按钮 */
  onAction?: () => void;
  /** 是否显示右侧关闭按钮，默认 true */
  dismissible?: boolean;
  /** 自动关闭时长（毫秒，0 为不自动关闭） */
  timeout?: number;
}

/** Toast 内部生成的默认文案 */
export interface ToastLabels {
  /** 关闭按钮的无障碍名称 */
  close: string;
}

export interface ToastProviderProps {
  children: ReactNode;
  /** 通知停靠位置 */
  placement?: ToastPlacement;
  /** 默认停留时间（毫秒） */
  timeout?: number;
  /** 同时展示的最大数量 */
  limit?: number;
  /** 覆盖默认文案（关闭按钮无障碍名称等） */
  labels?: Partial<ToastLabels>;
  /** 通知视口的附加类名 */
  className?: string;
  /** 通知视口的内联样式 */
  style?: CSSProperties;
}
interface ToastData {
  tone?: ToastTone;
  icon?: ReactNode;
  dismissible?: boolean;
}

type ManagedToast = ReturnType<typeof BaseToast.useToastManager<ToastData>>["toasts"][number];

const TONE_ICON: Record<ToastTone, typeof Info> = {
  default: Info,
  signal: Info,
  success: CheckCircle2,
  warning: AlertTriangle,
  destructive: AlertCircle,
};

const ToastIcon = ({ tone, customIcon }: { tone: ToastTone; customIcon?: ReactNode }) => {
  const Icon = TONE_ICON[tone];
  return (
    <span
      data-slot="toast-icon"
      aria-hidden="true"
      className={cn(
        "mt-0.5 inline-flex size-7 shrink-0 items-center justify-center rounded-lg",
        TOAST_TONE_BADGE_CLASS[tone],
      )}
    >
      {customIcon ?? <Icon className="size-4" />}
    </span>
  );
};

const ToastBody = ({ item }: { item: ManagedToast }) => (
  <BaseToast.Content className="min-w-0 flex-1 pt-0.5">
    {item.title && (
      <BaseToast.Title className="m-0 font-sans text-sm leading-snug font-medium text-foreground">
        {item.title}
      </BaseToast.Title>
    )}
    {item.description && (
      <BaseToast.Description className="m-0 mt-1 text-xs leading-relaxed text-muted-foreground">
        {item.description}
      </BaseToast.Description>
    )}
  </BaseToast.Content>
);

const ToastCard = ({ item, labels }: { item: ManagedToast; labels: ToastLabels }) => {
  const tone = item.data?.tone ?? "default";
  const dismissible = item.data?.dismissible ?? true;

  return (
    <BaseToast.Root toast={item} data-slot="toast" data-tone={tone} className={TOAST_CARD_CLASS}>
      <ToastIcon tone={tone} customIcon={item.data?.icon} />
      <ToastBody item={item} />
      {item.actionProps && (
        <BaseToast.Action data-slot="toast-action" className={TOAST_ACTION_CLASS} />
      )}
      {dismissible && (
        <BaseToast.Close
          data-slot="toast-close"
          aria-label={labels.close}
          aria-hidden={false}
          className={TOAST_CLOSE_CLASS}
        >
          <X aria-hidden="true" className="size-3.5" />
        </BaseToast.Close>
      )}
    </BaseToast.Root>
  );
};

interface ToastListProps {
  placement: ToastPlacement;
  labels: ToastLabels;
  className?: string;
  style?: CSSProperties;
}

const ToastList = ({ placement, labels, className, style }: ToastListProps) => {
  const { toasts } = BaseToast.useToastManager<ToastData>();
  if (toasts.length === 0) return null;
  return (
    <BaseToast.Portal>
      <BaseToast.Viewport
        data-slot="toast-viewport"
        className={cn(
          "fixed z-(--ui-z-toast) flex flex-col gap-2.5 outline-none",
          TOAST_PLACEMENT_CLASS[placement],
          className,
        )}
        style={style}
      >
        {toasts.map((item) => (
          <ToastCard key={item.id} item={item} labels={labels} />
        ))}
      </BaseToast.Viewport>
    </BaseToast.Portal>
  );
};

export const ToastProvider = ({
  children,
  placement = "bottom-right",
  timeout = 4000,
  limit = 4,
  labels,
  className,
  style,
}: ToastProviderProps) => {
  const text = useMemo(() => ({ ...DEFAULT_TOAST_LABELS, ...labels }), [labels]);
  return (
    <BaseToast.Provider timeout={timeout} limit={limit}>
      {children}
      <ToastList placement={placement} labels={text} className={className} style={style} />
    </BaseToast.Provider>
  );
};

export const useToast = () => {
  const manager = BaseToast.useToastManager<ToastData>();
  const { add, close } = manager;

  const toast = useCallback(
    (input: ToastInput) =>
      add({
        title: input.title,
        description: input.description,
        timeout: input.timeout,
        data: {
          tone: input.tone ?? "default",
          icon: input.icon,
          dismissible: input.dismissible ?? true,
        },
        // 未提供 onAction 时不渲染动作按钮，避免点击后无任何效果的伪动作
        actionProps:
          input.actionLabel && input.onAction
            ? { children: input.actionLabel, onClick: input.onAction }
            : undefined,
      }),
    [add],
  );

  return { toast, dismiss: close };
};
