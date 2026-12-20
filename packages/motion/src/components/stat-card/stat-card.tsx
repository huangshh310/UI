"use client";

/** StatCard：带数字滚动动画、正负趋势色标、迷你趋势图槽位与骨架加载态的指标卡片。 */
import { cn } from "@matt-ui/utils";
import { useReducedMotion } from "motion/react";
import {
  defaultChangeFormat,
  defaultStatFormat,
  evaluateChangeSentiment,
  isSafeStatHref,
  type ChangeSentiment,
} from "./stat-card.model.js";
import { useRollingNumber } from "./stat-card.parts.js";
import type { StatCardProps } from "./stat-card.types.js";
import { scChangePill, scRoot } from "./stat-card.variants.js";

const SENTIMENT_CLASSES: Record<ChangeSentiment, string> = {
  positive: "bg-success/14 text-success dark:bg-success/18",
  negative: "bg-destructive/12 text-destructive",
  neutral: "bg-muted text-muted-foreground",
};

function stripStatCardProps(props: StatCardProps) {
  const {
    label: _l,
    value: _v,
    format: _f,
    change: _ch,
    changeFormat: _cf,
    changeLabel: _cl,
    lowerIsBetter: _lb,
    icon: _i,
    chart: _ct,
    layout: _ly,
    footer: _ft,
    loading: _ld,
    href: _hr,
    onClick: _oc,
    action: _ac,
    selected: _sl,
    surface: _sf,
    className: _c,
    ...rest
  } = props;
  return rest;
}

const ChangeRow = ({
  change,
  changeFormat,
  changeLabel,
  lowerIsBetter,
}: {
  change?: number;
  changeFormat: (n: number) => string;
  changeLabel?: string;
  lowerIsBetter: boolean;
}) => {
  if (change === undefined && !changeLabel) return null;
  const sentiment =
    change !== undefined ? evaluateChangeSentiment(change, lowerIsBetter) : "neutral";
  const arrow = change && change !== 0 ? (change > 0 ? "▲ " : "▼ ") : "";

  return (
    <div className="flex flex-wrap items-center gap-1.5">
      {change !== undefined && (
        <span
          data-slot="stat-card-change"
          data-sentiment={sentiment}
          className={cn(scChangePill, SENTIMENT_CLASSES[sentiment])}
        >
          {arrow}
          {changeFormat(change)}
        </span>
      )}
      {changeLabel && <span className="text-xs text-muted-foreground">{changeLabel}</span>}
    </div>
  );
};

const StatCardBody = ({
  props,
  formattedValue,
}: {
  props: StatCardProps;
  formattedValue: string;
}) => {
  if (props.loading) {
    return (
      <div className="grid gap-2.5" aria-busy="true">
        <span className="h-7 w-24 animate-pulse rounded-md bg-muted motion-reduce:animate-none" />
        <span className="h-4 w-32 animate-pulse rounded-md bg-muted motion-reduce:animate-none" />
        <span className="h-10 w-full animate-pulse rounded-md bg-muted motion-reduce:animate-none" />
      </div>
    );
  }
  const isInline = props.layout === "inline";
  return (
    <div
      className={cn(
        "grid min-w-0 gap-3",
        isInline ? "grid-cols-[minmax(0,1fr)_7.5rem] items-end" : "grid-cols-1",
      )}
    >
      <div className="grid min-w-0 gap-1.5">
        <p
          data-slot="stat-card-value"
          className="m-0 truncate text-2xl leading-none font-semibold tracking-tight text-foreground group-data-[surface=classic]/sc:text-[28px]"
        >
          {formattedValue}
        </p>
        <ChangeRow
          change={props.change}
          changeFormat={props.changeFormat ?? defaultChangeFormat}
          changeLabel={props.changeLabel}
          lowerIsBetter={props.lowerIsBetter ?? false}
        />
      </div>
      {props.chart && <div className="min-w-0">{props.chart}</div>}
    </div>
  );
};

const StatHitOverlay = ({
  label,
  href,
  onClick,
}: {
  label: string;
  href?: string;
  onClick?: () => void;
}) => {
  if (href) {
    return (
      <a
        href={href}
        aria-label={label}
        className="absolute inset-0 rounded-[inherit] focus-visible:outline-2 focus-visible:outline-ring"
      />
    );
  }
  if (onClick) {
    return (
      <button
        type="button"
        aria-label={label}
        onClick={onClick}
        className="absolute inset-0 cursor-pointer border-0 bg-transparent rounded-[inherit] focus-visible:outline-2 focus-visible:outline-ring"
      />
    );
  }
  return null;
};

const StatCardHeader = ({
  icon,
  label,
  action,
}: {
  icon?: StatCardProps["icon"];
  label: string;
  action?: StatCardProps["action"];
}) => (
  <div className="flex items-center justify-between gap-2">
    <div className="flex min-w-0 items-center gap-1.5 text-muted-foreground">
      {icon && (
        <span
          className="inline-flex size-4 shrink-0 items-center justify-center"
          aria-hidden="true"
        >
          {icon}
        </span>
      )}
      <p className="m-0 truncate text-xs font-medium">{label}</p>
    </div>
    {action && <div className="relative z-10 shrink-0">{action}</div>}
  </div>
);

export function StatCard(props: StatCardProps) {
  const reducedMotion = Boolean(useReducedMotion());
  const isNumeric = typeof props.value === "number";
  const rolled = useRollingNumber(isNumeric ? (props.value as number) : 0, reducedMotion);
  const formattedValue = isNumeric
    ? (props.format ?? defaultStatFormat)(rolled)
    : String(props.value);
  const safeHref = isSafeStatHref(props.href) ? props.href : undefined;
  const selectedAttr = props.selected === undefined ? undefined : String(props.selected);

  return (
    <article
      aria-label={props.label}
      data-slot="stat-card"
      data-surface={props.surface ?? "clean"}
      data-selected={selectedAttr}
      className={cn(
        scRoot,
        Boolean(safeHref || props.onClick) && "cursor-pointer hover:bg-muted/20",
        props.className,
      )}
      {...stripStatCardProps(props)}
    >
      <StatCardHeader icon={props.icon} label={props.label} action={props.action} />
      <StatCardBody props={props} formattedValue={formattedValue} />
      {props.footer && (
        <div className="border-t border-border/70 pt-2 text-xs text-muted-foreground">
          {props.footer}
        </div>
      )}
      <StatHitOverlay label={props.label} href={safeHref} onClick={props.onClick} />
    </article>
  );
}
