"use client";

import { AgentStateMachine } from "@matt-ui/ui";
import { Pause, Play, RotateCcw } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { MACHINE_AGENT, MACHINE_FRAMES, MACHINE_PLAYBACK_STEPS } from "./data";

function useMachineRun() {
  const root = useRef<HTMLDivElement>(null);
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const [visible, setVisible] = useState(false);
  const frame = MACHINE_FRAMES[index]!;
  const ended = index === MACHINE_FRAMES.length - 1;
  useEffect(() => {
    const media = matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => {
      if (media.matches) {
        setIndex(MACHINE_PLAYBACK_STEPS.indexOf("ask"));
        setPaused(true);
      }
    };
    update();
    media.addEventListener("change", update);
    const observer = new IntersectionObserver(([entry]) => setVisible(!!entry?.isIntersecting));
    observer.observe(root.current!);
    return () => {
      media.removeEventListener("change", update);
      observer.disconnect();
    };
  }, []);
  useEffect(() => {
    if (paused || ended || !visible) return;
    const delay =
      frame.current === "ask"
        ? 3400
        : frame.current === "delegate" || !index
          ? 2000
          : frame.current === "plan"
            ? 1400
            : 1600;
    const timer = setTimeout(() => setIndex(index + 1), delay);
    return () => clearTimeout(timer);
  }, [index, frame, paused, ended, visible]);
  function toggle() {
    if (ended) setIndex(0);
    setPaused(!ended && !paused);
  }
  return { frame, root, paused, ended, toggle, approve: () => setIndex(index + 1) };
}

export default function AgentStateMachineBasic() {
  const { frame, root, paused, ended, toggle, approve } = useMachineRun();
  const Icon = ended ? RotateCcw : paused ? Play : Pause;
  return (
    <div ref={root} className="mx-auto w-full max-w-[804px]">
      <AgentStateMachine agent={MACHINE_AGENT} data={frame} onApprove={approve} />
      <div className="mt-3 flex justify-center">
        <button
          type="button"
          className="inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-lg border border-border bg-card px-3 text-xs text-muted-foreground shadow-xs outline-none hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring"
          onClick={toggle}
        >
          <Icon aria-hidden size={13} />
          {ended ? "重新播放" : paused ? "继续播放" : "暂停播放"}
        </button>
      </div>
    </div>
  );
}
