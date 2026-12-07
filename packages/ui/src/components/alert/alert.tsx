"use client";

import { cn } from "@matt-ui/utils";
import { AlertCircle, AlertTriangle, CheckCircle2, Info, X } from "lucide-react";
import type { ReactNode } from "react";
import { useState } from "react";
import type { AlertProps, AlertVariant } from "./alert.types.js";
import { alertVariants } from "./alert.variants.js";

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
