"use client";

/**
 * SignaturePad 笔画状态机：受控/非受控值、笔画进行态、撤销/重做历史与清空。
 * 撤销历史在外部重置（受控 value 变化且非本组件提交）时作废，避免把用户未预期的数据改回去。
 */
import { useEffect, useRef, useState } from "react";
import { parseStrokes, serializeStrokes } from "./signature-pad-engine.js";
import type { Stroke, StrokePoint } from "./signature-pad-engine.js";
import type { SignaturePadProps } from "./signature-pad.types.js";

export interface StrokeMachine {
  strokes: Stroke[];
  activeStroke: Stroke | null;
  startStroke: (point: StrokePoint) => void;
  extendStroke: (point: StrokePoint) => void;
  endStroke: () => boolean;
  cancelStroke: () => void;
  undo: () => void;
  redo: () => void;
  clear: () => void;
  isEmpty: boolean;
  canUndo: boolean;
  canRedo: boolean;
}

type History = { undo: Stroke[][]; redo: Stroke[][] };
type SetStrokes = React.Dispatch<React.SetStateAction<Stroke | null>>;

interface StrokeActionDeps {
  strokes: Stroke[];
  activeStroke: Stroke | null;
  maxWidth?: number;
  setActiveStroke: SetStrokes;
  pushHistory: (snapshot: Stroke[]) => void;
  emit: (next: Stroke[]) => void;
  onStrokeEnd?: () => void;
}

/** 笔画生命周期动作：起笔/续笔/收笔，收笔时快照入撤销栈并提交 */
const buildStrokeActions = (deps: StrokeActionDeps) => ({
  startStroke: (point: StrokePoint) => {
    deps.setActiveStroke({ points: [point], width: deps.maxWidth ?? 3.2 });
  },
  extendStroke: (point: StrokePoint) => {
    deps.setActiveStroke((prev) => (prev ? { ...prev, points: [...prev.points, point] } : prev));
  },
  endStroke: () => {
    if (!deps.activeStroke || deps.activeStroke.points.length === 0) return false;
    deps.pushHistory(deps.strokes);
    deps.setActiveStroke(null);
    deps.emit([...deps.strokes, deps.activeStroke]);
    deps.onStrokeEnd?.();
    return true;
  },
});

interface HistoryActionDeps {
  strokes: Stroke[];
  history: History;
  setHistory: React.Dispatch<React.SetStateAction<History>>;
  setActiveStroke: SetStrokes;
  pushHistory: (snapshot: Stroke[]) => void;
  emit: (next: Stroke[]) => void;
}

/** 撤销/重做/清空动作：undo 与 redo 互相入栈，clear 视为一次可撤销提交 */
const buildHistoryActions = (deps: HistoryActionDeps) => ({
  undo: () => {
    const before = deps.history.undo.at(-1);
    if (!before) return;
    deps.setHistory({
      undo: deps.history.undo.slice(0, -1),
      redo: [...deps.history.redo, deps.strokes],
    });
    deps.emit(before);
  },
  redo: () => {
    const after = deps.history.redo.at(-1);
    if (!after) return;
    deps.setHistory({
      undo: [...deps.history.undo, deps.strokes],
      redo: deps.history.redo.slice(0, -1),
    });
    deps.emit(after);
  },
  clear: () => {
    if (deps.strokes.length === 0) return;
    deps.pushHistory(deps.strokes);
    deps.setActiveStroke(null);
    deps.emit([]);
  },
});

const EMPTY_JSON = serializeStrokes([]);

export const useSignatureStrokes = (props: SignaturePadProps): StrokeMachine => {
  const [innerJson, setInnerJson] = useState<string>(props.defaultValue ?? EMPTY_JSON);
  const currentJson = props.value !== undefined ? props.value : innerJson;
  const strokes = parseStrokes(currentJson) ?? [];

  const [activeStroke, setActiveStroke] = useState<Stroke | null>(null);
  const [history, setHistory] = useState<History>({ undo: [], redo: [] });
  // 本组件提交标记：区分「自己 emit 的值回流」与「外部重置」
  const selfEmittedRef = useRef(false);

  useEffect(() => {
    if (!selfEmittedRef.current) {
      setHistory({ undo: [], redo: [] });
      setActiveStroke(null);
    }
    selfEmittedRef.current = false;
    // oxlint-disable-next-line react/exhaustive-effect-dependencies -- 仅在值快照变化时重置历史，刻意只依赖 currentJson
  }, [currentJson]);

  const emit = (next: Stroke[]) => {
    const json = serializeStrokes(next);
    selfEmittedRef.current = true;
    if (props.value === undefined) setInnerJson(json);
    props.onValueChange?.(json);
  };

  const pushHistory = (snapshot: Stroke[]) =>
    setHistory((prev) => ({ undo: [...prev.undo, snapshot], redo: [] }));

  const shared = { strokes, setActiveStroke, pushHistory, emit };
  // oxlint-disable-next-line react/refs -- 误报：buildStrokeActions 仅接收值与回调，构建过程不读取任何 ref
  const strokeActions = buildStrokeActions({
    ...shared,
    activeStroke,
    maxWidth: props.maxWidth,
    onStrokeEnd: props.onStrokeEnd,
  });
  // oxlint-disable-next-line react/refs -- 误报：buildHistoryActions 仅接收值与回调，构建过程不读取任何 ref
  const historyActions = buildHistoryActions({ ...shared, history, setHistory });

  return {
    strokes,
    activeStroke,
    ...strokeActions,
    cancelStroke: () => setActiveStroke(null),
    ...historyActions,
    isEmpty: strokes.length === 0,
    canUndo: history.undo.length > 0,
    canRedo: history.redo.length > 0,
  };
};
