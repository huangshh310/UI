import { cn } from "@matt-ui/utils";
import { ChevronLeft, ChevronRight, Pause, Play } from "lucide-react";
import { useReducedMotion } from "motion/react";
import { useEffect, useState, useSyncExternalStore } from "react";
import type {
  DecisionPipelineBaseProps,
  DecisionPipelineLabels,
  PipeRun,
} from "./decision-pipeline.types.js";
import { pipeButton } from "./decision-pipeline.variants.js";

const subscribeMotion = () => () => {};

export interface Progress {
  /** 当前请求索引 */
  index: number;
  /** 已完成的步骤数 */
  progress: number;
  playing: boolean;
  change: (by: number) => void;
  toggle: () => void;
  /** 当前展开的阶段 id */
  expanded: string | null;
  expand: (stage: string | null) => void;
}

function useReduced() {
  const motionPreference = useReducedMotion();
  return useSyncExternalStore(
    subscribeMotion,
    () => motionPreference,
    () => false,
  );
}

/** 展开阶段：支持受控与非受控 */
function useExpanded(props: DecisionPipelineBaseProps) {
  const [inner, setInner] = useState(props.defaultExpandedStage ?? null);
  const expanded = props.expandedStage === undefined ? inner : props.expandedStage;
  const expand = (stage: string | null) => {
    if (props.expandedStage === undefined) setInner(stage);
    props.onExpandedStageChange?.(stage);
  };
  return { expanded, expand };
}

/** 请求轮播与逐步推进：当前请求索引支持受控与非受控，切换请求时步骤进度归零 */
export function useProgress(
  runs: readonly PipeRun[],
  count: number,
  props: DecisionPipelineBaseProps,
): Progress {
  const reduced = useReduced();
  const size = runs.length;
  const [manual, setManual] = useState<boolean>();
  const [innerIndex, setInnerIndex] = useState(props.defaultActiveIndex ?? 0);
  const [tick, setTick] = useState({ index: -1, steps: 0 });
  const { expanded, expand } = useExpanded(props);
  const index = (props.activeIndex ?? innerIndex) % Math.max(1, size);
  const playing = manual ?? ((props.autoPlay ?? true) && !reduced);
  const steps = tick.index === index ? tick.steps : 0;
  const progress = playing && !reduced ? Math.min(steps, count) : count;
  const { activeIndex, onActiveIndexChange } = props;
  useEffect(() => {
    if (!playing || expanded !== null || !size) return;
    const id = setTimeout(
      () => {
        if (progress < count) {
          setTick({ index, steps: progress + 1 });
          return;
        }
        const next = (index + 1) % size;
        if (activeIndex === undefined) setInnerIndex(next);
        onActiveIndexChange?.(next, runs[next]!);
      },
      progress < count ? 850 : 3200,
    );
    return () => clearTimeout(id);
  }, [size, count, playing, expanded, progress, index, runs, activeIndex, onActiveIndexChange]);
  function change(by: number) {
    const next = (index + size + by) % size;
    if (activeIndex === undefined) setInnerIndex(next);
    onActiveIndexChange?.(next, runs[next]!);
    if (expanded !== null) expand(null);
  }
  return {
    index,
    progress,
    playing,
    change,
    toggle: () => setManual(!playing),
    expanded,
    expand,
  };
}

interface PlaybackProps {
  progress: Progress;
  size: number;
  labels: DecisionPipelineLabels;
}

export function Playback({ progress, size, labels }: PlaybackProps) {
  const { playing, toggle, change, index } = progress;
  const Icon = playing ? Pause : Play;
  return (
    <>
      {" "}
      <button
        type="button"
        className={cn(pipeButton, "inline-flex items-center gap-1")}
        onClick={toggle}
      >
        <Icon aria-hidden size={13} />
        {playing ? labels.pause : labels.play}
      </button>
      {!playing && (
        <>
          <button
            type="button"
            className={pipeButton}
            aria-label={labels.previous}
            onClick={() => change(-1)}
          >
            <ChevronLeft size={14} />
          </button>
          {labels.position(index + 1, size)}
          <button
            type="button"
            className={pipeButton}
            aria-label={labels.next}
            onClick={() => change(1)}
          >
            <ChevronRight size={14} />
          </button>
        </>
      )}
    </>
  );
}
