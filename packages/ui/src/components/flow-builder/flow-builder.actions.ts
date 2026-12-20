/**
 * FlowBuilder 的结构变更动作：插入、排序、删除、撤销，各自带播报与焦点请求。
 */
import { useCallback } from "react";
import type { FlowStepsControl } from "./flow-builder.hooks.js";
import {
  flowEntries,
  flowFromTemplate,
  flowInsert,
  flowMove,
  flowRemove,
} from "./flow-builder.model.js";
import type { FlowBuilderLabels, FlowTemplate } from "./flow-builder.types.js";

export interface FlowActionsOptions {
  control: FlowStepsControl;
  selectedId: string | null;
  select: (id: string | null) => void;
  announce: (text: string) => void;
  requestFocus: (id: string | null) => void;
  labels: FlowBuilderLabels;
}

export interface FlowActions {
  insert: (pathId: string | null, index: number, template: FlowTemplate) => void;
  move: (id: string, delta: -1 | 1) => void;
  remove: (id: string) => void;
  undo: () => void;
}

export function useFlowActions(options: FlowActionsOptions): FlowActions {
  const { control, selectedId, select, announce, requestFocus, labels } = options;
  const { steps, commit } = control;
  const insert = useCallback(
    (pathId: string | null, index: number, template: FlowTemplate) => {
      const step = flowFromTemplate(template, labels);
      commit(flowInsert(steps, { pathId, index }, step));
      announce(labels.announceAdded(step.title));
      requestFocus(step.id);
    },
    [steps, commit, announce, requestFocus, labels],
  );
  const move = useCallback(
    (id: string, delta: -1 | 1) => {
      const next = flowMove(steps, id, delta);
      if (next === steps) return;
      commit(next);
      requestFocus(id);
    },
    [steps, commit, requestFocus],
  );
  const remove = useCallback(
    (id: string) => {
      const target = flowEntries(steps).find((entry) => entry.step.id === id);
      const result = flowRemove(steps, id);
      commit(result.steps);
      if (selectedId === id) select(null);
      announce(labels.announceRemoved(target?.step.title ?? id));
      requestFocus(result.focusId);
    },
    [steps, commit, selectedId, select, announce, requestFocus, labels],
  );
  const undo = useCallback(() => {
    control.undo();
    announce(labels.announceUndone);
  }, [control, announce, labels]);
  return { insert, move, remove, undo };
}
