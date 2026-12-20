"use client";

import { AgentSequence } from "@matt-ui/ui";
import { Pause, Play, RotateCcw } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { SEQUENCE_DELAYS, SEQUENCE_PARTICIPANTS, SEQUENCE_STEPS } from "./data";

const frames = SEQUENCE_STEPS.map((_, i) => SEQUENCE_STEPS.slice(0, i + 1));

function usePlayback() {
  const root = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);
  const [paused, setPaused] = useState(false);
  const [count, setCount] = useState(0);
  const done = count === SEQUENCE_STEPS.length;
  useEffect(() => {
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => {
      if (media.matches) setCount(SEQUENCE_STEPS.length);
    };
    update();
    media.addEventListener("change", update);
    const observer = new IntersectionObserver(([entry]) => setVisible(!!entry?.isIntersecting));
    observer.observe(root.current!);
    return () => {
      observer.disconnect();
      media.removeEventListener("change", update);
    };
  }, []);
  useEffect(() => {
    if (!visible || paused || done) return;
    const timer = setTimeout(() => setCount(count + 1), SEQUENCE_DELAYS[count]);
    return () => clearTimeout(timer);
  }, [count, done, paused, visible]);
  function toggle() {
    if (done) {
      setCount(0);
      setPaused(false);
    } else setPaused(!paused);
  }
  return { root, done, paused, count, toggle };
}

export default function AgentSequenceBasic() {
  const { root, done, paused, count, toggle } = usePlayback();
  const Icon = done ? RotateCcw : paused ? Play : Pause;
  return (
    <div ref={root} className="mx-auto w-full max-w-[760px]">
      <div className="min-h-[700px]">
        <AgentSequence
          title="修复结账页崩溃"
          data={{
            participants: SEQUENCE_PARTICIPANTS,
            messages: frames[count - 1] ?? [],
          }}
          running={!done && !paused}
        />
      </div>
      <div className="mt-2 flex justify-center">
        <button
          type="button"
          className="inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-lg border border-border bg-card px-3 text-xs text-muted-foreground shadow-xs outline-none hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring"
          onClick={toggle}
        >
          <Icon size={13} aria-hidden />
          {done ? "重新播放" : paused ? "继续播放" : "暂停播放"}
        </button>
      </div>
    </div>
  );
}
