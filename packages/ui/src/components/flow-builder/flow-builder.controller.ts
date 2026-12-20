/**
 * FlowBuilder 的控制器：把步骤/选中/计时/动作/键盘各钩子接成一份渲染上下文。
 */
import { useCallback, useId, useMemo, useRef } from "react";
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
import type { FlowBuilderLabels, FlowBuilderProps, FlowStep } from "./flow-builder.types.js";
import { DEFAULT_FLOW_BUILDER_LABELS } from "./flow-builder.variants.js";

export interface FlowController {
  rootRef: React.RefObject<HTMLDivElement | null>;
  canvasRef: React.RefObject<HTMLDivElement | null>;
  pan: FlowPanControl;
  /** 生效的步骤序列（受控优先，内部兜底） */
  steps: FlowStep[];
  labels: FlowBuilderLabels;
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

const noop = () => {};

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
  props: FlowBuilderProps;
  steps: FlowStep[];
  rootRef: React.RefObject<HTMLDivElement | null>;
  selectedId: string | null;
  timing: FlowTiming;
  labels: FlowBuilderLabels;
  uid: string;
  select: (id: string | null) => void;
  toggle: (id: string) => void;
  actions: FlowActions;
  readOnly: boolean;
}

/** 组装渲染上下文：键盘处理器 + 树所需的状态与回调；只读时不提供任何结构编辑出口 */
function useFlowTreeContext(options: FlowTreeContextOptions): FlowTreeContext {
  const { props, steps, rootRef, selectedId, timing, labels, uid, select, toggle, actions } =
    options;
  const running = timing.activeId !== undefined;
  const onRemove = options.readOnly || running ? undefined : actions.remove;
  const onStepKeyDown = useFlowKeyboard({
    steps,
    rootRef,
    onSelect: select,
    onMove: options.readOnly ? noop : actions.move,
    onRemove,
    onUndo: options.readOnly ? noop : actions.undo,
  });
  return {
    status: props.status,
    selectedId,
    elapsed: timing.elapsed,
    running,
    disabled: Boolean(props.disabled),
    templates: props.templates ?? [],
    labels,
    statusId: (id) => `${uid}-${id}-st`,
    onSelect: toggle,
    onRemove,
    onStepKeyDown,
    onInsert: options.readOnly ? undefined : actions.insert,
  };
}

/** 选中、播报与结构变更动作的接线 */
function useFlowWiring(
  props: FlowBuilderProps,
  control: FlowStepsControl,
  labels: FlowBuilderLabels,
) {
  const rootRef = useRef<HTMLDivElement>(null);
  const { selectedId, select, toggle } = useFlowSelect(
    props.selected,
    props.defaultSelected ?? null,
    props.onSelect,
  );
  const { message, announce } = useFlowAnnouncement();
  const requestFocus = useFlowFocusAfterRemove(rootRef);
  const actions = useFlowActions({ control, selectedId, select, announce, requestFocus, labels });
  return { rootRef, selectedId, select, toggle, message, actions };
}

export function useFlowController(props: FlowBuilderProps): FlowController {
  const { onRun, steps: controlledSteps, defaultSteps, onStepsChange, status } = props;
  const labels = useMemo(
    () => ({ ...DEFAULT_FLOW_BUILDER_LABELS, ...props.labels }),
    [props.labels],
  );
  const readOnly = Boolean(props.readOnly || props.disabled);
  const canvasRef = useRef<HTMLDivElement>(null);
  const uid = useId();
  const control = useFlowSteps(controlledSteps, defaultSteps, onStepsChange);
  const { steps } = control;
  const wiring = useFlowWiring(props, control, labels);
  const timing = useFlowTiming(status);
  const pan = useFlowPan(canvasRef);
  useFlowCenter(canvasRef, timing.activeId);
  const ctx = useFlowTreeContext({ props, steps, timing, labels, uid, readOnly, ...wiring });
  const entries = flowEntries(steps);
  const count = entries.length;
  const running = ctx.running;
  return {
    rootRef: wiring.rootRef,
    canvasRef,
    pan,
    steps,
    labels,
    count,
    running,
    runDisabled: Boolean(props.disabled) || (!running && (!onRun || count < 2)),
    showRun: Boolean(onRun) || running,
    summary: flowSummary(entries, status, labels),
    canUndo: control.canUndo && !readOnly,
    message: wiring.message,
    ctx,
    onUndo: wiring.actions.undo,
  };
}
