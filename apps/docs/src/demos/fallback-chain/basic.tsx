"use client";

import { FallbackChain } from "@matt-ui/motion";
import { useEffect, useState } from "react";
import { attemptsAtTime, FALLBACK_REQUEST_END, FALLBACK_RESPONSE_END } from "./data";

function useReplay(ms: number, tick: React.Dispatch<React.SetStateAction<number>>) {
  const running = ms < 10000;
  useEffect(() => {
    if (!running) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      const frame = requestAnimationFrame(() => tick(10000));
      return () => cancelAnimationFrame(frame);
    }
    const timer = setInterval(() => tick((t) => t + 100), 100);
    return () => clearInterval(timer);
  }, [running, tick]);
}

export default function FallbackChainBasicDemo() {
  const [ms, tick] = useState(0);
  const [fail, setFail] = useState(false);
  const running = ms < 10000;
  useReplay(ms, tick);

  function retry() {
    setFail(false);
    tick(0);
  }

  return (
    <div className="grid w-full min-w-0 gap-3">
      <FallbackChain
        title="汇总支持工单"
        data={{
          route: "openrouter/auto",
          request: FALLBACK_REQUEST_END,
          response: FALLBACK_RESPONSE_END,
          attempts: attemptsAtTime(ms, fail),
        }}
        now={ms}
        onRetry={retry}
      />
      {!running && (
        <div className="flex justify-center gap-3 text-xs text-muted-foreground">
          <button
            type="button"
            className="cursor-pointer rounded-md px-2 py-1 ring-1 ring-border"
            onClick={retry}
          >
            重播
          </button>
          <button
            type="button"
            className="cursor-pointer rounded-md px-2 py-1 ring-1 ring-border"
            onClick={() => {
              setFail(true);
              tick(10000);
            }}
          >
            模拟全部失败
          </button>
        </div>
      )}
    </div>
  );
}
