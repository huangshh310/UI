"use client";

import {
  ResponseStream,
  type ResponseSteer,
  type ResponseSteerKind,
  type ResponseStreamStatus,
} from "@matt-ui/motion";
import { useState } from "react";
import { EXTENSIONS_INITIAL_STEERS, EXTENSIONS_SAMPLE_TEXT } from "./data";

const stateLabels: Record<ResponseStreamStatus, string> = {
  streaming: "生成中",
  stopped: "已停止",
  failed: "失败",
  done: "完成",
};

export default function ResponseStreamExtensions() {
  const [streamStatus, setStreamStatus] = useState<ResponseStreamStatus>("failed");
  const [steers, setSteers] = useState<ResponseSteer[]>(EXTENSIONS_INITIAL_STEERS);

  const handleSteer = (text: string, kind: ResponseSteerKind) => {
    setSteers((items) => [...items, { id: `m-${Date.now()}`, text, kind }]);
  };

  return (
    <div className="mx-auto flex w-full max-w-[32.5rem] flex-col gap-4">
      <fieldset className="m-0 flex flex-wrap items-center gap-1.5 border-0 p-0">
        <legend className="sr-only">切换回答状态</legend>
        {(Object.keys(stateLabels) as ResponseStreamStatus[]).map((item) => (
          <button
            key={item}
            type="button"
            aria-pressed={streamStatus === item}
            onClick={() => setStreamStatus(item)}
            className={
              streamStatus === item
                ? "cursor-pointer rounded-md border-0 bg-foreground px-2.5 py-1 font-sans text-xs font-medium text-background focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-ring"
                : "cursor-pointer rounded-md border-0 bg-card px-2.5 py-1 font-sans text-xs font-medium text-muted-foreground shadow-xs ring-1 ring-border hover:text-foreground focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-ring"
            }
          >
            {stateLabels[item]}
          </button>
        ))}
      </fieldset>
      <ResponseStream
        data={{
          text: EXTENSIONS_SAMPLE_TEXT,
          streamStatus,
          error: streamStatus === "failed" ? "上游模型连接超时，可从当前位置继续重试。" : undefined,
          agent: { id: "ops", name: "Ops Assistant" },
          steer: steers,
          meta: { ms: 3100, tokens: 96 },
        }}
        showRate
        escToStop={false}
        onStop={() => setStreamStatus("stopped")}
        onContinue={() => setStreamStatus("streaming")}
        onRetry={() => setStreamStatus("done")}
        onDismiss={() => setStreamStatus("streaming")}
        onRemoveSteer={(id) => setSteers((items) => items.filter((item) => item.id !== id))}
        onSteer={handleSteer}
        onCopy={() => {}}
        onRegenerate={() => setStreamStatus("streaming")}
      />
    </div>
  );
}
