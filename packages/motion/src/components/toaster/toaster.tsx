"use client";

/** Toaster：可层叠展开的命令式通知栈，支持悬停扇形展开、Promise 状态变形、拖拽关闭与快捷键导航。 */
import { cn } from "@matt-ui/utils";
import { AnimatePresence, useReducedMotion } from "motion/react";
import { useCallback, useMemo, useRef, type Ref } from "react";
import { DEFAULT_TOASTER_LABELS } from "./toaster.a-store.js";
import { ToasterCard } from "./toaster.b-card.js";
import {
  computeStackLayout,
  resolveRegionLabel,
  resolveToasterConfig,
  useSectionInteractions,
  useToasterKeyboard,
  useToasterModel,
} from "./toaster.c-hooks.js";
import type { ToasterId, ToasterLabels, ToasterProps } from "./toaster.types.js";
import { TOASTER_LIST_CLASS } from "./toaster.variants.js";

function stripToasterProps(props: ToasterProps) {
  const {
    id: _id,
    position: _p,
    surface: _s,
    visibleToasts: _v,
    expand: _e,
    gap: _g,
    duration: _d,
    inline: _in,
    hotkey: _hk,
    store: _st,
    defaultToasts: _dt,
    labels: _lb,
    className: _cn,
    ref: _ref,
    ...rest
  } = props;
  return rest;
}

function assignSectionRef(
  target: Ref<HTMLElement> | undefined,
  localRef: { current: HTMLElement | null },
  node: HTMLElement | null,
) {
  localRef.current = node;
  if (typeof target === "function") target(node);
  else if (target) target.current = node;
}

interface ToasterListProps {
  cfg: ReturnType<typeof resolveToasterConfig>;
  model: ReturnType<typeof useToasterModel>;
  layout: ReturnType<typeof computeStackLayout>;
  labels: ToasterLabels;
  reducedMotion: boolean;
  registerNode: (id: ToasterId, node: HTMLLIElement | null) => void;
}

function ToasterList({
  cfg,
  model,
  layout,
  labels,
  reducedMotion,
  registerNode,
}: ToasterListProps) {
  return (
    <ol className={TOASTER_LIST_CLASS} style={{ minHeight: layout.stackHeight }}>
      <AnimatePresence initial={false}>
        {model.visibleItems.map((item, index) => (
          <ToasterCard
            key={String(item.id)}
            item={item}
            index={index}
            expanded={model.expanded}
            isBottom={cfg.isBottom}
            surface={cfg.surface}
            reducedMotion={reducedMotion}
            paused={model.expanded}
            defaultDuration={cfg.defaultDuration}
            yOffset={layout.offsets[index] ?? 0}
            collapsedHeight={layout.frontHeight}
            labels={labels}
            onDismiss={model.handleDismiss}
            onAutoClose={model.handleAutoClose}
            onMeasure={model.handleMeasure}
            registerNode={registerNode}
          />
        ))}
      </AnimatePresence>
    </ol>
  );
}

export function Toaster(props: ToasterProps) {
  const cfg = resolveToasterConfig(props);
  const labels = useMemo(() => ({ ...DEFAULT_TOASTER_LABELS, ...props.labels }), [props.labels]);
  const reducedMotion = Boolean(useReducedMotion());
  const sectionRef = useRef<HTMLElement | null>(null);
  const cardRefs = useRef<Map<ToasterId, HTMLLIElement>>(new Map());
  const model = useToasterModel(props);
  const registerNode = useCallback((id: ToasterId, node: HTMLLIElement | null) => {
    if (node) cardRefs.current.set(id, node);
    else cardRefs.current.delete(id);
  }, []);

  useSectionInteractions(sectionRef, model.setHovered, model.setFocused);
  useToasterKeyboard({
    hotkey: cfg.hotkey,
    visibleItems: model.visibleItems,
    scopedCount: model.scopedCount,
    sectionRef,
    cardRefs,
    onDismiss: model.handleDismiss,
    onFocusState: model.setFocused,
  });

  const layout = computeStackLayout(model.visibleItems, model.heights, cfg.gap, model.expanded);
  const sectionClass = cn(
    cfg.positionClass,
    model.visibleItems.length > 0 && "pointer-events-auto",
    props.className,
  );

  return (
    <section
      ref={(node) => assignSectionRef(props.ref, sectionRef, node)}
      aria-label={resolveRegionLabel(props["aria-label"], model.toasterId, labels)}
      data-slot="toaster"
      data-position={cfg.position}
      data-surface={cfg.surface}
      data-expanded={model.expanded ? "true" : "false"}
      data-inline={cfg.inline ? "true" : undefined}
      className={sectionClass}
      {...stripToasterProps(props)}
    >
      <ToasterList
        cfg={cfg}
        model={model}
        layout={layout}
        labels={labels}
        reducedMotion={reducedMotion}
        registerNode={registerNode}
      />
    </section>
  );
}
