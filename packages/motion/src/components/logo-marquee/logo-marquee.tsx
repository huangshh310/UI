import { DataState, resolveDataStatus, useAdaptedData } from "@matt-ui/ui/data-state";
import { cn } from "@matt-ui/utils";
import { type ComponentProps, type CSSProperties, useMemo, useSyncExternalStore } from "react";
import { DEFAULT_LOGO_MARQUEE_LABELS, splitLogosIntoRows } from "./logo-marquee.a-model.js";
import { MarqueeRow } from "./logo-marquee.d-row.js";
import type {
  LogoMarqueeBaseProps,
  LogoMarqueeData,
  LogoMarqueeProps,
  MarqueeLogo,
} from "./logo-marquee.types.js";
import {
  logoMarqueeCaptionClass,
  logoMarqueeRootClass,
  logoMarqueeRowsClass,
} from "./logo-marquee.variants.js";

const EMPTY_LOGOS: readonly MarqueeLogo[] = [];

const subscribeReducedMotion = (onChange: () => void): (() => void) => {
  if (typeof window === "undefined" || typeof window.matchMedia !== "function") {
    return () => undefined;
  }
  const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
  mq.addEventListener("change", onChange);
  return () => mq.removeEventListener("change", onChange);
};

const readReducedMotion = (): boolean => {
  if (typeof window === "undefined" || typeof window.matchMedia !== "function") return false;
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
};

const usePrefersReducedMotion = (): boolean =>
  useSyncExternalStore(subscribeReducedMotion, readReducedMotion, () => false);

const resolveRowDirection = (direction: "left" | "right", rowIndex: number): 1 | -1 => {
  const first: 1 | -1 = direction === "right" ? -1 : 1;
  return rowIndex % 2 === 0 ? first : first === 1 ? -1 : 1;
};

const resolveSafeGap = (gap?: number): number =>
  typeof gap === "number" && Number.isFinite(gap) && gap >= 0 ? gap : 56;

const resolveMarqueeConfig = (props: LogoMarqueeBaseProps) => ({
  variant: props.variant ?? "clean",
  speed: props.speed ?? 40,
  direction: props.direction ?? "left",
  rows: props.rows ?? 1,
  gap: resolveSafeGap(props.gap),
  pauseOnHover: props.pauseOnHover ?? true,
  grayscale: props.grayscale ?? true,
  labels: props.labels ?? "none",
});

const pickSectionAttrs = (
  props: LogoMarqueeProps<unknown>,
): Omit<ComponentProps<"section">, "title"> => {
  const {
    data: _d,
    adapter: _a,
    status: _st,
    error: _e,
    onRetry: _r,
    loadingState: _ls,
    emptyState: _es,
    errorState: _ers,
    variant: _v,
    caption: _c,
    logos: _lg,
    speed: _sp,
    direction: _dr,
    rows: _rw,
    gap: _gp,
    pauseOnHover: _ph,
    grayscale: _gs,
    labels: _lb,
    label: _la,
    stateLabels: _sl,
    onLogoClick: _oc,
    className: _cn,
    style: _sy,
    ...rest
  } = props;
  return rest;
};

export function LogoMarquee<TSource = LogoMarqueeData>(props: LogoMarqueeProps<TSource>) {
  const cfg = resolveMarqueeConfig(props);
  const adapted = useAdaptedData<LogoMarqueeData, TSource>(props);
  const logos = props.logos ?? adapted?.logos ?? EMPTY_LOGOS;
  const caption = props.caption ?? adapted?.caption;
  const reducedMotion = usePrefersReducedMotion();
  const mergedLabels = useMemo(
    () => ({ ...DEFAULT_LOGO_MARQUEE_LABELS, ...props.stateLabels }),
    [props.stateLabels],
  );
  const rowGroups = useMemo(() => splitLogosIntoRows(logos, cfg.rows), [logos, cfg.rows]);
  return (
    <section
      aria-label={props.label ?? mergedLabels.regionLabel}
      style={{ "--lm-gap": `${cfg.gap}px`, ...props.style } as CSSProperties}
      className={cn(logoMarqueeRootClass(cfg.variant), props.className)}
      {...pickSectionAttrs(props as LogoMarqueeProps<unknown>)}
    >
      <DataState
        status={resolveDataStatus(props.status, logos.length === 0)}
        error={props.error}
        onRetry={props.onRetry}
        loadingState={props.loadingState}
        emptyState={props.emptyState}
        errorState={props.errorState}
        labels={mergedLabels}
        skeletonRows={cfg.rows}
        className="w-full"
      >
        {caption ? <p className={logoMarqueeCaptionClass(cfg.variant)}>{caption}</p> : null}
        <div className={logoMarqueeRowsClass(cfg.variant)}>
          {rowGroups.map((items, rowIndex) => (
            <MarqueeRow
              key={rowIndex}
              rowIndex={rowIndex}
              items={items}
              dirSign={resolveRowDirection(cfg.direction, rowIndex)}
              reducedMotion={reducedMotion}
              rowAriaLabel={mergedLabels.rowLabel(rowIndex)}
              onLogoClick={props.onLogoClick}
              {...cfg}
            />
          ))}
        </div>
      </DataState>
    </section>
  );
}
