"use client";

import {
  ResponseStream,
  type ResponseFeedback,
  type ResponseSteer,
  type ResponseSteerKind,
  type ResponseStreamStatus,
} from "@matt-ui/motion";
import { useEffect, useState, type Dispatch, type SetStateAction } from "react";
import { AUTO_STEER_ITEM, BASIC_BEND_OFFSET, BASIC_FULL_TEXT, INITIAL_QUEUED_STEER } from "./data";

function applyDemoTick(
  next: number,
  setSteers: Dispatch<SetStateAction<ResponseSteer[]>>,
  setStreamStatus: Dispatch<SetStateAction<ResponseStreamStatus>>,
) {
  if (next === 46) {
    setSteers((items) =>
      items.some((i) => i.id === AUTO_STEER_ITEM.id) ? items : [AUTO_STEER_ITEM, ...items],
    );
  }
  if (next >= BASIC_BEND_OFFSET) {
    setSteers((items) => {
      const rest = items.filter((i) => i.id !== AUTO_STEER_ITEM.id);
      return rest.some((i) => i.id === INITIAL_QUEUED_STEER.id)
        ? rest
        : [...rest, INITIAL_QUEUED_STEER];
    });
  }
  if (next >= BASIC_FULL_TEXT.length) setStreamStatus("done");
}

function useDemoPlayback() {
  const [cursor, setCursor] = useState(0);
  const [streamStatus, setStreamStatus] = useState<ResponseStreamStatus>("streaming");
  const [dismissed, setDismissed] = useState(false);
  const [steers, setSteers] = useState<ResponseSteer[]>([]);
  const [feedback, setFeedback] = useState<ResponseFeedback>(null);

  useEffect(() => {
    if (streamStatus !== "streaming" || dismissed) return;
    const timer = window.setInterval(() => {
      setCursor((prev) => {
        const next = Math.min(BASIC_FULL_TEXT.length, prev + 2);
        applyDemoTick(next, setSteers, setStreamStatus);
        return next;
      });
    }, 65);
    return () => window.clearInterval(timer);
  }, [streamStatus, dismissed]);

  const restart = () => {
    setDismissed(false);
    setCursor(0);
    setSteers([]);
    setFeedback(null);
    setStreamStatus("streaming");
  };
  const addSteer = (text: string, kind: ResponseSteerKind) => {
    setSteers((items) => [...items, { id: `u-${Date.now()}`, text, kind }]);
  };
  const removeSteer = (id: string) => setSteers((items) => items.filter((item) => item.id !== id));

  return {
    cursor,
    streamStatus,
    dismissed,
    steers,
    feedback,
    setStreamStatus,
    setDismissed,
    setFeedback,
    restart,
    addSteer,
    removeSteer,
  };
}

function DismissedNotice({ onRestart }: { onRestart: () => void }) {
  return (
    <div className="flex items-center justify-between rounded-lg bg-card px-3.5 py-2.5 text-xs text-muted-foreground shadow-xs ring-1 ring-border">
      <span>该条回答已移除。</span>
      <button
        type="button"
        onClick={onRestart}
        className="cursor-pointer rounded-md border-0 bg-muted px-2.5 py-1 font-sans text-xs font-medium text-card-foreground hover:bg-accent focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-ring"
      >
        重新播放
      </button>
    </div>
  );
}

export default function ResponseStreamBasic() {
  const demo = useDemoPlayback();
  const elapsedMs = Math.max(400, Math.round((demo.cursor / BASIC_FULL_TEXT.length) * 6400));
  const tokens = Math.max(1, Math.round((demo.cursor / BASIC_FULL_TEXT.length) * 182));

  return (
    <div className="mx-auto flex w-full max-w-[32.5rem] flex-col gap-3">
      <div className="flex justify-end">
        <div className="max-w-[85%] rounded-lg bg-card px-3.5 py-2 text-sm leading-5 text-card-foreground shadow-xs ring-1 ring-border">
          新的计费页面应该怎么分步上线？
        </div>
      </div>
      {demo.dismissed ? (
        <DismissedNotice onRestart={demo.restart} />
      ) : (
        <ResponseStream
          data={{
            text: BASIC_FULL_TEXT.slice(0, demo.cursor),
            streamStatus: demo.streamStatus,
            agent: { id: "compass", name: "Compass" },
            steer: demo.steers,
            bends:
              demo.cursor >= BASIC_BEND_OFFSET
                ? [{ at: BASIC_BEND_OFFSET, text: "再精简一些" }]
                : undefined,
            meta: { ms: elapsedMs, tokens },
          }}
          showRate
          feedback={demo.feedback}
          onStop={() => demo.setStreamStatus("stopped")}
          onContinue={() => demo.setStreamStatus("streaming")}
          onRetry={() => demo.setStreamStatus("streaming")}
          onDismiss={() => demo.setDismissed(true)}
          onRemoveSteer={demo.removeSteer}
          onSteer={demo.addSteer}
          onCopy={() => {}}
          onRegenerate={demo.restart}
          onFeedbackChange={demo.setFeedback}
        />
      )}
    </div>
  );
}
