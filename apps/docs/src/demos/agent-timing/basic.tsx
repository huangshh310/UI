"use client";

import { AgentTiming } from "@matt-ui/ui";
import { Pause, Play, RotateCcw } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { CART_FIX_TIMING_DATA, REPLAY_DURATION } from "./data";

function useTimingReplay() {
  const root = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);
  const [paused, setPaused] = useState(false);
  const [now, setNow] = useState(0);
  const ended = now >= REPLAY_DURATION;

  useEffect(() => {
    const motion = matchMedia("(prefers-reduced-motion: reduce)");
    function reduce() {
      if (motion.matches) setNow(REPLAY_DURATION);
    }
    reduce();
    motion.addEventListener("change", reduce);
    const observer = new IntersectionObserver(([e]) => setVisible(Boolean(e?.isIntersecting)));
    if (root.current) observer.observe(root.current);
    return () => {
      observer.disconnect();
      motion.removeEventListener("change", reduce);
    };
  }, []);

  useEffect(() => {
    if (!visible || paused || ended) return;
    let last = performance.now();
    const timer = window.setInterval(() => {
      const time = performance.now();
      const delta = (time - last) / 500;
      last = time;
      setNow((n) => Math.min(REPLAY_DURATION, n + delta));
    }, 50);
    return () => window.clearInterval(timer);
  }, [visible, paused, ended]);

  return {
    root,
    now,
    ended,
    paused,
    replay: () => {
      setNow(0);
      setPaused(false);
    },
    toggle: () => setPaused((p) => !p),
  };
}

export default function AgentTimingBasic() {
  const { root, now, ended, paused, toggle, replay } = useTimingReplay();
  const Icon = paused ? Play : Pause;
  const action =
    "inline-flex cursor-pointer items-center gap-1.5 rounded-md border-0 bg-card px-2.5 py-1.5 font-sans text-xs text-muted-foreground shadow-xs ring-1 ring-border outline-none hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring";
  return (
    <div ref={root} className="mx-auto w-full max-w-[720px]">
      <AgentTiming
        title="修复购物车总价"
        data={CART_FIX_TIMING_DATA}
        now={ended ? undefined : now}
        duration={REPLAY_DURATION}
      />
      <div className="mt-4 flex justify-center gap-2">
        {!ended && (
          <button type="button" onClick={toggle} className={action}>
            <Icon aria-hidden size={12} />
            {paused ? "继续回放" : "暂停回放"}
          </button>
        )}
        <button type="button" onClick={replay} className={action}>
          <RotateCcw aria-hidden size={12} />
          重新播放
        </button>
      </div>
    </div>
  );
}
