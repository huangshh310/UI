import { useEffect, useReducer, useRef, useState } from "react";
import type { CaseFile, CaseModelProps, CaseTask } from "./case-model.types.js";
import { openCase, updateCase, type CaseAction, type CaseRun } from "./case-model.run.js";

export type CaseOptions = Pick<CaseModelProps, "onPlan" | "onApprove" | "autoApprove" | "loop">;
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
export function useCaseRun(file: CaseFile, options: CaseOptions) {
  const { autoApprove = true, loop = true } = options;
  const [run, dispatch] = useReducer(
    (state: CaseRun, action: CaseAction) => updateCase(state, action, file, autoApprove),
    file,
    (f) => openCase(f, autoApprove),
  );
  const [paused, setPaused] = useState(false);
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
  }
  return { file, run, act, opened, setOpened, paused, setPaused, restart };
}
export type CaseView = ReturnType<typeof useCaseRun>;
