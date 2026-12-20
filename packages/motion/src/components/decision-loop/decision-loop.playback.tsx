import { ChevronLeft, ChevronRight, Pause, Play } from "lucide-react";
import { useReducedMotion } from "motion/react";
import { useEffect, useState, useSyncExternalStore } from "react";
import type { DecisionLoopBaseProps, DecisionLoopLabels } from "./decision-loop.types.js";
import { loopButton } from "./decision-loop.variants.js";

const subscribeMotion = () => () => {};

type PlaybackOptions = Pick<
  DecisionLoopBaseProps,
  "activeIndex" | "defaultActiveIndex" | "onActiveIndexChange"
>;

export interface Playback {
  index: number;
  running: boolean;
  toggle: () => void;
  step: (delta: number) => void;
}

/** 事件轮播：当前索引支持受控与非受控，自动播放由内部计时器推进 */
export function usePlayback(size: number, auto: boolean, options: PlaybackOptions): Playback {
  const motionPreference = useReducedMotion();
  const reduced = useSyncExternalStore(
    subscribeMotion,
    () => motionPreference,
    () => false,
  );
  const [play, setPlay] = useState<boolean>();
  const [inner, setInner] = useState(options.defaultActiveIndex ?? 0);
  const running = play ?? (auto && !reduced);
  const count = Math.max(1, size);
  const index = (((options.activeIndex ?? inner) % count) + count) % count;
  const { activeIndex, onActiveIndexChange } = options;
  const go = (next: number) => {
    if (activeIndex === undefined) setInner(next);
    onActiveIndexChange?.(next);
  };
  // 每次换页后重新计时：受控模式下索引由外部回写，计时器读取的始终是最新索引
  useEffect(() => {
    if (!running || size < 2) return;
    const timer = setTimeout(() => {
      const next = (index + 1) % size;
      if (activeIndex === undefined) setInner(next);
      onActiveIndexChange?.(next);
    }, 4500);
    return () => clearTimeout(timer);
  }, [running, size, index, activeIndex, onActiveIndexChange]);
  function step(delta: number) {
    setPlay(false);
    go((index + delta + size) % size);
  }
  return { index, running, toggle: () => setPlay(!running), step };
}

interface ControlsProps extends Playback {
  size: number;
  labels: DecisionLoopLabels;
}

export function Controls({ step, running, toggle, index, size, labels }: ControlsProps) {
  const Icon = running ? Pause : Play;
  return (
    <div
      className="absolute top-2 right-2 flex items-center gap-1 text-muted-foreground"
      data-slot="decision-loop-controls"
    >
      {!running && (
        <>
          <button
            type="button"
            className={loopButton}
            onClick={() => step(-1)}
            aria-label={labels.previous}
          >
            <ChevronLeft size={12} />
          </button>
          <span className="sr-only">{labels.position(index + 1, size)}</span>
          <button
            type="button"
            className={loopButton}
            onClick={() => step(1)}
            aria-label={labels.next}
          >
            <ChevronRight size={12} />
          </button>
        </>
      )}
      <button
        type="button"
        className={loopButton}
        aria-label={running ? labels.pause : labels.play}
        onClick={toggle}
      >
        <Icon size={11} fill="currentColor" aria-hidden />
      </button>
    </div>
  );
}
