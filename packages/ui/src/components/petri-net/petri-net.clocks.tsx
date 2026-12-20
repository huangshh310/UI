import { type Dispatch, useEffect, useRef } from "react";
import {
  type PetriAction,
  petriReadyCount,
  type PetriState,
  type PetriStepModel,
} from "./petri-net.model.js";

interface PetriClockProps {
  duration: number;
  paused: boolean;
  onElapsed: () => void;
}

// 时钟按阶段挂载，暂停时保留已经过的时间，其他分支更新不会重启当前计时。
function PetriClock({ duration, paused, onElapsed }: PetriClockProps) {
  const elapsed = useRef(0);
  const notify = useRef(onElapsed);
  useEffect(() => {
    notify.current = onElapsed;
  }, [onElapsed]);
  useEffect(() => {
    if (paused) return;
    const start = performance.now();
    const handle = setTimeout(() => notify.current(), Math.max(0, duration - elapsed.current));
    return () => {
      clearTimeout(handle);
      elapsed.current += performance.now() - start;
    };
  }, [duration, paused]);
  return null;
}

interface PetriClocksProps {
  state: PetriState;
  initial: PetriState;
  steps: Map<string, PetriStepModel>;
  dispatch: Dispatch<PetriAction>;
  paused: boolean;
  pace: number;
  loop: boolean;
  onFire?: (id: string) => void;
}

export function PetriClocks(props: PetriClocksProps) {
  const { state, initial, steps, dispatch, paused, pace, loop, onFire } = props;
  const { active, queue } = state;
  const previous = useRef(initial.active);
  useEffect(() => {
    for (const id of active.keys()) {
      if (!previous.current.has(id)) onFire?.(id);
    }
    previous.current = active;
  }, [active, onFire]);

  if (!active.size && !queue.length && initial.queue.length && loop) {
    return (
      <PetriClock
        duration={pace * 3}
        paused={paused}
        onElapsed={() => dispatch({ type: "reset", initial })}
      />
    );
  }
  return (
    <>
      {Array.from(active, ([id, phase]) => (
        <PetriClock
          key={`${phase}-${id}`}
          duration={phase === "working" ? pace * 2 : pace}
          paused={paused}
          onElapsed={() => dispatch({ type: "advance", step: steps.get(id)! })}
        />
      ))}
      {Array.from(new Set(queue[0]), (id) => {
        const step = steps.get(id)!;
        if (active.has(id) || petriReadyCount(step, state) < step.inputs.length) return null;
        return (
          <PetriClock
            key={id}
            duration={step.person ? pace * 3 : pace}
            paused={paused}
            onElapsed={() => dispatch({ type: "start", step })}
          />
        );
      })}
    </>
  );
}
