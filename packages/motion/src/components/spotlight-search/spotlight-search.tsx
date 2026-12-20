"use client";

/**
 * SpotlightSearch：磨砂聚焦搜索与分栏实时预览弹层。数据由使用者提供（data，可经 adapter 转换），
 * 支持分类筛选、最近搜索回填、全键盘导航与加载 / 空 / 错误状态视图。
 */
import { Dialog } from "@base-ui/react/dialog";
import {
  DataState,
  resolveDataStatus,
  useAdaptedData,
  type DataStatus,
} from "@matt-ui/ui/data-state";
import { cn } from "@matt-ui/utils";
import { Search } from "lucide-react";
import { MotionConfig, motion } from "motion/react";
import { type ComponentProps, type ReactNode, useEffect, useId, useMemo, useRef } from "react";
import {
  CategoryBar,
  RecentRow,
  ResultSplitPane,
  SpotlightFooterBar,
  SpotlightInputBar,
} from "./spotlight-search-parts.js";
import {
  DEFAULT_SPOTLIGHT_LABELS,
  handleInputNavigation,
  stripSpotlightProps,
  useSpotlightState,
} from "./spotlight-search.model.js";
import type {
  SpotlightSearchBaseProps,
  SpotlightSearchData,
  SpotlightSearchItem,
  SpotlightSearchLabels,
  SpotlightSearchProps,
} from "./spotlight-search.types.js";
import {
  SPOTLIGHT_KBD_CLASS,
  SPOTLIGHT_PANEL_CLASS,
  SPOTLIGHT_SIZE_MAP,
  SPOTLIGHT_TRIGGER_CLASS,
} from "./spotlight-search.variants.js";

const SPRING = { type: "spring" as const, stiffness: 390, damping: 32 };
const EMPTY_ITEMS: readonly SpotlightSearchItem[] = [];

const useGlobalSpotlightShortcut = (enabled: boolean, key: string, toggle: () => void) => {
  const toggleRef = useRef(toggle);
  useEffect(() => {
    toggleRef.current = toggle;
  }, [toggle]);
  useEffect(() => {
    if (!enabled) return;
    const onKeyDown = (event: globalThis.KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === key.toLowerCase()) {
        event.preventDefault();
        toggleRef.current();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [enabled, key]);
};

const SpotlightTriggerButton = ({
  triggerLabel,
  shortcutHint,
}: {
  triggerLabel: ReactNode | null;
  shortcutHint?: string;
}) => {
  if (triggerLabel === null) return null;
  return (
    <Dialog.Trigger data-slot="spotlight-search-trigger" className={SPOTLIGHT_TRIGGER_CLASS}>
      <Search aria-hidden="true" className="size-3.5 text-muted-foreground" />
      <span>{triggerLabel}</span>
      {shortcutHint && (
        <kbd aria-hidden="true" className={SPOTLIGHT_KBD_CLASS}>
          {shortcutHint}
        </kbd>
      )}
    </Dialog.Trigger>
  );
};

interface SpotlightPopupProps {
  props: SpotlightSearchBaseProps;
  status: DataStatus;
  labels: SpotlightSearchLabels;
  state: ReturnType<typeof useSpotlightState>;
  nativeProps: Omit<ComponentProps<"div">, "children" | "onSelect" | "className">;
  onChoose: (item: SpotlightSearchItem) => void;
}

const SpotlightPopupHeader = ({
  props,
  labels,
  state,
  listId,
  activeOptionId,
  status,
  onChoose,
}: Omit<SpotlightPopupProps, "nativeProps"> & { listId: string; activeOptionId?: string }) => (
  <>
    <Dialog.Title className="sr-only">{labels.dialogTitle}</Dialog.Title>
    <SpotlightInputBar
      query={state.query}
      placeholder={props.placeholder ?? labels.placeholder}
      labels={labels}
      listId={listId}
      activeOptionId={activeOptionId}
      onChange={state.setQuery}
      onKeyDown={(e) =>
        status === "success" &&
        handleInputNavigation(e, state.filtered, state.activeIndex, state.setActiveIndex, onChoose)
      }
    />
    <CategoryBar
      categories={state.categories}
      active={state.category}
      allLabel={labels.allCategory}
      onSelect={state.setCategory}
    />
    {!state.query && (props.recentQueries?.length ?? 0) > 0 && (
      <RecentRow
        recentQueries={props.recentQueries!}
        prefixLabel={labels.recentPrefix}
        onPick={state.setQuery}
      />
    )}
  </>
);

const SpotlightResultRegion = ({
  props,
  status,
  labels,
  state,
  listId,
  safeIndex,
  onChoose,
}: Omit<SpotlightPopupProps, "nativeProps"> & { listId: string; safeIndex: number }) => (
  <DataState
    status={status}
    error={props.error}
    onRetry={props.onRetry}
    loadingState={props.loadingState}
    emptyState={props.emptyState}
    errorState={props.errorState}
    labels={labels}
    skeletonRows={4}
  >
    <ResultSplitPane
      listId={listId}
      items={state.filtered}
      activeIndex={safeIndex}
      labels={labels}
      onHover={state.setActiveIndex}
      onChoose={onChoose}
    />
  </DataState>
);

const SpotlightPopupContent = (p: SpotlightPopupProps) => {
  const listId = useId();
  const size = p.props.size ?? "md";
  const safeIndex = Math.min(p.state.activeIndex, Math.max(0, p.state.filtered.length - 1));
  const activeItem = p.status === "success" ? p.state.filtered[safeIndex] : undefined;
  const activeOptionId = activeItem ? `${listId}-opt-${activeItem.id}` : undefined;
  return (
    <Dialog.Popup
      {...p.nativeProps}
      aria-busy={p.status === "loading" || undefined}
      data-slot="spotlight-search"
      data-size={size}
      data-status={p.status}
      className={cn(SPOTLIGHT_PANEL_CLASS, SPOTLIGHT_SIZE_MAP[size], p.props.className)}
      render={
        <motion.div
          initial={{ opacity: 0, scale: 0.97, y: -8 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          transition={SPRING}
        />
      }
    >
      <SpotlightPopupHeader {...p} listId={listId} activeOptionId={activeOptionId} />
      <SpotlightResultRegion {...p} listId={listId} safeIndex={safeIndex} />
      {(p.props.showFooter ?? true) && (
        <SpotlightFooterBar
          count={p.status === "success" ? p.state.filtered.length : 0}
          labels={p.labels}
        />
      )}
    </Dialog.Popup>
  );
};

export function SpotlightSearch<TSource = SpotlightSearchData>(
  props: SpotlightSearchProps<TSource>,
) {
  const adapted = useAdaptedData(props);
  const items = adapted ?? EMPTY_ITEMS;
  const status = resolveDataStatus(props.status, adapted === undefined || adapted.length === 0);
  const labels = useMemo(() => ({ ...DEFAULT_SPOTLIGHT_LABELS, ...props.labels }), [props.labels]);
  const state = useSpotlightState(items, props);
  useGlobalSpotlightShortcut(props.enableGlobalShortcut ?? false, props.shortcutKey ?? "k", () =>
    state.setOpen(!state.isOpen),
  );
  const choose = (item: SpotlightSearchItem) => {
    props.onSelect?.(item);
    state.setOpen(false);
  };

  return (
    <MotionConfig reducedMotion="user">
      <Dialog.Root open={state.isOpen} onOpenChange={state.setOpen}>
        <SpotlightTriggerButton
          triggerLabel={props.triggerLabel === undefined ? labels.trigger : props.triggerLabel}
          shortcutHint={props.shortcutHint}
        />
        <Dialog.Portal>
          <Dialog.Backdrop className="fixed inset-0 z-(--ui-z-overlay) bg-black/25 backdrop-blur-[6px] dark:bg-black/65" />
          <SpotlightPopupContent
            props={props}
            status={status}
            labels={labels}
            state={state}
            nativeProps={stripSpotlightProps(props)}
            onChoose={choose}
          />
        </Dialog.Portal>
      </Dialog.Root>
    </MotionConfig>
  );
}
