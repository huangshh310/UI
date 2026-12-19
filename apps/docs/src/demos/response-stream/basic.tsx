"use client";

import {
  ResponseStream,
  type ResponseFeedback,
  type ResponseSteer,
  type ResponseSteerKind,
  type ResponseStreamStatus,
} from "@matt-ui/motion";
import { useEffect, useState, type Dispatch, type SetStateAction } from "react";

const partOne =
  "建议分三步灰度上线新的计费页面：先通过功能开关向内部团队开放一周，观察错误率与首次支付耗时；确认稳定后放量至 10% 的新注册用户，同时保留旧页面作为回退入口，并按日对比转化率。";
const partTwo =
  "简版结论：先内部灰度，再放量 10%，连续一周转化率稳定后全量切换。接下来我会整理上线检查清单。";
const fullText = `${partOne}\n\n${partTwo}`;
const bendOffset = partOne.length + 2;
const initialQueued: ResponseSteer = {
  id: "q-finance",
  text: "顺便起草发给财务团队的同步邮件",
  kind: "queued",
};
const autoSteer: ResponseSteer = { id: "s-short", text: "再精简一些", kind: "steer" };

function applyDemoTick(
  next: number,
  setSteers: Dispatch<SetStateAction<ResponseSteer[]>>,
  setStatus: Dispatch<SetStateAction<ResponseStreamStatus>>,
) {
  if (next === 46) {
    setSteers((items) =>
      items.some((i) => i.id === autoSteer.id) ? items : [autoSteer, ...items],
    );
  }
  if (next >= bendOffset) {
    setSteers((items) => {
      const rest = items.filter((i) => i.id !== autoSteer.id);
      return rest.some((i) => i.id === initialQueued.id) ? rest : [...rest, initialQueued];
    });
  }
  if (next >= fullText.length) setStatus("done");
}

function useDemoPlayback() {
  const [cursor, setCursor] = useState(0);
  const [status, setStatus] = useState<ResponseStreamStatus>("streaming");
  const [dismissed, setDismissed] = useState(false);
  const [steers, setSteers] = useState<ResponseSteer[]>([]);
  const [feedback, setFeedback] = useState<ResponseFeedback>(null);

  useEffect(() => {
    if (status !== "streaming" || dismissed) return;
    const timer = window.setInterval(() => {
      setCursor((prev) => {
        const next = Math.min(fullText.length, prev + 2);
        applyDemoTick(next, setSteers, setStatus);
        return next;
      });
    }, 65);
    return () => window.clearInterval(timer);
  }, [status, dismissed]);

  const restart = () => {
    setDismissed(false);
    setCursor(0);
    setSteers([]);
    setFeedback(null);
    setStatus("streaming");
  };
  const addSteer = (text: string, kind: ResponseSteerKind) => {
    setSteers((items) => [...items, { id: `u-${Date.now()}`, text, kind }]);
  };
  const removeSteer = (id: string) => setSteers((items) => items.filter((item) => item.id !== id));

  return {
    cursor,
    status,
    dismissed,
    steers,
    feedback,
    setStatus,
    setDismissed,
    setFeedback,
    restart,
    addSteer,
    removeSteer,
  };
}

export function ResponseStreamBasic() {
  const demo = useDemoPlayback();
  const elapsedMs = Math.max(400, Math.round((demo.cursor / fullText.length) * 6400));
  const tokens = Math.max(1, Math.round((demo.cursor / fullText.length) * 182));

  return (
    <div className="mx-auto flex w-full max-w-[32.5rem] flex-col gap-3">
      <div className="flex justify-end">
        <div className="max-w-[85%] rounded-lg bg-card px-3.5 py-2 text-sm leading-5 text-card-foreground shadow-xs ring-1 ring-border">
          新的计费页面应该怎么分步上线？
        </div>
      </div>
      {demo.dismissed ? (
        <div className="flex items-center justify-between rounded-lg bg-card px-3.5 py-2.5 text-xs text-muted-foreground shadow-xs ring-1 ring-border">
          <span>该条回答已移除。</span>
          <button
            type="button"
            onClick={demo.restart}
            className="cursor-pointer rounded-md border-0 bg-muted px-2.5 py-1 font-sans text-xs font-medium text-card-foreground hover:bg-accent focus-visible:outline-2 focus-visible:outline-ring"
          >
            重新播放
          </button>
        </div>
      ) : (
        <ResponseStream
          text={fullText.slice(0, demo.cursor)}
          status={demo.status}
          agent={{ id: "compass", name: "Compass" }}
          steer={demo.steers}
          bends={demo.cursor >= bendOffset ? [{ at: bendOffset, text: "再精简一些" }] : undefined}
          meta={{ ms: elapsedMs, tokens }}
          showRate
          feedback={demo.feedback}
          onStop={() => demo.setStatus("stopped")}
          onContinue={() => demo.setStatus("streaming")}
          onRetry={() => demo.setStatus("streaming")}
          onDismiss={() => demo.setDismissed(true)}
          onRemoveSteer={demo.removeSteer}
          onSteer={demo.addSteer}
          onRegenerate={demo.restart}
          onFeedback={demo.setFeedback}
        />
      )}
    </div>
  );
}
