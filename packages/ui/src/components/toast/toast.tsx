"use client";

/**
 * Toast：磨砂悬浮堆叠通知系统与 useToast 钩子，支持多方位停靠与无障碍实时播报。
 */
import { Toast as BaseToast } from "@base-ui/react/toast";
import { cn } from "@matt-ui/utils";
import { AlertCircle, AlertTriangle, CheckCircle2, Info, X } from "lucide-react";
import { useCallback, useMemo, type CSSProperties, type ReactNode } from "react";
import type {
  ToastInput,
  ToastLabels,
  ToastPlacement,
  ToastProviderProps,
  ToastTone,
} from "./toast.types.js";
import {
  DEFAULT_TOAST_LABELS,
  TOAST_ACTION_CLASS,
  TOAST_CARD_CLASS,
  TOAST_CLOSE_CLASS,
  TOAST_PLACEMENT_CLASS,
  TOAST_TONE_BADGE_CLASS,
} from "./toast.variants.js";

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
