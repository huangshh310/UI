"use client";

import { DataState, resolveDataStatus, useAdaptedData } from "@matt-ui/ui/data-state";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { useReducedMotion } from "motion/react";
import {
  type ComponentProps,
  type KeyboardEvent,
  type ReactNode,
  useCallback,
  useId,
  useMemo,
  useState,
} from "react";
import {
  buildVisibleGallerySlots,
  DEFAULT_AGENT_GALLERY_LABELS,
  resolveDefaultGalleryIndex,
  wrapGalleryIndex,
} from "./agent-gallery.a-model.js";
import { AgentGalleryPanel } from "./agent-gallery.c-panel.js";
import type {
  AgentGalleryData,
  AgentGalleryLabels,
  AgentGalleryProps,
  AgentGallerySurface,
  GalleryItem,
} from "./agent-gallery.types.js";
import {
  agcCaptionClass,
  agcFooterClass,
  agcHeaderClass,
  agcNavBtnClass,
  agcRootClass,
  agcStageClass,
  agcSubtitleClass,
  agcTitleClass,
} from "./agent-gallery.variants.js";

const EMPTY_GALLERY_ITEMS: readonly GalleryItem[] = [];

const pickAgcSectionAttrs = (
  props: AgentGalleryProps<unknown>,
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
    surface: _sf,
    title: _t,
    subtitle: _sub,
    items: _it,
    activeIndex: _ai,
    defaultIndex: _di,
    onIndexChange: _oic,
    label: _la,
    labels: _lb,
    className: _cn,
    ...rest
  } = props;
  return rest;
};

interface AgcHeaderProps {
  title?: ReactNode;
  subtitle?: ReactNode;
  surface: AgentGallerySurface;
}

function AgcHeader({ title, subtitle, surface }: AgcHeaderProps) {
  if (!title && !subtitle) return null;
  return (
    <header data-slot="agent-gallery-header" className={agcHeaderClass()}>
      {title ? <h2 className={agcTitleClass(surface)}>{title}</h2> : null}
      {subtitle ? <p className={agcSubtitleClass()}>{subtitle}</p> : null}
    </header>
  );
}

interface AgcFooterProps {
  item: GalleryItem;
  surface: AgentGallerySurface;
  labels: AgentGalleryLabels;
  onPrev: () => void;
  onNext: () => void;
}

function AgcFooter({ item, surface, labels, onPrev, onNext }: AgcFooterProps) {
  return (
    <div data-slot="agent-gallery-footer" className={agcFooterClass()}>
      <p className={agcCaptionClass()}>
        <strong className="font-semibold text-foreground">{item.name}。</strong> {item.description}
      </p>
      <div className="flex shrink-0 items-center gap-1.5">
        <button
          type="button"
          aria-label={labels.previousLabel}
          onClick={onPrev}
          className={agcNavBtnClass(surface)}
        >
          <ChevronLeft size={16} strokeWidth={1.8} aria-hidden="true" />
        </button>
        <button
          type="button"
          aria-label={labels.nextLabel}
          onClick={onNext}
          className={agcNavBtnClass(surface)}
        >
          <ChevronRight size={16} strokeWidth={1.8} aria-hidden="true" />
        </button>
      </div>
    </div>
  );
}

interface AgcGalleryBodyProps {
  items: readonly GalleryItem[];
  activeIndex: number;
  surface: AgentGallerySurface;
  labels: AgentGalleryLabels;
  reducedMotion: boolean;
  onSelect: (nextIndex: number) => void;
}

function AgcGalleryBody({
  items,
  activeIndex,
  surface,
  labels,
  reducedMotion,
  onSelect,
}: AgcGalleryBodyProps) {
  const slots = useMemo(() => buildVisibleGallerySlots(items, activeIndex), [items, activeIndex]);
  const activeItem = items[activeIndex];
  if (!activeItem) return null;

  return (
    <>
      <div data-slot="agent-gallery-stage" className={agcStageClass()}>
        {slots.map((slot) => (
          <AgentGalleryPanel
            key={slot.item.id}
            item={slot.item}
            index={slot.index}
            active={slot.active}
            distance={slot.distance}
            surface={surface}
            labels={labels}
            reducedMotion={reducedMotion}
            onSelect={onSelect}
          />
        ))}
      </div>
      <AgcFooter
        item={activeItem}
        surface={surface}
        labels={labels}
        onPrev={() => onSelect(activeIndex - 1)}
        onNext={() => onSelect(activeIndex + 1)}
      />
    </>
  );
}

function useAgcGalleryState<TSource>(props: AgentGalleryProps<TSource>) {
  const adapted = useAdaptedData<AgentGalleryData, TSource>(props);
  const items = props.items ?? adapted?.items ?? EMPTY_GALLERY_ITEMS;
  const [internalIndex, setInternalIndex] = useState(() =>
    resolveDefaultGalleryIndex(items.length, props.defaultIndex),
  );
  const isControlled = props.activeIndex !== undefined;
  const activeIndex = wrapGalleryIndex(
    isControlled ? (props.activeIndex ?? 0) : internalIndex,
    items.length,
  );
  const { onIndexChange } = props;

  const selectIndex = useCallback(
    (nextRaw: number) => {
      if (items.length === 0) return;
      const next = wrapGalleryIndex(nextRaw, items.length);
      if (!isControlled) setInternalIndex(next);
      const nextItem = items[next];
      if (nextItem) onIndexChange?.(next, nextItem);
    },
    [isControlled, items, onIndexChange],
  );

  const labels = useMemo(
    () => ({ ...DEFAULT_AGENT_GALLERY_LABELS, ...props.labels }),
    [props.labels],
  );

  return {
    items,
    title: props.title ?? adapted?.title,
    subtitle: props.subtitle ?? adapted?.subtitle,
    activeIndex,
    selectIndex,
    labels,
    status: resolveDataStatus(props.status, items.length === 0),
  };
}

function useAgcKeyboardNav(activeIndex: number, selectIndex: (nextRaw: number) => void) {
  return useCallback(
    (event: KeyboardEvent<HTMLElement>) => {
      if (event.key === "ArrowLeft") {
        event.preventDefault();
        selectIndex(activeIndex - 1);
      } else if (event.key === "ArrowRight") {
        event.preventDefault();
        selectIndex(activeIndex + 1);
      }
    },
    [activeIndex, selectIndex],
  );
}

export function AgentGallery<TSource = AgentGalleryData>(props: AgentGalleryProps<TSource>) {
  const regionId = useId();
  const surface = props.surface ?? "clean";
  const reducedMotion = Boolean(useReducedMotion());
  const state = useAgcGalleryState(props);
  const handleKeyDown = useAgcKeyboardNav(state.activeIndex, state.selectIndex);

  return (
    <section
      aria-label={props.label ?? `${state.labels.regionLabel} ${regionId}`}
      data-slot="agent-gallery"
      data-surface={surface}
      data-status={state.status}
      aria-busy={state.status === "loading" || undefined}
      onKeyDownCapture={handleKeyDown}
      className={agcRootClass(surface, props.className)}
      {...pickAgcSectionAttrs(props as AgentGalleryProps<unknown>)}
    >
      <AgcHeader title={state.title} subtitle={state.subtitle} surface={surface} />
      <DataState
        status={state.status}
        error={props.error}
        onRetry={props.onRetry}
        loadingState={props.loadingState}
        emptyState={props.emptyState}
        errorState={props.errorState}
        labels={state.labels}
        skeletonRows={4}
        className="flex w-full flex-col items-center"
      >
        <AgcGalleryBody
          items={state.items}
          activeIndex={state.activeIndex}
          surface={surface}
          labels={state.labels}
          reducedMotion={reducedMotion}
          onSelect={state.selectIndex}
        />
      </DataState>
    </section>
  );
}
