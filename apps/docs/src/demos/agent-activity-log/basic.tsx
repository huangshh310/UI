"use client";

import { AgentActivityLog, type AgentActivityAnswer } from "@matt-ui/ui";
import { Pause, Play, RotateCcw, SkipForward } from "lucide-react";
import { useEffect, useState, useSyncExternalStore } from "react";
import { ACTIVITY_AGENTS, ACTIVITY_EVENTS, buildLogEntries } from "./data";

const START_COUNT = 7;
const APPROVAL_INDEX = ACTIVITY_EVENTS.length - 1;
const formatUtcTime = (at: Date) => at.toISOString().slice(11, 16);

const control =
  "inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-lg px-2 text-xs font-medium text-muted-foreground outline-none hover:bg-muted hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring";

const reducedMotion = () => window.matchMedia("(prefers-reduced-motion: reduce)");
const subscribe = (update: () => void) => {
  const query = reducedMotion();
  query.addEventListener("change", update);
  return () => query.removeEventListener("change", update);
};

const usePlayback = () => {
  const reduced = useSyncExternalStore(
    subscribe,
    () => reducedMotion().matches,
    () => false,
  );
  const [position, setCount] = useState(START_COUNT);
  const [paused, setPaused] = useState(false);
  const [answer, setAnswer] = useState<AgentActivityAnswer>();
  const count = reduced || answer ? Math.max(position, APPROVAL_INDEX) : position;
  useEffect(() => {
    if (paused || count >= APPROVAL_INDEX) return;
    const timer = window.setTimeout(() => setCount((value) => value + 1), 1600);
    return () => window.clearTimeout(timer);
  }, [count, paused]);
  return { count, paused, answer, reduced, setCount, setPaused, setAnswer };
};

const Playback = ({ replay }: { replay: () => void }) => {
  const { count, paused, answer, reduced, setCount, setPaused, setAnswer } = usePlayback();
  return (
    <div className="w-full min-w-0 max-w-[35rem]">
      <AgentActivityLog
        data={{ entries: buildLogEntries(count, answer), agents: ACTIVITY_AGENTS }}
        task="日期选择器 · 版本发布"
        formatDate={formatUtcTime}
        onAnswer={(_, value) => {
          setAnswer(value);
          if (value === "approved") setCount(ACTIVITY_EVENTS.length);
        }}
      />
      <div className="mt-2 flex flex-wrap items-center gap-1">
        {count < APPROVAL_INDEX && (
          <>
            <button type="button" className={control} onClick={() => setPaused(!paused)}>
              {paused ? (
                <Play aria-hidden="true" className="size-3.5" />
              ) : (
                <Pause aria-hidden="true" className="size-3.5" />
              )}
              {paused ? "继续" : "暂停"}
            </button>
            <button type="button" className={control} onClick={() => setCount(APPROVAL_INDEX)}>
              <SkipForward aria-hidden="true" className="size-3.5" />
              跳到审批
            </button>
          </>
        )}
        {(!reduced || answer) && (
          <button type="button" className={`${control} ml-auto`} onClick={replay}>
            <RotateCcw aria-hidden="true" className="size-3.5" />
            重播
          </button>
        )}
      </div>
    </div>
  );
};

export default function AgentActivityLogBasic() {
  const [run, setRun] = useState(0);
  return <Playback key={run} replay={() => setRun((value) => value + 1)} />;
}
