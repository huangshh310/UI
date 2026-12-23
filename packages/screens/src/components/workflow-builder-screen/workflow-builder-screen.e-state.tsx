"use client";

/**
 * WorkflowBuilderScreen 运行控制器、画布状态聚合与操作 Hooks。
 */
import { useEffect, useMemo, useRef, useState } from "react";
import { resolveDataStatus, useAdaptedData } from "@matt-ui/ui/data-state";
import {
  buildInitialRunTraces,
  computeExecutionOrder,
  createBuilderNodeFromKind,
  DEFAULT_WORKFLOW_BUILDER_LABELS,
  isWorkflowBuilderDataEmpty,
  useBuilderControlledState,
} from "./workflow-builder-screen.a-model.js";
import type {
  WorkflowBuilderData,
  WorkflowBuilderEdge,
  WorkflowBuilderNode,
  WorkflowBuilderNodeKind,
  WorkflowBuilderRunStatus,
  WorkflowBuilderScreenProps,
  WorkflowBuilderStepTrace,
} from "./workflow-builder-screen.types.js";

const EMPTY_BUILDER_DATA: WorkflowBuilderData = { title: "", nodes: [], edges: [] };

const mergeBuilderNodes = (
  base: readonly WorkflowBuilderNode[],
  added: readonly WorkflowBuilderNode[],
  patches: Readonly<Record<string, WorkflowBuilderNode>>,
): readonly WorkflowBuilderNode[] =>
  [...base, ...added].map((node) => (Object.hasOwn(patches, node.id) ? patches[node.id]! : node));

const prefersReducedMotion = (): boolean =>
  typeof window !== "undefined" &&
  typeof window.matchMedia === "function" &&
  window.matchMedia("(prefers-reduced-motion: reduce)").matches;

const advanceStepTraces = (
  prev: readonly WorkflowBuilderStepTrace[],
  stepIndex: number,
): readonly WorkflowBuilderStepTrace[] =>
  prev.map((item, idx) => {
    if (idx <= stepIndex) return { ...item, status: "completed" };
    if (idx === stepIndex + 1) return { ...item, status: "running" };
    return item;
  });

const useBuilderRunController = (stepDelayMs: number) => {
  const [runStatus, setRunStatus] = useState<WorkflowBuilderRunStatus>("idle");
  const [traces, setTraces] = useState<readonly WorkflowBuilderStepTrace[]>([]);
  const timersRef = useRef<ReturnType<typeof setTimeout>[]>([]);

  const clearTimers = () => {
    for (const timer of timersRef.current) clearTimeout(timer);
    timersRef.current = [];
  };

  useEffect(
    () => () => {
      for (const timer of timersRef.current) clearTimeout(timer);
      timersRef.current = [];
    },
    [],
  );

  const resetRun = () => {
    clearTimers();
    setRunStatus("idle");
    setTraces([]);
  };

  const startRun = (
    orderedNodes: readonly WorkflowBuilderNode[],
    onRunWorkflow?: (items: readonly WorkflowBuilderStepTrace[]) => void,
  ) => {
    clearTimers();
    if (orderedNodes.length === 0) return;
    const effectiveDelay = prefersReducedMotion() ? 0 : Math.max(0, stepDelayMs);
    const completedNow = effectiveDelay === 0;
    const initialTraces = buildInitialRunTraces(orderedNodes, completedNow);
    setTraces(initialTraces);
    setRunStatus(completedNow ? "completed" : "running");
    onRunWorkflow?.(initialTraces);
    if (completedNow) return;

    orderedNodes.forEach((_, stepIndex) => {
      const timer = setTimeout(
        () => {
          setTraces((prev) => advanceStepTraces(prev, stepIndex));
          if (stepIndex === orderedNodes.length - 1) setRunStatus("completed");
        },
        (stepIndex + 1) * effectiveDelay,
      );
      timersRef.current.push(timer);
    });
  };

  return { runStatus, traces, startRun, resetRun };
};

export const useWorkflowBuilderState = <TSource,>(props: WorkflowBuilderScreenProps<TSource>) => {
  const adapted = useAdaptedData<WorkflowBuilderData, TSource>(props);
  const model = adapted ?? EMPTY_BUILDER_DATA;
  const labels = useMemo(
    () => ({ ...DEFAULT_WORKFLOW_BUILDER_LABELS, ...props.labels }),
    [props.labels],
  );
  const [addedNodes, setAddedNodes] = useState<readonly WorkflowBuilderNode[]>([]);
  const [addedEdges, setAddedEdges] = useState<readonly WorkflowBuilderEdge[]>([]);
  const [nodePatches, setNodePatches] = useState<Readonly<Record<string, WorkflowBuilderNode>>>({});
  const nodes = useMemo(
    () => mergeBuilderNodes(model.nodes, addedNodes, nodePatches),
    [model.nodes, addedNodes, nodePatches],
  );
  const edges = useMemo(() => [...model.edges, ...addedEdges], [model.edges, addedEdges]);
  const [selectedNodeId, setSelectedNodeId] = useBuilderControlledState(
    props.selectedNodeId,
    props.defaultSelectedNodeId ?? model.nodes[0]?.id ?? "",
    props.onSelectNode,
  );
  const run = useBuilderRunController(props.stepDelayMs ?? 240);
  const tracesById = useMemo(
    () => new Map(run.traces.map((trace) => [trace.nodeId, trace])),
    [run.traces],
  );
  const totalDurationMs = useMemo(
    () =>
      run.traces.reduce(
        (sum, item) => (item.status === "completed" ? sum + item.durationMs : sum),
        0,
      ),
    [run.traces],
  );

  return {
    model,
    labels,
    resolvedStatus: resolveDataStatus(props.status, isWorkflowBuilderDataEmpty(adapted)),
    nodes,
    edges,
    selectedNodeId,
    setSelectedNodeId,
    run,
    tracesById,
    totalDurationMs,
    setAddedNodes,
    setAddedEdges,
    setNodePatches,
  };
};

export const createWorkflowBuilderActions = <TSource,>(
  props: WorkflowBuilderScreenProps<TSource>,
  state: ReturnType<typeof useWorkflowBuilderState>,
) => ({
  onAddNode: (kind: WorkflowBuilderNodeKind, position?: { x: number; y: number }) => {
    const anchor =
      state.nodes.find((item) => item.id === state.selectedNodeId) ??
      state.nodes[state.nodes.length - 1];
    const created = createBuilderNodeFromKind(kind, state.nodes, state.labels, anchor, position);
    const createdEdge: WorkflowBuilderEdge | undefined = anchor
      ? { id: `wf-edge-${state.edges.length + 1}`, sourceId: anchor.id, targetId: created.id }
      : undefined;
    state.setAddedNodes((prev) => [...prev, created]);
    if (createdEdge) state.setAddedEdges((prev) => [...prev, createdEdge]);
    state.setSelectedNodeId(created.id);
    props.onAddNode?.(created, createdEdge);
  },
  onUpdateNode: (updated: WorkflowBuilderNode) => {
    state.setNodePatches((prev) => ({ ...prev, [updated.id]: updated }));
    props.onUpdateNode?.(updated);
  },
  onRunWorkflow: () => {
    const ordered = computeExecutionOrder(state.nodes, state.edges);
    state.run.startRun(ordered, props.onRunWorkflow);
  },
});
