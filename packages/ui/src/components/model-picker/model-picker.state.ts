"use client";

import { type KeyboardEvent, useCallback, useRef, useState } from "react";
import { type PickerRefs, usePickerDismissEffects } from "./model-picker.effects.js";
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
  ModelPickerLabels,
  ModelPickerProps,
  PickerGroup,
  PickerModel,
} from "./model-picker.types.js";

const EMPTY_MODELS: readonly PickerModel[] = [];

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

function usePickerSettingsState(
  props: ModelPickerProps,
  labels: ModelPickerLabels,
  setAnnounce: (msg: string) => void,
) {
  const locked = Boolean(props.disabled || props.readOnly);
  const [innerThinking, setInnerThinking] = useState(props.defaultThinking ?? false);
  const [innerEffort, setInnerEffort] = useState<ModelPickerEffort>(
    props.defaultEffort ?? "medium",
  );
  const [innerWebSearch, setInnerWebSearch] = useState(props.defaultWebSearch ?? false);
  const thinking = props.thinking ?? innerThinking;
  const effort = props.effort ?? innerEffort;
  const webSearch = props.webSearch ?? innerWebSearch;

  const onThinkingToggle = useCallback(() => {
    if (locked) return;
    const next = !thinking;
    if (props.thinking === undefined) setInnerThinking(next);
    props.onThinkingChange?.(next);
    setAnnounce(
      next ? labels.announceThinkingOn(labels.effortOptions[effort]) : labels.announceThinkingOff,
    );
  }, [effort, labels, locked, props, setAnnounce, thinking]);

  const onEffortSelect = useCallback(
    (next: ModelPickerEffort) => {
      if (locked) return;
      if (props.effort === undefined) setInnerEffort(next);
      props.onEffortChange?.(next);
      setAnnounce(labels.announceEffort(labels.effortOptions[next]));
    },
    [labels, locked, props, setAnnounce],
  );

  const onWebSearchToggle = useCallback(() => {
    if (locked) return;
    const next = !webSearch;
    if (props.webSearch === undefined) setInnerWebSearch(next);
    props.onWebSearchChange?.(next);
    setAnnounce(next ? labels.announceWebSearchOn : labels.announceWebSearchOff);
  }, [labels, locked, props, setAnnounce, webSearch]);

  return { thinking, effort, webSearch, onThinkingToggle, onEffortSelect, onWebSearchToggle };
}

function usePickerRawStates(props: ModelPickerProps, models: readonly PickerModel[]) {
  const [innerValue, setInnerValue] = useState(props.defaultValue ?? models[0]?.id ?? "");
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
  const models = props.models ?? EMPTY_MODELS;
  const raw = usePickerRawStates(props, models);
  const groups = resolvePickerGroups(models, props.groups);
  const selectedModel = models.find((m) => m.id === (props.value ?? raw.innerValue)) ?? models[0];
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
    models,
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

function useListKeyHandler(
  core: ReturnType<typeof usePickerCoreState>,
  selectByVisibleIndex: (index: number, returnFocus?: boolean) => void,
) {
  return useCallback(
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
}

function useSelectionHandlers(
  props: ModelPickerProps,
  labels: ModelPickerLabels,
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
      const label = core.groups.find((g) => g.id === groupId)?.label ?? labels.allGroup;
      core.setters.setAnnounce(labels.announceGroup(label));
    },
    [core, labels, props],
  );

  const selectByVisibleIndex = useCallback(
    (index: number, returnFocus = false) => {
      if (props.disabled || props.readOnly) return;
      const target = core.visibleModels[index];
      if (!target) return;
      if (props.value === undefined) core.setters.setInnerValue(target.id);
      props.onChange?.(target.id);
      core.setters.setAnnounce(labels.announceModel(target.name));
      setOpen(false);
      if (returnFocus) refs.triggerRef.current?.focus();
    },
    [core, labels, props, refs.triggerRef, setOpen],
  );

  const onListKeyDown = useListKeyHandler(core, selectByVisibleIndex);
  return { selectGroup, selectByVisibleIndex, onListKeyDown };
}

export function useModelPickerController(
  props: ModelPickerProps,
  labels: ModelPickerLabels,
  refs: PickerRefs,
): ModelPickerController {
  const core = usePickerCoreState(props);
  const settings = usePickerSettingsState(props, labels, core.setters.setAnnounce);
  const { focusListOnOpenRef, ...openActions } = useOpenHandlers(props, core);
  const selectionActions = useSelectionHandlers(props, labels, core, openActions.setOpen, refs);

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
