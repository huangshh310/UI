/**
 * FlowBuilder 的状态钩子：受控/非受控步骤与选中、撤销栈、运行计时、礼貌播报。
 */
import { useCallback, useEffect, useRef, useState } from "react";
import type { FlowStatusMap, FlowStep } from "./flow-builder.types.js";

/** 受控优先、内部兜底的值 */
export function useFlowValue<T>(controlled: T | undefined, initial: T): [T, (next: T) => void] {
  const [inner, setInner] = useState<T>(initial);
  const value = controlled !== undefined ? controlled : inner;
  const set = useCallback(
    (next: T) => {
      if (controlled === undefined) setInner(next);
    },
    [controlled],
  );
  return [value, set];
}

export interface FlowStepsControl {
  steps: FlowStep[];
  /** 提交一次结构变更：入撤销栈、更新值并回调 */
  commit: (next: FlowStep[]) => void;
  undo: () => void;
  canUndo: boolean;
}

export function useFlowSteps(
  controlled: FlowStep[] | undefined,
  defaultSteps: FlowStep[] | undefined,
  onStepsChange: ((steps: FlowStep[]) => void) | undefined,
): FlowStepsControl {
  const [steps, setSteps] = useFlowValue<FlowStep[]>(controlled, defaultSteps ?? []);
  const history = useRef<FlowStep[][]>([]);
  const [canUndo, setCanUndo] = useState(false);
  const commit = useCallback(
    (next: FlowStep[]) => {
      history.current.push(steps);
      setCanUndo(true);
      setSteps(next);
      onStepsChange?.(next);
    },
    [steps, setSteps, onStepsChange],
  );
  const undo = useCallback(() => {
    const previous = history.current.pop();
    if (!previous) return;
    setCanUndo(history.current.length > 0);
    setSteps(previous);
    onStepsChange?.(previous);
  }, [setSteps, onStepsChange]);
  return { steps, commit, undo, canUndo };
}

export interface FlowTiming {
  /** 每步耗时（ms）；运行中的步骤给已耗时 */
  elapsed: Record<string, number>;
  activeId?: string;
}

interface TimingState {
  starts: Record<string, number>;
  finals: Record<string, number>;
  now: number;
}

/** 从 status 快照推进计时：running 记开始，离开 running 记结束 */
function advanceTiming(
  state: TimingState,
  status: FlowStatusMap | undefined,
  now: number,
): TimingState {
  // 只保留本轮快照中的计时，停止或重跑时不继承上次耗时。
  const starts: Record<string, number> = Object.create(null);
  const finals: Record<string, number> = Object.create(null);
  for (const [id, value] of Object.entries(status ?? {})) {
    const start = Object.hasOwn(state.starts, id) ? state.starts[id] : undefined;
    if (value === "running") {
      starts[id] = start ?? now;
    } else if (value === "done" || value === "failed") {
      if (start !== undefined) finals[id] = now - start;
      else if (Object.hasOwn(state.finals, id)) finals[id] = state.finals[id]!;
    }
  }
  return { starts, finals, now };
}

/**
 * 从 status 变化测量每步耗时。状态快照在渲染期推进（adjust-state-during-render），
 * 运行中由 100ms 心跳驱动刷新；结束后保留最终值。
 */
export function useFlowTiming(status: FlowStatusMap | undefined): FlowTiming {
  const [state, setState] = useState<TimingState>({ starts: {}, finals: {}, now: 0 });
  const [seen, setSeen] = useState<FlowStatusMap | undefined>(undefined);
  // 渲染期对齐状态快照（adjust-state-during-render）：计时起点取自状态变化这一外部事件
  if (seen !== status) {
    setSeen(status);
    setState((current) => advanceTiming(current, status, performance.now()));
  }
  const activeId = Object.keys(state.starts)[0];
  useEffect(() => {
    if (activeId === undefined) return undefined;
    const timer = window.setInterval(() => {
      setState((current) => ({ ...current, now: performance.now() }));
    }, 100);
    return () => window.clearInterval(timer);
  }, [activeId]);

  if (activeId === undefined) return { elapsed: state.finals };
  const elapsed: Record<string, number> = Object.assign(Object.create(null), state.finals);
  for (const [id, start] of Object.entries(state.starts)) {
    elapsed[id] = Math.max(0, state.now - start);
  }
  return { elapsed, activeId };
}

/** 礼貌播报：运行结果、删除与撤销 */
export function useFlowAnnouncement() {
  const [message, setMessage] = useState("");
  const announce = useCallback((text: string) => setMessage(text), []);
  return { message, announce };
}
