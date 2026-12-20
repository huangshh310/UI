"use client";

import { FeedbackMemory, type FeedbackMemoryData, type MemoryRule } from "@matt-ui/ui";
import { RotateCcw } from "lucide-react";
import { useEffect, useId, useMemo, useRef, useState } from "react";
import {
  FEEDBACK_HISTORY,
  LEARNED_RULES,
  MOBILE_FEEDBACK,
  SHORT_FEEDBACK,
  SUGGESTED_RULE,
  WRITER_AGENT,
} from "./data";

const pending = [...LEARNED_RULES, SUGGESTED_RULE];
const kept: MemoryRule[] = [...LEARNED_RULES, { ...SUGGESTED_RULE, state: "kept" }];
const first = [...FEEDBACK_HISTORY, { ...SHORT_FEEDBACK, rule: "length" }];
const all = [...first, { ...MOBILE_FEEDBACK, rule: "length" }];
const frames: (FeedbackMemoryData & { delay: number })[] = [
  { feedback: FEEDBACK_HISTORY, rules: LEARNED_RULES, delay: 1100 },
  { feedback: [...FEEDBACK_HISTORY, SHORT_FEEDBACK], rules: LEARNED_RULES, delay: 2200 },
  { feedback: first, rules: pending, delay: 2200 },
  { feedback: [...first, MOBILE_FEEDBACK], rules: pending, delay: 2200 },
  { feedback: all, rules: pending, delay: 4200 },
  { feedback: all, rules: kept, delay: 2600 },
];
const ready = 4;
function useFeedbackReplay() {
  const root = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);
  const [frame, setFrame] = useState(ready);
  const [manual, setManual] = useState(false);
  useEffect(() => {
    const motion = matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => {
      setFrame(motion.matches ? ready : 0);
      setManual(motion.matches);
    };
    update();
    motion.addEventListener("change", update);
    const observer = new IntersectionObserver(([entry]) => setVisible(!!entry?.isIntersecting));
    observer.observe(root.current!);
    return () => {
      observer.disconnect();
      motion.removeEventListener("change", update);
    };
  }, []);
  useEffect(() => {
    if (!visible || manual) return;
    const timer = window.setTimeout(
      () => setFrame((frame + 1) % frames.length),
      frames[frame]!.delay,
    );
    return () => clearTimeout(timer);
  }, [manual, visible, frame]);
  function takeOver() {
    setManual(true);
  }
  function reset() {
    setManual(true);
    setFrame(ready);
  }
  return { root, current: frames[frame]!, takeOver, reset };
}

const FeedbackMemoryBasic = () => {
  const instanceId = useId();
  const { root, current, takeOver, reset } = useFeedbackReplay();
  const [decision, setDecision] = useState<"keep" | "forget">();
  const rules = decision === "keep" ? kept : decision === "forget" ? LEARNED_RULES : current.rules;
  const data = useMemo(() => ({ feedback: current.feedback, rules }), [current.feedback, rules]);
  return (
    <div
      ref={root}
      className="relative mx-auto flex min-h-[392px] w-full min-w-0 max-w-[680px] items-center max-sm:-mx-6 max-sm:w-[calc(100%+3rem)] max-sm:shrink-0"
    >
      <FeedbackMemory
        aria-label={`Feedback memory ${instanceId}`}
        agent={WRITER_AGENT}
        data={data}
        onFocusCapture={takeOver}
        onPointerOver={(e) => {
          if (e.target instanceof Element && e.target.closest("button")) takeOver();
        }}
        onKeep={() => {
          takeOver();
          setDecision("keep");
        }}
        onForget={() => {
          takeOver();
          setDecision("forget");
        }}
      />
      {decision && (
        <button
          type="button"
          onClick={() => {
            reset();
            setDecision(undefined);
          }}
          className="absolute top-full right-0 mt-2 inline-flex h-7 items-center gap-1.5 rounded-md px-2 text-xs text-muted-foreground hover:bg-muted hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring"
        >
          <RotateCcw aria-hidden size={12} />
          重新演示
        </button>
      )}
    </div>
  );
};

export default FeedbackMemoryBasic;
