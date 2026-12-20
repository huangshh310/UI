// 本文件由 scripts/generate-registry.mjs 从组件源码生成，请勿手工修改。
"use client";

/** StatCard：带数字滚动动画、正负趋势色标、迷你趋势图槽位与骨架加载态的指标卡片。 */

import { cn } from "@/lib/utils";
import { animate, motion, useReducedMotion } from "motion/react";
import { type ComponentProps, type ReactNode, useEffect, useId, useRef, useState } from "react";

export const scRoot = [
  "group/sc @container/sc relative box-border grid grid-cols-1 min-w-0 w-full gap-2 overflow-hidden rounded-xl bg-card p-4 font-sans text-[13px] text-card-foreground antialiased tabular-nums transition-opacity",
  "shadow-[0_0_0_1px_var(--ui-border),0_1px_2px_rgba(0,0,0,0.04)] dark:shadow-[0_0_0_1px_rgba(255,255,255,0.08),0_2px_8px_rgba(0,0,0,0.4)]",
  "data-[surface=classic]:rounded-2xl data-[surface=classic]:shadow-[0_0_0_1px_var(--ui-border),0_3px_10px_rgba(0,0,0,0.07)]",
  "data-[selected=false]:opacity-55",
].join(" ");

export const scChangePill = [
  "inline-flex items-center gap-0.5 rounded-md px-1.5 py-0.5 text-xs font-medium tabular-nums",
  "group-data-[surface=classic]/sc:bg-transparent group-data-[surface=classic]/sc:px-0",
].join(" ");
export type StatCardSurface = "clean" | "classic";

export type StatCardLayout = "stacked" | "inline";

export interface StatSparklinePoint {
  label: string;
  value: number;
}

export interface StatSparklineProps {
  data: readonly StatSparklinePoint[];
  variant?: "area" | "bar";
  color?: string;
  formatValue?: (n: number) => string;
  activeIndex?: number;
  onActiveIndexChange?: (index: number) => void;
  ariaLabel?: string;
  className?: string;
}

export interface StatCardProps extends Omit<ComponentProps<"article">, "onClick" | "title"> {
  label: string;
  value: number | string;
  format?: (n: number) => string;
  change?: number;
  changeFormat?: (n: number) => string;
  changeLabel?: string;
  lowerIsBetter?: boolean;
  icon?: ReactNode;
  chart?: ReactNode;
  layout?: StatCardLayout;
  footer?: ReactNode;
  loading?: boolean;
  href?: string;
  onClick?: () => void;
  action?: ReactNode;
  selected?: boolean;
  surface?: StatCardSurface;
}
export function defaultStatFormat(n: number): string {
  const abs = Math.abs(n);
  if (abs >= 1_000_000_000) return `${(n / 1_000_000_000).toFixed(2)}B`;
  if (abs >= 1_000_000) return `${(n / 1_000_000).toFixed(1)}M`;
  if (abs >= 10_000) return `${(n / 1000).toFixed(1)}k`;
  return new Intl.NumberFormat("en-US", { maximumFractionDigits: 2 }).format(n);
}

export function defaultChangeFormat(n: number): string {
  const abs = Math.abs(n);
  if (abs === 0) return "0%";
  return `${abs.toFixed(1)}%`;
}

type ChangeSentiment = "positive" | "negative" | "neutral";

export function evaluateChangeSentiment(change: number, lowerIsBetter: boolean): ChangeSentiment {
  if (change === 0) return "neutral";
  const good = lowerIsBetter ? change < 0 : change > 0;
  return good ? "positive" : "negative";
}

export function isSafeStatHref(href?: string): boolean {
  if (!href) return false;
  if (href.startsWith("/") || href.startsWith("#")) return true;
  try {
    const parsed = new URL(href);
    return parsed.protocol === "http:" || parsed.protocol === "https:";
  } catch {
    return false;
  }
}
function useRollingNumber(target: number, reducedMotion: boolean): number {
  const [display, setDisplay] = useState(target);
  const fromRef = useRef(target);

  useEffect(() => {
    const startVal = fromRef.current;
    fromRef.current = target;
    if (reducedMotion || Math.abs(startVal - target) < 1e-6) {
      const id = requestAnimationFrame(() => setDisplay(target));
      return () => cancelAnimationFrame(id);
    }
    const ctrl = animate(startVal, target, {
      duration: 0.48,
      ease: [0.22, 1, 0.36, 1],
      onUpdate: (latest) => setDisplay(latest),
    });
    return () => ctrl.stop();
  }, [target, reducedMotion]);

  return display;
}

function buildAreaPaths(data: readonly StatSparklinePoint[], w: number, h: number) {
  if (data.length === 0) return { line: "", area: "", coords: [] as { x: number; y: number }[] };
  const vals = data.map((d) => d.value);
  const min = Math.min(...vals);
  const max = Math.max(...vals);
  const span = Math.max(1e-6, max - min);
  const coords = data.map((d, i) => ({
    x: data.length === 1 ? w / 2 : (i / (data.length - 1)) * w,
    y: 5 + (1 - (d.value - min) / span) * (h - 10),
  }));
  const line = coords
    .map((c, i) => `${i === 0 ? "M" : "L"}${c.x.toFixed(1)},${c.y.toFixed(1)}`)
    .join(" ");
  return { line, area: `${line} L${w},${h} L0,${h} Z`, coords };
}

const BarSparkline = ({
  data,
  color,
  activeIdx,
  reducedMotion,
  onHover,
}: {
  data: readonly StatSparklinePoint[];
  color: string;
  activeIdx: number;
  reducedMotion: boolean;
  onHover: (idx: number) => void;
}) => {
  const max = Math.max(1e-6, ...data.map((d) => d.value));
  const dense = data.length > 12;
  return (
    <div className={cn("flex h-10 w-full items-end", dense ? "gap-[2px]" : "gap-1")}>
      {data.map((pt, idx) => (
        <motion.span
          key={`${data.length}-${pt.label}-${idx}`}
          initial={reducedMotion ? false : { scaleY: 0 }}
          animate={{ scaleY: 1 }}
          transition={
            reducedMotion
              ? { duration: 0 }
              : { duration: 0.45, delay: Math.min(0.35, idx * 0.015), ease: [0.22, 1, 0.36, 1] }
          }
          onMouseEnter={() => onHover(idx)}
          style={{
            height: `${Math.max(14, (pt.value / max) * 100)}%`,
            backgroundColor: color,
            transformOrigin: "bottom",
            opacity: activeIdx >= 0 && activeIdx !== idx ? 0.32 : 1,
          }}
          className={cn("flex-1 transition-opacity", dense ? "rounded-[1.5px]" : "rounded-[3px]")}
        />
      ))}
    </div>
  );
};

const AreaSparklinePaths = ({
  area,
  line,
  color,
  gradId,
  animKey,
  reducedMotion,
}: {
  area: string;
  line: string;
  color: string;
  gradId: string;
  animKey: string;
  reducedMotion: boolean;
}) => (
  <>
    {area && (
      <motion.path
        key={`area-${animKey}`}
        d={area}
        fill={`url(#${gradId})`}
        initial={reducedMotion ? false : { opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={reducedMotion ? { duration: 0 } : { duration: 0.45 }}
      />
    )}
    {line && (
      <motion.path
        key={`line-${animKey}`}
        d={line}
        fill="none"
        stroke={color}
        strokeWidth="1.6"
        strokeLinecap="round"
        strokeLinejoin="round"
        initial={reducedMotion ? false : { pathLength: 0 }}
        animate={{ pathLength: 1 }}
        transition={reducedMotion ? { duration: 0 } : { duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
      />
    )}
  </>
);

const AreaSparklineHoverOverlay = ({
  coords,
  dot,
  color,
  hitW,
  onHover,
}: {
  coords: { x: number; y: number }[];
  dot?: { x: number; y: number };
  color: string;
  hitW: number;
  onHover: (idx: number) => void;
}) => (
  <>
    {dot && (
      <g>
        <line
          x1={dot.x}
          y1={0}
          x2={dot.x}
          y2={40}
          stroke={color}
          strokeOpacity="0.35"
          strokeDasharray="2 2"
        />
        <circle
          cx={dot.x}
          cy={dot.y}
          r="3.5"
          fill={color}
          stroke="var(--ui-card)"
          strokeWidth="1.5"
        />
      </g>
    )}
    {coords.map((c, idx) => (
      <rect
        key={idx}
        x={c.x - hitW / 2}
        y={0}
        width={hitW}
        height={40}
        fill="transparent"
        onMouseEnter={() => onHover(idx)}
      />
    ))}
  </>
);

interface AreaSvgProps {
  data: readonly StatSparklinePoint[];
  color: string;
  activeIdx: number;
  gradId: string;
  reducedMotion: boolean;
  onHover: (idx: number) => void;
}

const AreaSparklineSvg = ({
  data,
  color,
  activeIdx,
  gradId,
  reducedMotion,
  onHover,
}: AreaSvgProps) => {
  const { line, area, coords } = buildAreaPaths(data, 200, 40);
  const dot = activeIdx >= 0 ? coords[activeIdx] : undefined;
  const hitW = coords.length > 0 ? 200 / coords.length : 200;
  return (
    <svg
      viewBox="0 0 200 40"
      preserveAspectRatio="none"
      className="block h-10 w-full overflow-visible"
      aria-hidden="true"
    >
      <defs>
        <linearGradient id={gradId} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={color} stopOpacity="0.18" />
          <stop offset="100%" stopColor={color} stopOpacity="0" />
        </linearGradient>
      </defs>
      <AreaSparklinePaths
        area={area}
        line={line}
        color={color}
        gradId={gradId}
        animKey={`${data.length}-${data[0]?.value}`}
        reducedMotion={reducedMotion}
      />
      <AreaSparklineHoverOverlay
        coords={coords}
        dot={dot}
        color={color}
        hitW={hitW}
        onHover={onHover}
      />
    </svg>
  );
};

function resolveSparklineIdx(
  activeIndex: number | undefined,
  innerIdx: number,
  len: number,
): number {
  const idx = activeIndex ?? innerIdx;
  return idx >= 0 && len > 0 ? Math.min(len - 1, idx) : -1;
}

export function StatSparkline({
  data,
  variant = "area",
  color = "var(--ui-trail)",
  formatValue = defaultStatFormat,
  activeIndex,
  onActiveIndexChange,
  ariaLabel = "趋势迷你图",
  className,
}: StatSparklineProps) {
  const gradId = `sc-grad-${useId()}`;
  const reducedMotion = Boolean(useReducedMotion());
  const [innerIdx, setInnerIdx] = useState(-1);
  const clampedIdx = resolveSparklineIdx(activeIndex, innerIdx, data.length);
  const active = clampedIdx >= 0 ? data[clampedIdx] : undefined;
  const setHover = (next: number) => {
    if (activeIndex === undefined) setInnerIdx(next);
    onActiveIndexChange?.(next);
  };

  return (
    <figure aria-label={ariaLabel} className={cn("relative m-0 w-full", className)}>
      <div onMouseLeave={() => setHover(-1)}>
        {variant === "bar" ? (
          <BarSparkline
            data={data}
            color={color}
            activeIdx={clampedIdx}
            reducedMotion={reducedMotion}
            onHover={setHover}
          />
        ) : (
          <AreaSparklineSvg
            data={data}
            color={color}
            activeIdx={clampedIdx}
            gradId={gradId}
            reducedMotion={reducedMotion}
            onHover={setHover}
          />
        )}
      </div>
      {active && (
        <figcaption className="pointer-events-none absolute -top-6 right-0 z-10 rounded-md bg-foreground px-1.5 py-0.5 text-[11px] font-medium text-background shadow-sm">
          {formatValue(active.value)} · {active.label}
        </figcaption>
      )}
    </figure>
  );
}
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
