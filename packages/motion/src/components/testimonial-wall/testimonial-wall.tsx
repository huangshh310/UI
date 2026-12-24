import { DataState, resolveDataStatus, useAdaptedData } from "@matt-ui/ui/data-state";
import { cn } from "@matt-ui/utils";
import {
  type ComponentProps,
  type CSSProperties,
  type RefObject,
  useEffect,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";
import {
  DEFAULT_TESTIMONIAL_LABELS,
  resolveActiveColumnCount,
  splitIntoWallColumns,
  wallMaskStyle,
} from "./testimonial-wall.a-model.js";
import { TestimonialColumn } from "./testimonial-wall.d-column.js";
import type {
  TestimonialItem,
  TestimonialWallData,
  TestimonialWallProps,
  TestimonialWallStyleVariant,
  TestimonialWallTextLabels,
} from "./testimonial-wall.types.js";
import {
  wallEyebrowClass,
  wallGridClass,
  wallRootClass,
  wallTitleClass,
} from "./testimonial-wall.variants.js";

const EMPTY_ITEMS: readonly TestimonialItem[] = [];

const subscribeReduced = (onChange: () => void): (() => void) => {
  if (typeof window === "undefined" || typeof window.matchMedia !== "function") {
    return () => undefined;
  }
  const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
  mq.addEventListener("change", onChange);
  return () => mq.removeEventListener("change", onChange);
};

const readReduced = (): boolean => {
  if (typeof window === "undefined" || typeof window.matchMedia !== "function") return false;
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
};

const usePrefersReducedMotion = (): boolean =>
  useSyncExternalStore(subscribeReduced, readReduced, () => false);

const pickSectionAttrs = (
  props: TestimonialWallProps<unknown>,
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
    eyebrow: _eb,
    title: _t,
    items: _it,
    columns: _cl,
    speed: _sp,
    height: _h,
    pauseOnHover: _ph,
    label: _la,
    textLabels: _tl,
    onSelectItem: _os,
    className: _cn,
    style: _sy,
    ...rest
  } = props;
  return rest;
};

function useMeasuredWidth(ref: RefObject<HTMLDivElement | null>): number {
  const [width, setWidth] = useState(0);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const update = () => setWidth(el.clientWidth);
    update();
    if (typeof ResizeObserver === "undefined") return;
    const ro = new ResizeObserver(update);
    ro.observe(el);
    return () => ro.disconnect();
  }, [ref]);
  return width;
}

function WallHeader({
  eyebrow,
  title,
  variant,
}: {
  eyebrow?: TestimonialWallProps["eyebrow"];
  title?: TestimonialWallProps["title"];
  variant: TestimonialWallStyleVariant;
}) {
  if (!eyebrow && !title) return null;
  return (
    <header className="mb-6 flex flex-col items-center">
      {eyebrow ? <p className={wallEyebrowClass(variant)}>{eyebrow}</p> : null}
      {title ? <h2 className={wallTitleClass(variant)}>{title}</h2> : null}
    </header>
  );
}

const resolveWallOptions = <TSource,>(props: TestimonialWallProps<TSource>) => ({
  variant: props.variant ?? "clean",
  maxColumns: props.columns ?? 3,
  speed: props.speed ?? 28,
  pauseOnHover: props.pauseOnHover ?? true,
});

const resolveWallContent = <TSource,>(
  props: TestimonialWallProps<TSource>,
  adapted: TestimonialWallData | undefined,
) => ({
  items: props.items ?? adapted?.items ?? EMPTY_ITEMS,
  eyebrow: props.eyebrow ?? adapted?.eyebrow,
  title: props.title ?? adapted?.title,
});

const buildWallStyle = (
  height: number | undefined,
  variant: TestimonialWallStyleVariant,
  reducedMotion: boolean,
): CSSProperties =>
  ({
    ...(height ? { "--tw-height": `${height}px` } : undefined),
    height: reducedMotion ? "auto" : "var(--tw-height, 580px)",
    ...wallMaskStyle(variant, reducedMotion),
  }) as CSSProperties;

function WallColumnsGrid({
  items,
  height,
  maxColumns,
  variant,
  speed,
  pauseOnHover,
  reducedMotion,
  labels,
  onSelectItem,
}: {
  items: readonly TestimonialItem[];
  height?: number;
  maxColumns: 1 | 2 | 3;
  variant: TestimonialWallStyleVariant;
  speed: number;
  pauseOnHover: boolean;
  reducedMotion: boolean;
  labels: TestimonialWallTextLabels;
  onSelectItem?: (item: TestimonialItem, index: number) => void;
}) {
  const wallRef = useRef<HTMLDivElement | null>(null);
  const wallWidth = useMeasuredWidth(wallRef);
  const [anyDragging, setAnyDragging] = useState(false);
  const colCount = resolveActiveColumnCount(wallWidth, maxColumns, items.length);
  const columnGroups = useMemo(() => splitIntoWallColumns(items, colCount), [items, colCount]);

  return (
    <div
      ref={wallRef}
      style={buildWallStyle(height, variant, reducedMotion)}
      className={wallGridClass(colCount, variant, anyDragging)}
    >
      {columnGroups.map((entries, colIndex) => (
        <TestimonialColumn
          key={colIndex}
          colIndex={colIndex}
          entries={entries}
          speed={speed}
          pauseOnHover={pauseOnHover}
          variant={variant}
          reducedMotion={reducedMotion}
          labels={labels}
          onDraggingChange={setAnyDragging}
          onSelectItem={onSelectItem}
        />
      ))}
    </div>
  );
}

export function TestimonialWall<TSource = TestimonialWallData>(
  props: TestimonialWallProps<TSource>,
) {
  const adapted = useAdaptedData<TestimonialWallData, TSource>(props);
  const opts = resolveWallOptions(props);
  const content = resolveWallContent(props, adapted);
  const reducedMotion = usePrefersReducedMotion();
  const labels = useMemo(
    () => ({ ...DEFAULT_TESTIMONIAL_LABELS, ...props.textLabels }),
    [props.textLabels],
  );

  return (
    <section
      aria-label={props.label ?? labels.regionLabel}
      data-static={reducedMotion ? "true" : undefined}
      style={props.style}
      className={cn(wallRootClass(), props.className)}
      {...pickSectionAttrs(props as TestimonialWallProps<unknown>)}
    >
      <DataState
        status={resolveDataStatus(props.status, content.items.length === 0)}
        error={props.error}
        onRetry={props.onRetry}
        loadingState={props.loadingState}
        emptyState={props.emptyState}
        errorState={props.errorState}
        labels={labels}
        skeletonRows={3}
        className="flex w-full flex-col items-center"
      >
        <WallHeader eyebrow={content.eyebrow} title={content.title} variant={opts.variant} />
        <WallColumnsGrid
          items={content.items}
          height={props.height}
          maxColumns={opts.maxColumns}
          variant={opts.variant}
          speed={opts.speed}
          pauseOnHover={opts.pauseOnHover}
          reducedMotion={reducedMotion}
          labels={labels}
          onSelectItem={props.onSelectItem}
        />
      </DataState>
    </section>
  );
}
