/**
 * FlowBuilder 的控制器：把步骤/选中/计时/动作/键盘各钩子接成一份渲染上下文。
 */
import { useCallback, useId, useRef } from "react";
import { useFlowActions, type FlowActions } from "./flow-builder.actions.js";
import {
  useFlowCenter,
  useFlowFocusAfterRemove,
  useFlowKeyboard,
  useFlowPan,
  type FlowPanControl,
} from "./flow-builder.canvas.js";
import {
  useFlowAnnouncement,
  useFlowSteps,
  useFlowTiming,
  useFlowValue,
  type FlowStepsControl,
  type FlowTiming,
} from "./flow-builder.hooks.js";
import { flowEntries, flowSummary, type FlowRunSummary } from "./flow-builder.model.js";
import type { FlowTreeContext } from "./flow-builder.tree.js";
import type { FlowBuilderProps, FlowStep, FlowTemplate } from "./flow-builder.types.js";

export interface FlowController {
  rootRef: React.RefObject<HTMLDivElement | null>;
  canvasRef: React.RefObject<HTMLDivElement | null>;
  pan: FlowPanControl;
  /** 生效的步骤序列（受控优先，内部兜底） */
  steps: FlowStep[];
  count: number;
  running: boolean;
  runDisabled: boolean;
  showRun: boolean;
  summary: FlowRunSummary | null;
  canUndo: boolean;
  message: string;
  ctx: FlowTreeContext;
  onUndo: () => void;
}

/** 选中切换：再点一次取消选中 */
function useFlowSelect(
  selected: string | null | undefined,
  defaultSelected: string | null,
  onSelect: ((id: string | null) => void) | undefined,
) {
  const [selectedId, setSelectedId] = useFlowValue<string | null>(selected, defaultSelected);
  const select = useCallback(
    (id: string | null) => {
      setSelectedId(id);
      onSelect?.(id);
    },
    [setSelectedId, onSelect],
  );
  const toggle = useCallback(
    (id: string) => select(selectedId === id ? null : id),
    [select, selectedId],
  );
  return { selectedId, select, toggle };
}

interface FlowTreeContextOptions {
  steps: FlowStep[];
  rootRef: React.RefObject<HTMLDivElement | null>;
  status: FlowBuilderProps["status"];
  selectedId: string | null;
  timing: FlowTiming;
  templates: readonly FlowTemplate[];
  uid: string;
  select: (id: string | null) => void;
  toggle: (id: string) => void;
  actions: FlowActions;
}

/** 组装渲染上下文：键盘处理器 + 树所需的状态与回调 */
function useFlowTreeContext(options: FlowTreeContextOptions): FlowTreeContext {
  const { steps, rootRef, status, selectedId, timing, templates, uid, select, toggle, actions } =
    options;
  const onRemove = timing.activeId === undefined ? actions.remove : undefined;
  const onStepKeyDown = useFlowKeyboard({
    steps,
    rootRef,
    onSelect: select,
    onMove: actions.move,
    onRemove,
    onUndo: actions.undo,
  });
  return {
    status,
    selectedId,
    elapsed: timing.elapsed,
    running: timing.activeId !== undefined,
    templates,
    statusId: (id) => `${uid}-${id}-st`,
    onSelect: toggle,
    onRemove,
    onStepKeyDown,
    onInsert: actions.insert,
  };
}

/** 选中、播报与结构变更动作的接线 */
function useFlowWiring(props: FlowBuilderProps, control: FlowStepsControl) {
  const rootRef = useRef<HTMLDivElement>(null);
  const { selectedId, select, toggle } = useFlowSelect(
    props.selected,
    props.defaultSelected ?? null,
    props.onSelect,
  );
  const { message, announce } = useFlowAnnouncement();
  const requestFocus = useFlowFocusAfterRemove(rootRef);
  const actions = useFlowActions({ control, selectedId, select, announce, requestFocus });
  return { rootRef, selectedId, select, toggle, message, actions };
}

export function useFlowController(
  props: FlowBuilderProps,
  templates: readonly FlowTemplate[],
): FlowController {
  const { onRun, steps: controlledSteps, defaultSteps, onStepsChange, status } = props;
  const canvasRef = useRef<HTMLDivElement>(null);
  const uid = useId();
  const control = useFlowSteps(controlledSteps, defaultSteps, onStepsChange);
  const { steps } = control;
  const wiring = useFlowWiring(props, control);
  const { rootRef, selectedId, select, toggle, message, actions } = wiring;
  const timing = useFlowTiming(status);
  const pan = useFlowPan(canvasRef);
  useFlowCenter(canvasRef, timing.activeId);
  const ctx = useFlowTreeContext({
    steps,
    rootRef,
    status,
    selectedId,
    timing,
    templates,
    uid,
    select,
    toggle,
    actions,
  });
  const entries = flowEntries(steps);
  const count = entries.length;
  const running = ctx.running;
  return {
    rootRef,
    canvasRef,
    pan,
    steps,
    count,
    running,
    runDisabled: !running && (!onRun || count < 2),
    showRun: Boolean(onRun) || running,
    summary: flowSummary(entries, status),
    canUndo: control.canUndo,
    message,
    ctx,
    onUndo: actions.undo,
  };
}
