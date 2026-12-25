"use client";

import { ModelCascade, type ModelCascadeRequest } from "@matt-ui/motion";
import { Button } from "@matt-ui/ui";
import { useCallback, useEffect, useState } from "react";
import {
  MODEL_CASCADE_INITIAL_REQUESTS,
  MODEL_CASCADE_SAMPLE_DATA,
  MODEL_CASCADE_STREAM_EVENTS,
} from "./data";

function useLiveCascadeStream(streaming: boolean) {
  const [requests, setRequests] = useState<readonly ModelCascadeRequest[]>(
    MODEL_CASCADE_INITIAL_REQUESTS,
  );
  const [cursor, setCursor] = useState<number>(0);

  useEffect(() => {
    if (!streaming) return;
    const timer = window.setInterval(() => {
      setCursor((prev) => {
        const tpl = MODEL_CASCADE_STREAM_EVENTS[prev % MODEL_CASCADE_STREAM_EVENTS.length];
        if (tpl) {
          const item: ModelCascadeRequest = { ...tpl, id: `mc-live-${prev + 1}` };
          setRequests((list) => [...list, item].slice(-120));
        }
        return prev + 1;
      });
    }, 3200);
    return () => window.clearInterval(timer);
  }, [streaming]);

  const resetStream = useCallback(() => {
    setRequests(MODEL_CASCADE_INITIAL_REQUESTS);
    setCursor(0);
  }, []);

  return { requests, cursor, resetStream };
}

export default function ModelCascadeBasicDemo() {
  const [streaming, setStreaming] = useState<boolean>(true);
  const { requests, cursor, resetStream } = useLiveCascadeStream(streaming);

  return (
    <div className="mx-auto flex w-full max-w-[772px] flex-col items-center gap-3 p-2">
      <div className="flex w-full flex-wrap items-center justify-between gap-2 text-xs text-muted-foreground">
        <span>
          实时票据级联路由 · 已流转 <strong className="font-mono text-foreground">{cursor}</strong>{" "}
          条新单据（观察早退与逐级升级路径点亮）
        </span>
        <div className="flex items-center gap-2">
          <Button size="sm" variant="outline" onClick={() => setStreaming((prev) => !prev)}>
            {streaming ? "暂停流转" : "继续流转"}
          </Button>
          <Button size="sm" variant="outline" onClick={resetStream}>
            重置
          </Button>
        </div>
      </div>

      <ModelCascade data={{ ...MODEL_CASCADE_SAMPLE_DATA, requests }} />
    </div>
  );
}
