import { useEffect, useReducer, useRef, useState } from "react";
import type {
  CaseModelBaseProps,
  CaseModelItem,
  CaseModelLabels,
  CaseTask,
} from "./case-model.types.js";
import { openCase, updateCase, type CaseAction, type CaseRun } from "./case-model.run.js";

export type CaseOptions = Pick<
  CaseModelBaseProps,
  | "onPlan"
  | "onApprove"
  | "onRestart"
  | "autoApprove"
  | "loop"
  | "paused"
  | "defaultPaused"
  | "onPausedChange"
> & { labels: CaseModelLabels };
function useCaseTimer(
  run: CaseRun,
  hold: boolean,
  loop: boolean,
  dispatch: (action: CaseAction) => void,
) {
  const clock = useRef({ run, elapsed: 0 });
  useEffect(() => {
    if (clock.current.run !== run) clock.current = { run, elapsed: 0 };
    const active = clock.current;
    const delay = run.closed ? (loop ? 3200 : Infinity) : run.next - run.now;
    if (hold || !Number.isFinite(delay)) return;
    const start = performance.now();
    const timer = setTimeout(
      () => dispatch({ type: run.closed ? "restart" : "tick" }),
      Math.max(0, delay - active.elapsed),
    );
    return () => {
      clearTimeout(timer);
      active.elapsed += performance.now() - start;
    };
  }, [run, hold, loop, dispatch]);
}
/** 暂停状态：受控 paused 优先，否则使用内部状态 */
function usePaused({ paused, defaultPaused, onPausedChange }: CaseOptions) {
  const [inner, setInner] = useState(defaultPaused ?? false);
  const value = paused ?? inner;
  const setPaused = (next: boolean) => {
    if (paused === undefined) setInner(next);
    onPausedChange?.(next);
  };
  return [value, setPaused] as const;
}
export function useCaseRun(file: CaseModelItem, options: CaseOptions) {
  const { autoApprove = false, loop = true } = options;
  const [run, dispatch] = useReducer(
    (state: CaseRun, action: CaseAction) => updateCase(state, action, file, autoApprove),
    file,
    (f) => openCase(f, autoApprove),
  );
  const [paused, setPaused] = usePaused(options);
  const [opened, setOpened] = useState<string | null>(null);
  const [current, setCurrent] = useState(file.id);
  if (current !== file.id) {
    setCurrent(file.id);
    setOpened(null);
    dispatch({ type: "restart" });
  }
  useCaseTimer(run, paused || opened !== null, loop, dispatch);
  function act(type: "approve" | "plan", task: CaseTask) {
    dispatch({ type, task });
    if (type === "plan") options.onPlan?.(task.id);
    else options.onApprove?.(task.id);
  }
  function restart() {
    setOpened(null);
    dispatch({ type: "restart" });
    options.onRestart?.(file.id);
  }
  return {
    file,
    run,
    act,
    opened,
    setOpened,
    paused,
    setPaused,
    restart,
    labels: options.labels,
    canApprove: Boolean(options.onApprove),
    canPlan: Boolean(options.onPlan),
  };
}
export type CaseView = ReturnType<typeof useCaseRun>;
