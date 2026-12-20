"use client";

import { AgentBoard, type BoardAgent } from "@matt-ui/ui";
import { Pause, Play, RotateCcw } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import {
  BOARD_AGENTS,
  BOARD_APPROVAL_UPDATE,
  BOARD_INITIAL_UPDATES,
  BOARD_OUTPUTS,
  BOARD_PROJECTS,
  BOARD_STREAM_UPDATES,
} from "./data";

const control =
  "inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-lg px-2 text-xs text-muted-foreground outline-none hover:bg-muted hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring";

const useUpdates = () => {
  const [updates, setUpdates] = useState(BOARD_INITIAL_UPDATES);
  const [paused, setPaused] = useState(false);
  const reviewed = updates.includes(BOARD_APPROVAL_UPDATE);
  const step = updates.length - BOARD_INITIAL_UPDATES.length - Number(reviewed);
  const next = BOARD_STREAM_UPDATES[step];
  useEffect(() => {
    if (paused || !next) return;
    const timer = window.setTimeout(() => setUpdates((current) => [...current, next]), 3000);
    return () => window.clearTimeout(timer);
  }, [paused, next]);
  const review = () => setUpdates((current) => [...current, BOARD_APPROVAL_UPDATE]);
  const reset = () => {
    setUpdates(BOARD_INITIAL_UPDATES);
    setPaused(false);
  };
  return { updates, reviewed, review, reset, paused, setPaused, finished: !next };
};

export default function AgentBoardBasic() {
  const { updates, reviewed, review, reset, paused, setPaused, finished } = useUpdates();
  const recent = updates.at(-1)?.agent;
  const active = useMemo(
    () =>
      BOARD_AGENTS.map((agent): BoardAgent => ({
        ...agent,
        status: !paused && !finished && recent === agent.id ? "working" : "idle",
      })),
    [paused, finished, recent],
  );
  const work = useMemo(
    () =>
      reviewed
        ? BOARD_PROJECTS.map((project) => ({ ...project, needs: undefined }))
        : BOARD_PROJECTS,
    [reviewed],
  );
  return (
    <div className="w-full min-w-0 max-w-[49rem]">
      <AgentBoard
        data={{ agents: active, projects: work, outputs: BOARD_OUTPUTS, updates }}
        onReview={review}
      />
      <div className="mt-4 flex items-center justify-end gap-1">
        {!finished && (
          <button type="button" className={control} onClick={() => setPaused(!paused)}>
            {paused ? (
              <Play aria-hidden="true" className="size-3.5" />
            ) : (
              <Pause aria-hidden="true" className="size-3.5" />
            )}
            {paused ? "继续" : "暂停"}
          </button>
        )}
        <button type="button" className={control} onClick={reset}>
          <RotateCcw aria-hidden="true" className="size-3.5" />
          重置
        </button>
      </div>
    </div>
  );
}
