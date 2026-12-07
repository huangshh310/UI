// 本文件由 scripts/generate-registry.mjs 从组件源码生成，请勿手工修改。
"use client";

import { cn } from "@/lib/utils";
import { cva } from "class-variance-authority";
import { AlertCircle, AlertTriangle, CheckCircle2, Info, X } from "lucide-react";
import { type ReactNode, useState } from "react";

export const alertVariants = cva(
  "relative flex items-start gap-3 border border-solid px-4 py-3.5 text-sm transition-colors duration-(--ui-duration-fast)",
  {
    variants: {
      appearance: {
        soft: "rounded-xl shadow-xs",
        accent:
          "rounded-xl border-border/90 bg-card text-foreground shadow-xs [&_[data-slot=alert-icon]]:mt-0 [&_[data-slot=alert-icon]]:rounded-lg [&_[data-slot=alert-icon]]:p-1.5",
        solid: "rounded-xl shadow-sm [&_[data-slot=alert-icon]]:text-current",
        banner: "rounded-none border-x-0 border-y py-3 shadow-none",
      },
      variant: {
        neutral: "",
        info: "",
        success: "",
        warning: "",
        destructive: "",
      },
    },
    compoundVariants: [
      // soft 与 banner 共用低饱和语义底色
      {
        appearance: ["soft", "banner"],
        variant: "neutral",
        class:
          "border-border bg-card text-foreground [&_[data-slot=alert-icon]]:text-muted-foreground",
      },
      {
        appearance: ["soft", "banner"],
        variant: "info",
        class:
          "border-transparent bg-signal/8 text-foreground [&_[data-slot=alert-icon]]:text-info dark:bg-signal/16",
      },
      {
        appearance: ["soft", "banner"],
        variant: "success",
        class:
          "border-transparent bg-success/10 text-foreground [&_[data-slot=alert-icon]]:text-success dark:bg-success/14",
      },
      {
        appearance: ["soft", "banner"],
        variant: "warning",
        class:
          "border-transparent bg-warning/12 text-foreground [&_[data-slot=alert-icon]]:text-warning dark:bg-warning/15",
      },
      {
        appearance: ["soft", "banner"],
        variant: "destructive",
        class:
          "border-transparent bg-destructive/8 text-foreground [&_[data-slot=alert-icon]]:text-destructive dark:bg-destructive/14",
      },
      // accent：干净卡片底配小型语义图标底衬
      {
        appearance: "accent",
        variant: "neutral",
        class:
          "[&_[data-slot=alert-icon]]:bg-secondary [&_[data-slot=alert-icon]]:text-foreground/75",
      },
      {
        appearance: "accent",
        variant: "info",
        class:
          "[&_[data-slot=alert-icon]]:bg-signal/10 dark:[&_[data-slot=alert-icon]]:bg-signal/18 [&_[data-slot=alert-icon]]:text-info",
      },
      {
        appearance: "accent",
        variant: "success",
        class:
          "[&_[data-slot=alert-icon]]:bg-success/10 dark:[&_[data-slot=alert-icon]]:bg-success/16 [&_[data-slot=alert-icon]]:text-success",
      },
      {
        appearance: "accent",
        variant: "warning",
        class:
          "[&_[data-slot=alert-icon]]:bg-warning/12 dark:[&_[data-slot=alert-icon]]:bg-warning/16 [&_[data-slot=alert-icon]]:text-warning",
      },
      {
        appearance: "accent",
        variant: "destructive",
        class:
          "[&_[data-slot=alert-icon]]:bg-destructive/10 dark:[&_[data-slot=alert-icon]]:bg-destructive/16 [&_[data-slot=alert-icon]]:text-destructive",
      },
      // solid：实色高强调，双主题满足 WCAG AA 对比度
      {
        appearance: "solid",
        variant: "neutral",
        class: "border-primary bg-primary text-primary-foreground",
      },
      {
        appearance: "solid",
        variant: "info",
        class: "border-signal bg-signal text-signal-foreground",
      },
      {
        appearance: "solid",
        variant: "success",
        class: "border-success bg-success text-success-foreground",
      },
      {
        appearance: "solid",
        variant: "warning",
        class: "border-warning bg-warning text-warning-foreground",
      },
      {
        appearance: "solid",
        variant: "destructive",
        class: "border-destructive bg-destructive text-destructive-foreground",
      },
    ],
    defaultVariants: {
      appearance: "soft",
      variant: "info",
    },
  },
);
export type AlertVariant = "neutral" | "info" | "success" | "warning" | "destructive";
export type AlertAppearance = "soft" | "accent" | "solid" | "banner";

export interface AlertProps {
  /** 语义级别 */
  variant?: AlertVariant;
  /** 视觉呈现形态：柔和底色 / 图标强调 / 实色高强调 / 通栏横幅 */
  appearance?: AlertAppearance;
  /** 提示标题 */
  title: string;
  /** 详细说明 */
  description?: ReactNode;
  /** 自定义左侧图标，省略时按 variant 匹配默认图标 */
  icon?: ReactNode;
  /** 右侧操作按钮槽 */
  action?: ReactNode;
  /** 受控显隐状态 */
  open?: boolean;
  /** 显隐状态变化回调 */
  onOpenChange?: (open: boolean) => void;
  /** 是否允许关闭（传入 onDismiss 时默认自动开启） */
  dismissible?: boolean;
  /** 关闭回调 */
  onDismiss?: () => void;
  /** 自定义容器类名 */
  className?: string;
}
const DEFAULT_ICON: Record<AlertVariant, typeof Info> = {
  neutral: Info,
  info: Info,
  success: CheckCircle2,
  warning: AlertTriangle,
  destructive: AlertCircle,
};

const AlertBody = ({
  title,
  description,
  isSolid,
}: {
  title: string;
  description?: ReactNode;
  isSolid: boolean;
}) => (
  <div className="min-w-0 flex-1">
    <p
      className={cn(
        "m-0 font-sans text-sm leading-snug font-medium",
        isSolid ? "text-current" : "text-foreground",
      )}
    >
      {title}
    </p>
    {description && (
      <div
        data-slot="alert-description"
        className={cn(
          "mt-1 text-xs leading-relaxed",
          isSolid ? "text-current opacity-95" : "text-muted-foreground",
        )}
      >
        {description}
      </div>
    )}
  </div>
);

const AlertDismissButton = ({ isSolid, onClick }: { isSolid: boolean; onClick: () => void }) => (
  <button
    type="button"
    aria-label="关闭提示"
    onClick={onClick}
    className={cn(
      "inline-flex size-6 shrink-0 cursor-pointer items-center justify-center rounded-lg border-0 bg-transparent transition-colors outline-none focus-visible:ring-2 focus-visible:ring-ring",
      isSolid
        ? "text-current opacity-85 hover:bg-current/15 hover:opacity-100"
        : "text-muted-foreground hover:bg-accent hover:text-foreground",
    )}
  >
    <X aria-hidden="true" className="size-3.5" />
  </button>
);

const resolveAlertMeta = (props: AlertProps) => {
  const variant = props.variant ?? "info";
  const appearance = props.appearance ?? "soft";
  return {
    variant,
    appearance,
    isUrgent: variant === "destructive" || variant === "warning",
    isSolid: appearance === "solid",
    showDismiss: props.dismissible ?? Boolean(props.onDismiss || props.onOpenChange),
  };
};

export const Alert = (props: AlertProps) => {
  const meta = resolveAlertMeta(props);
  const [dismissed, setDismissed] = useState(false);
  if (props.open !== undefined ? !props.open : dismissed) return null;

  const Icon = DEFAULT_ICON[meta.variant];

  return (
    <div
      data-slot="alert"
      data-variant={meta.variant}
      data-appearance={meta.appearance}
      role={meta.isUrgent ? "alert" : undefined}
      className={cn(
        alertVariants({ appearance: meta.appearance, variant: meta.variant }),
        props.className,
      )}
    >
      <span
        data-slot="alert-icon"
        aria-hidden="true"
        className="mt-0.5 inline-flex shrink-0 items-center text-muted-foreground"
      >
        {props.icon ?? <Icon className="size-4" />}
      </span>
      <AlertBody title={props.title} description={props.description} isSolid={meta.isSolid} />
      {props.action && <div className="shrink-0 self-center">{props.action}</div>}
      {meta.showDismiss && (
        <AlertDismissButton
          isSolid={meta.isSolid}
          onClick={() => {
            if (props.open === undefined) setDismissed(true);
            props.onOpenChange?.(false);
            props.onDismiss?.();
          }}
        />
      )}
    </div>
  );
};
