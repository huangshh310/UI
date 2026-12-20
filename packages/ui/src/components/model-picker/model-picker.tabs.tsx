"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";
import {
  type KeyboardEvent,
  type RefObject,
  useCallback,
  useEffect,
  useRef,
  useState,
} from "react";
import { ALL_GROUP_ID } from "./model-picker.groups.js";
import type { ModelPickerController } from "./model-picker.state.js";
import type { ModelPickerLabels, ModelPickerSurface, PickerGroup } from "./model-picker.types.js";
import { modelPickerSurfaceStyles } from "./model-picker.variants.js";

interface PickerGroupTabsProps {
  surface: ModelPickerSurface;
  showAllGroup: boolean;
  labels: ModelPickerLabels;
  listboxRef: RefObject<HTMLDivElement | null>;
  controller: ModelPickerController;
}

function buildTabItems(
  groups: readonly PickerGroup[],
  showAllGroup: boolean,
  allGroupLabel: string,
): PickerGroup[] {
  if (!showAllGroup) return [...groups];
  return [{ id: ALL_GROUP_ID, label: allGroupLabel }, ...groups];
}

function scrollTabIntoView(node: HTMLButtonElement | null) {
  if (node && typeof node.scrollIntoView === "function") {
    node.scrollIntoView({ behavior: "smooth", inline: "nearest", block: "nearest" });
  }
}

function handleTabKeyDown(
  event: KeyboardEvent<HTMLButtonElement>,
  index: number,
  items: readonly PickerGroup[],
  tabRefs: RefObject<(HTMLButtonElement | null)[]>,
  listboxRef: RefObject<HTMLDivElement | null>,
  onSelect: (id: string) => void,
) {
  if (event.key === "ArrowDown") {
    event.preventDefault();
    listboxRef.current?.focus();
    return;
  }
  const delta = event.key === "ArrowRight" ? 1 : event.key === "ArrowLeft" ? -1 : 0;
  if (delta === 0) return;
  event.preventDefault();
  const nextIndex = (index + delta + items.length) % items.length;
  const target = items[nextIndex];
  if (!target) return;
  onSelect(target.id);
  const nextNode = tabRefs.current[nextIndex] ?? null;
  nextNode?.focus();
  scrollTabIntoView(nextNode);
}

function useTabsHorizontalScroll(trackRef: RefObject<HTMLDivElement | null>, open: boolean) {
  const [edges, setEdges] = useState({ left: false, right: false });

  const syncEdges = useCallback(() => {
    const el = trackRef.current;
    if (!el) return;
    const maxScroll = el.scrollWidth - el.clientWidth;
    setEdges({
      left: el.scrollLeft > 2,
      right: maxScroll > 2 && el.scrollLeft < maxScroll - 2,
    });
  }, [trackRef]);

  useEffect(() => {
    const el = trackRef.current;
    if (!el || !open) return;
    syncEdges();
    const onWheel = (event: WheelEvent) => {
      if (el.scrollWidth <= el.clientWidth) return;
      if (Math.abs(event.deltaY) <= Math.abs(event.deltaX)) return;
      event.preventDefault();
      el.scrollLeft += event.deltaY;
      syncEdges();
    };
    const ro = typeof ResizeObserver !== "undefined" ? new ResizeObserver(syncEdges) : null;
    ro?.observe(el);
    el.addEventListener("scroll", syncEdges, { passive: true });
    el.addEventListener("wheel", onWheel, { passive: false });
    window.addEventListener("resize", syncEdges);
    return () => {
      ro?.disconnect();
      el.removeEventListener("scroll", syncEdges);
      el.removeEventListener("wheel", onWheel);
      window.removeEventListener("resize", syncEdges);
    };
  }, [open, syncEdges, trackRef]);

  const scrollByStep = (direction: -1 | 1) => {
    const el = trackRef.current;
    if (!el) return;
    const amount = Math.max(120, Math.round(el.clientWidth * 0.55));
    if (typeof el.scrollBy === "function") {
      el.scrollBy({ left: direction * amount, behavior: "smooth" });
    } else {
      el.scrollLeft += direction * amount;
    }
    syncEdges();
  };

  return { edges, scrollByStep };
}

function TabScrollButton({
  dir,
  visible,
  label,
  onClick,
}: {
  dir: "left" | "right";
  visible: boolean;
  label: string;
  onClick: () => void;
}) {
  if (!visible) return null;
  return (
    <button
      type="button"
      tabIndex={-1}
      aria-label={label}
      data-slot="model-picker-tab-scroll"
      data-dir={dir}
      onClick={onClick}
      className="text-muted-foreground transition-colors hover:text-foreground"
    >
      {dir === "left" ? (
        <ChevronLeft aria-hidden="true" className="size-3.5" />
      ) : (
        <ChevronRight aria-hidden="true" className="size-3.5" />
      )}
    </button>
  );
}

function PickerTabButton(props: {
  item: PickerGroup;
  active: boolean;
  surface: ModelPickerSurface;
  buttonRef: (node: HTMLButtonElement | null) => void;
  onClick: () => void;
  onKeyDown: (event: KeyboardEvent<HTMLButtonElement>) => void;
}) {
  const { item, active, surface, buttonRef, onClick, onKeyDown } = props;
  const styles = modelPickerSurfaceStyles[surface];
  return (
    <button
      ref={buttonRef}
      type="button"
      role="tab"
      aria-selected={active}
      tabIndex={active ? 0 : -1}
      data-slot="model-picker-tab"
      onClick={onClick}
      onKeyDown={onKeyDown}
      className={active ? styles.tabActive : styles.tabIdle}
    >
      {item.icon && (
        <span aria-hidden="true" className="inline-flex shrink-0 items-center">
          {item.icon}
        </span>
      )}
      <span>{item.label}</span>
    </button>
  );
}

function PickerTabList({
  items,
  surface,
  labels,
  trackRef,
  tabRefs,
  listboxRef,
  controller,
}: {
  items: readonly PickerGroup[];
  surface: ModelPickerSurface;
  labels: ModelPickerLabels;
  trackRef: RefObject<HTMLDivElement | null>;
  tabRefs: RefObject<(HTMLButtonElement | null)[]>;
  listboxRef: RefObject<HTMLDivElement | null>;
  controller: ModelPickerController;
}) {
  return (
    <div
      ref={trackRef}
      role="tablist"
      aria-label={labels.groupTabsLabel}
      data-slot="model-picker-tabs"
      className={modelPickerSurfaceStyles[surface].tabsTrack}
    >
      {items.map((item, index) => (
        <PickerTabButton
          key={item.id}
          item={item}
          active={item.id === controller.activeGroupId}
          surface={surface}
          buttonRef={(node) => {
            tabRefs.current[index] = node;
          }}
          onClick={() => {
            controller.selectGroup(item.id);
            scrollTabIntoView(tabRefs.current[index] ?? null);
          }}
          onKeyDown={(event) =>
            handleTabKeyDown(event, index, items, tabRefs, listboxRef, controller.selectGroup)
          }
        />
      ))}
    </div>
  );
}

export function PickerGroupTabs(props: PickerGroupTabsProps) {
  const { surface, showAllGroup, labels, listboxRef, controller } = props;
  const tabRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const trackRef = useRef<HTMLDivElement | null>(null);
  const items = buildTabItems(controller.groups, showAllGroup, labels.allGroup);
  const enabled = controller.hasGroups && controller.groupLayout === "tabs";
  const { edges, scrollByStep } = useTabsHorizontalScroll(trackRef, enabled && controller.open);

  if (!enabled) return null;
  return (
    <div data-slot="model-picker-tabs-bar" className={modelPickerSurfaceStyles[surface].tabsBar}>
      <div className="relative">
        <TabScrollButton
          dir="left"
          visible={edges.left}
          label={labels.scrollGroupsLeft}
          onClick={() => scrollByStep(-1)}
        />
        <PickerTabList
          items={items}
          surface={surface}
          labels={labels}
          trackRef={trackRef}
          tabRefs={tabRefs}
          listboxRef={listboxRef}
          controller={controller}
        />
        <TabScrollButton
          dir="right"
          visible={edges.right}
          label={labels.scrollGroupsRight}
          onClick={() => scrollByStep(1)}
        />
      </div>
    </div>
  );
}
