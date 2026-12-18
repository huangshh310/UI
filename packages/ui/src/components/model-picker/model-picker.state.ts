"use client";

import {
  type KeyboardEvent,
  type RefObject,
  useCallback,
  useEffect,
  useRef,
  useState,
} from "react";
import {
  type PickerModelSection,
  buildPickerSections,
  resolveDefaultGroupId,
  resolveListKeyIndex,
  resolvePickerGroups,
  resolveVisibleIndices,
} from "./model-picker.groups.js";
import type {
  ModelPickerEffort,
  ModelPickerGroupLayout,
  ModelPickerProps,
  PickerGroup,
  PickerModel,
} from "./model-picker.types.js";

export interface ModelPickerController {
  open: boolean;
  groups: PickerGroup[];
  hasGroups: boolean;
  groupLayout: ModelPickerGroupLayout;
  activeGroupId: string;
  activeGroup: PickerGroup | undefined;
  selectedGroup: PickerGroup | undefined;
  visibleModels: PickerModel[];
  sections: PickerModelSection[];
  selectedModel: PickerModel | undefined;
  selectedVisibleIndex: number;
  previewModel: PickerModel | undefined;
  previewIndex: number;
  activeIndex: number;
  isExploring: boolean;
  thinking: boolean;
  effort: ModelPickerEffort;
  webSearch: boolean;
  announce: string;
  setOpen: (next: boolean) => void;
  toggleOpen: () => void;
  openFromKeyboard: () => void;
  selectGroup: (groupId: string) => void;
  selectByVisibleIndex: (index: number, returnFocus?: boolean) => void;
  setHoveredIndex: (index: number | null) => void;
  setListFocused: (focused: boolean) => void;
  onListKeyDown: (event: KeyboardEvent<HTMLDivElement>) => void;
  onThinkingToggle: () => void;
  onEffortSelect: (next: ModelPickerEffort) => void;
  onWebSearchToggle: () => void;
}

interface PickerRefs {
  rootRef: RefObject<HTMLDivElement | null>;
  triggerRef: RefObject<HTMLButtonElement | null>;
  listboxRef: RefObject<HTMLDivElement | null>;
}

const EFFORT_LABELS: Record<ModelPickerEffort, string> = { low: "低", medium: "中", high: "高" };

function usePickerSettingsState(props: ModelPickerProps, setAnnounce: (msg: string) => void) {
  const [innerThinking, setInnerThinking] = useState(props.defaultThinking ?? false);
  const [innerEffort, setInnerEffort] = useState<ModelPickerEffort>(
    props.defaultEffort ?? "medium",
  );
  const [innerWebSearch, setInnerWebSearch] = useState(props.defaultWebSearch ?? false);
  const thinking = props.thinking ?? innerThinking;
  const effort = props.effort ?? innerEffort;
  const webSearch = props.webSearch ?? innerWebSearch;

  const onThinkingToggle = useCallback(() => {
    const next = !thinking;
    if (props.thinking === undefined) setInnerThinking(next);
    props.onThinkingChange?.(next);
    setAnnounce(next ? `已开启深度思考（推理强度：${EFFORT_LABELS[effort]}）` : "已关闭深度思考");
  }, [effort, props, setAnnounce, thinking]);

  const onEffortSelect = useCallback(
    (next: ModelPickerEffort) => {
      if (props.effort === undefined) setInnerEffort(next);
      props.onEffortChange?.(next);
      setAnnounce(`推理强度已切换为${EFFORT_LABELS[next]}`);
    },
    [props, setAnnounce],
  );

  const onWebSearchToggle = useCallback(() => {
    const next = !webSearch;
    if (props.webSearch === undefined) setInnerWebSearch(next);
    props.onWebSearchChange?.(next);
    setAnnounce(next ? "已开启联网搜索" : "已关闭联网搜索");
  }, [props, setAnnounce, webSearch]);

  return { thinking, effort, webSearch, onThinkingToggle, onEffortSelect, onWebSearchToggle };
}

function usePickerDismissEffects(
  open: boolean,
  setOpen: (next: boolean) => void,
  focusListOnOpenRef: RefObject<boolean>,
  refs: PickerRefs,
) {
  useEffect(() => {
    if (!open || !focusListOnOpenRef.current) return;
    focusListOnOpenRef.current = false;
    refs.listboxRef.current?.focus();
  }, [focusListOnOpenRef, open, refs.listboxRef]);

  useEffect(() => {
    if (!open) return;
    const onPointerDown = (event: PointerEvent) => {
      const root = refs.rootRef.current;
      if (root && !root.contains(event.target as Node)) setOpen(false);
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
  }, [open, refs.rootRef, refs.triggerRef, setOpen]);
}

function usePickerRawStates(props: ModelPickerProps) {
  const [innerValue, setInnerValue] = useState(props.defaultValue ?? props.models[0]?.id ?? "");
  const [innerOpen, setInnerOpen] = useState(props.defaultOpen ?? false);
  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null);
  const [listFocused, setListFocused] = useState(false);
  const [activeIndex, setActiveIndex] = useState(0);
  const [announce, setAnnounce] = useState("");
  return {
    innerValue,
    innerOpen,
    hoveredIndex,
    listFocused,
    activeIndex,
    announce,
    setInnerValue,
    setInnerOpen,
    setHoveredIndex,
    setListFocused,
    setActiveIndex,
    setAnnounce,
  };
}

function usePickerCoreState(props: ModelPickerProps) {
  const raw = usePickerRawStates(props);
  const groups = resolvePickerGroups(props.models, props.groups);
  const selectedModel =
    props.models.find((m) => m.id === (props.value ?? raw.innerValue)) ?? props.models[0];
  const [innerGroup, setInnerGroup] = useState(() =>
    resolveDefaultGroupId(
      groups,
      selectedModel,
      props.defaultActiveGroup,
      props.showAllGroup ?? false,
    ),
  );
  const groupLayout = props.groupLayout ?? "tabs";
  const activeGroupId = props.activeGroup ?? innerGroup;
  const { visibleModels, sections } = buildPickerSections(
    props.models,
    groups,
    groupLayout,
    activeGroupId,
  );
  const indices = resolveVisibleIndices({
    visibleModels,
    selectedModel,
    activeIndex: raw.activeIndex,
    hoveredIndex: raw.hoveredIndex,
    listFocused: raw.listFocused,
  });

  return {
    open: props.open ?? raw.innerOpen,
    groups,
    groupLayout,
    activeGroupId,
    selectedModel,
    visibleModels,
    sections,
    indices,
    hoveredIndex: raw.hoveredIndex,
    listFocused: raw.listFocused,
    announce: raw.announce,
    setters: { ...raw, setInnerGroup },
  };
}

function useOpenHandlers(props: ModelPickerProps, core: ReturnType<typeof usePickerCoreState>) {
  const focusListOnOpenRef = useRef(false);
  const setOpen = useCallback(
    (next: boolean) => {
      if (props.disabled && next) return;
      if (props.open === undefined) core.setters.setInnerOpen(next);
      props.onOpenChange?.(next);
      core.setters.setHoveredIndex(null);
      if (!next) {
        core.setters.setListFocused(false);
        return;
      }
      if (props.activeGroup === undefined && core.selectedModel?.group) {
        core.setters.setInnerGroup(core.selectedModel.group);
      }
      core.setters.setActiveIndex(Math.max(0, core.indices.selectedVisibleIndex));
    },
    [core, props],
  );

  return {
    focusListOnOpenRef,
    setOpen,
    toggleOpen: () => {
      focusListOnOpenRef.current = false;
      setOpen(!core.open);
    },
    openFromKeyboard: () => {
      focusListOnOpenRef.current = true;
      setOpen(true);
    },
  };
}

function useSelectionHandlers(
  props: ModelPickerProps,
  core: ReturnType<typeof usePickerCoreState>,
  setOpen: (next: boolean) => void,
  refs: PickerRefs,
) {
  const selectGroup = useCallback(
    (groupId: string) => {
      if (props.activeGroup === undefined) core.setters.setInnerGroup(groupId);
      props.onActiveGroupChange?.(groupId);
      core.setters.setHoveredIndex(null);
      core.setters.setActiveIndex(0);
      const label = core.groups.find((g) => g.id === groupId)?.label ?? "全部";
      core.setters.setAnnounce(`已切换分组为 ${label}`);
    },
    [core, props],
  );

  const selectByVisibleIndex = useCallback(
    (index: number, returnFocus = false) => {
      const target = core.visibleModels[index];
      if (!target) return;
      if (props.value === undefined) core.setters.setInnerValue(target.id);
      props.onChange?.(target.id);
      core.setters.setAnnounce(`已切换模型为 ${target.name}`);
      setOpen(false);
      if (returnFocus) refs.triggerRef.current?.focus();
    },
    [core, props, refs.triggerRef, setOpen],
  );

  const onListKeyDown = useCallback(
    (event: KeyboardEvent<HTMLDivElement>) => {
      const total = core.visibleModels.length;
      if (total === 0) return;
      const moved = resolveListKeyIndex(event.key, core.indices.activeIndex, total);
      if (moved !== null) {
        event.preventDefault();
        core.setters.setHoveredIndex(null);
        core.setters.setActiveIndex(moved);
        return;
      }
      if (event.key === "Enter" || event.key === " ") {
        event.preventDefault();
        selectByVisibleIndex(core.indices.activeIndex, true);
      }
    },
    [core, selectByVisibleIndex],
  );

  return { selectGroup, selectByVisibleIndex, onListKeyDown };
}

export function useModelPickerController(
  props: ModelPickerProps,
  refs: PickerRefs,
): ModelPickerController {
  const core = usePickerCoreState(props);
  const settings = usePickerSettingsState(props, core.setters.setAnnounce);
  const { focusListOnOpenRef, ...openActions } = useOpenHandlers(props, core);
  const selectionActions = useSelectionHandlers(props, core, openActions.setOpen, refs);

  usePickerDismissEffects(core.open, openActions.setOpen, focusListOnOpenRef, refs);

  return {
    open: core.open,
    groups: core.groups,
    hasGroups: core.groups.length >= 2,
    groupLayout: core.groupLayout,
    activeGroupId: core.activeGroupId,
    activeGroup: core.groups.find((g) => g.id === core.activeGroupId),
    selectedGroup: core.groups.find((g) => g.id === core.selectedModel?.group),
    visibleModels: core.visibleModels,
    sections: core.sections,
    selectedModel: core.selectedModel,
    ...core.indices,
    isExploring: core.hoveredIndex !== null || core.listFocused,
    ...settings,
    announce: core.announce,
    ...openActions,
    ...selectionActions,
    setHoveredIndex: core.setters.setHoveredIndex,
    setListFocused: core.setters.setListFocused,
  };
}
