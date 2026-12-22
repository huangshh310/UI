"use client";

import { cn } from "@matt-ui/utils";
import { ArrowRight, ChevronDown } from "lucide-react";
import { type KeyboardEvent, type RefObject, useEffect, useId, useRef, useState } from "react";
import { FallbackMenuList } from "./model-router.fallback-menu.js";
import { RouterModelLogo } from "./model-router.flow.js";
import { resolveModelColor } from "./model-router.logic.js";
import type { RouterViewConfig } from "./model-router.state.js";
import type { RouterFallback, RouterModel } from "./model-router.types.js";
import { modelRouterSurfaceStyles } from "./model-router.variants.js";

interface FallbackSelectProps {
  label: string;
  heading: string;
  value: string;
  models: readonly RouterModel[];
  view: RouterViewConfig;
  alignRight?: boolean;
  onSelect: (modelId: string) => void;
}

interface RouterFallbackBarProps {
  models: readonly RouterModel[];
  fallback: RouterFallback;
  view: RouterViewConfig;
  onToggle: () => void;
  onChangeFrom: (id: string) => void;
  onChangeTo: (id: string) => void;
}

interface FallbackTriggerProps {
  triggerRef: RefObject<HTMLButtonElement | null>;
  label: string;
  open: boolean;
  model: RouterModel | undefined;
  color: string;
  view: RouterViewConfig;
  onToggle: () => void;
  onArrowOpen: () => void;
}

function resolveMenuKey(key: string, current: number, total: number): number | null {
  if (key === "ArrowDown") return (current + 1) % total;
  if (key === "ArrowUp") return (current - 1 + total) % total;
  if (key === "Home") return 0;
  if (key === "End") return total - 1;
  return null;
}

function useFallbackMenuEffects(
  open: boolean,
  setOpen: (next: boolean) => void,
  refs: {
    wrapRef: RefObject<HTMLDivElement | null>;
    triggerRef: RefObject<HTMLButtonElement | null>;
    listRef: RefObject<HTMLDivElement | null>;
  },
) {
  useEffect(() => {
    if (!open) return;
    refs.listRef.current?.focus();
    const onPointerDown = (event: PointerEvent) => {
      if (refs.wrapRef.current && !refs.wrapRef.current.contains(event.target as Node)) {
        setOpen(false);
      }
    };
    const onKeyDown = (event: globalThis.KeyboardEvent) => {
      if (event.key !== "Escape") return;
      event.preventDefault();
      setOpen(false);
      refs.triggerRef.current?.focus();
    };
    document.addEventListener("pointerdown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [open, refs.listRef, refs.triggerRef, refs.wrapRef, setOpen]);
}

function FallbackTriggerButton(props: FallbackTriggerProps) {
  const { triggerRef, label, open, model, color, view, onToggle, onArrowOpen } = props;
  const styles = modelRouterSurfaceStyles[view.surface];

  return (
    <button
      ref={triggerRef}
      type="button"
      aria-haspopup="listbox"
      aria-expanded={open}
      aria-label={`${label}：${model?.name ?? ""}`}
      data-slot="model-router-select-btn"
      onClick={onToggle}
      onKeyDown={(event) => {
        if (event.key === "ArrowDown" || event.key === "ArrowUp") {
          event.preventDefault();
          onArrowOpen();
        }
      }}
      className={cn(
        "inline-flex max-w-full cursor-pointer items-center gap-1.5 border-0 font-medium outline-none transition-colors focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring",
        styles.selectBtn,
      )}
    >
      {model && <RouterModelLogo model={model} color={color} />}
      <span data-slot="model-router-select-name" className="max-w-28 truncate">
        {model?.name}
      </span>
      <ChevronDown aria-hidden="true" className="size-3 shrink-0 text-muted-foreground" />
    </button>
  );
}

function handleFallbackMenuKey(
  event: KeyboardEvent<HTMLDivElement>,
  activeIndex: number,
  models: readonly RouterModel[],
  setActiveIndex: (index: number) => void,
  pickModel: (id: string) => void,
) {
  const moved = resolveMenuKey(event.key, activeIndex, models.length);
  if (moved !== null) {
    event.preventDefault();
    setActiveIndex(moved);
    return;
  }
  if (event.key === "Enter" || event.key === " ") {
    event.preventDefault();
    const target = models[activeIndex];
    if (target) pickModel(target.id);
  }
}

function useFallbackSelectState(
  models: readonly RouterModel[],
  value: string,
  palette: readonly string[],
  onSelect: (id: string) => void,
  refs: {
    wrapRef: RefObject<HTMLDivElement | null>;
    triggerRef: RefObject<HTMLButtonElement | null>;
    listRef: RefObject<HTMLDivElement | null>;
  },
) {
  const [open, setOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(0);
  const selectedIndex = Math.max(
    0,
    models.findIndex((m) => m.id === value),
  );
  const selectedModel = models[selectedIndex];
  const color = selectedModel
    ? resolveModelColor(selectedModel, selectedIndex, palette)
    : (palette[0] ?? "#0190fe");

  useFallbackMenuEffects(open, setOpen, refs);

  const openMenu = () => {
    setActiveIndex(selectedIndex);
    setOpen(true);
  };
  const pickModel = (id: string) => {
    onSelect(id);
    setOpen(false);
    refs.triggerRef.current?.focus();
  };

  return { open, setOpen, activeIndex, setActiveIndex, selectedModel, color, openMenu, pickModel };
}

function FallbackModelSelect(props: FallbackSelectProps) {
  const { label, heading, value, models, view, alignRight, onSelect } = props;
  const baseId = useId();
  const wrapRef = useRef<HTMLDivElement | null>(null);
  const triggerRef = useRef<HTMLButtonElement | null>(null);
  const listRef = useRef<HTMLDivElement | null>(null);
  const s = useFallbackSelectState(models, value, view.palette, onSelect, {
    wrapRef,
    triggerRef,
    listRef,
  });

  return (
    <div ref={wrapRef} className="relative min-w-0">
      <FallbackTriggerButton
        triggerRef={triggerRef}
        label={label}
        open={s.open}
        model={s.selectedModel}
        color={s.color}
        view={view}
        onToggle={() => (s.open ? s.setOpen(false) : s.openMenu())}
        onArrowOpen={s.openMenu}
      />
      {s.open && (
        <FallbackMenuList
          baseId={baseId}
          heading={heading}
          value={value}
          activeIndex={s.activeIndex}
          models={models}
          view={view}
          alignRight={alignRight}
          listRef={listRef}
          onHover={s.setActiveIndex}
          onPick={s.pickModel}
          onKeyDown={(e) =>
            handleFallbackMenuKey(e, s.activeIndex, models, s.setActiveIndex, s.pickModel)
          }
        />
      )}
    </div>
  );
}

function FallbackSwitch({
  checked,
  switchLabel,
  textLabel,
  onToggle,
}: {
  checked: boolean;
  switchLabel: string;
  textLabel: string;
  onToggle: () => void;
}) {
  return (
    <div className="flex shrink-0 items-center gap-2">
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        aria-label={switchLabel}
        data-slot="model-router-switch"
        onClick={onToggle}
        className="relative inline-flex shrink-0 cursor-pointer items-center border-0 bg-muted-foreground/30 p-0.5 outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring"
      >
        <span
          aria-hidden="true"
          data-slot="model-router-switch-thumb"
          className="pointer-events-none block bg-white shadow-2xs"
        />
      </button>
      <span className="text-[12px] font-medium text-foreground">{textLabel}</span>
    </div>
  );
}

export function RouterFallbackBar(props: RouterFallbackBarProps) {
  const { models, fallback, view, onToggle, onChangeFrom, onChangeTo } = props;
  if (models.length < 2) return null;
  const styles = modelRouterSurfaceStyles[view.surface];

  return (
    <div
      data-slot="model-router-fallback"
      className={cn("flex items-center justify-between gap-2", styles.fallbackBar)}
    >
      <FallbackSwitch
        checked={fallback.enabled}
        switchLabel={view.labels.fallbackSwitch}
        textLabel={view.labels.fallbackLabel}
        onToggle={onToggle}
      />
      <div
        data-slot="model-router-fallback-rules"
        data-off={fallback.enabled ? undefined : "true"}
        className="flex min-w-0 items-center gap-1.5 transition-opacity duration-(--ui-duration-normal)"
      >
        <FallbackModelSelect
          label={view.labels.fallbackFromLabel}
          heading={view.labels.fallbackFromHeading}
          value={fallback.from}
          models={models}
          view={view}
          onSelect={onChangeFrom}
        />
        <ArrowRight aria-hidden="true" className="size-3.5 shrink-0 text-muted-foreground" />
        <FallbackModelSelect
          label={view.labels.fallbackToLabel}
          heading={view.labels.fallbackToHeading}
          value={fallback.to}
          models={models}
          view={view}
          alignRight
          onSelect={onChangeTo}
        />
      </div>
    </div>
  );
}
