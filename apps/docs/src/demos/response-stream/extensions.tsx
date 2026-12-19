"use client";

import {
  ResponseStream,
  type ResponseSteer,
  type ResponseSteerKind,
  type ResponseStreamStatus,
} from "@matt-ui/motion";
import { useState } from "react";

const stateLabels: Record<ResponseStreamStatus, string> = {
  streaming: "生成中",
  stopped: "已停止",
  failed: "失败",
  done: "完成",
};

const sampleText = "已完成 3 个节点的健康检查：主库写入延迟维持在 12ms，从库复制延迟为 38ms。";

const initialSteers: ResponseSteer[] = [
  { id: "s1", text: "按严重程度排序", kind: "steer" },
  { id: "q1", text: "列出需要回滚的迁移脚本", kind: "queued" },
  { id: "q2", text: "生成值班群播报摘要", kind: "queued" },
  { id: "q3", text: "附带最近一小时错误日志链接", kind: "queued" },
];

export function ResponseStreamExtensions() {
  const [status, setStatus] = useState<ResponseStreamStatus>("failed");
  const [steers, setSteers] = useState<ResponseSteer[]>(initialSteers);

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
            aria-pressed={status === item}
            onClick={() => setStatus(item)}
            className={
              status === item
                ? "cursor-pointer rounded-md border-0 bg-foreground px-2.5 py-1 font-sans text-xs font-medium text-background focus-visible:outline-2 focus-visible:outline-ring"
                : "cursor-pointer rounded-md border-0 bg-card px-2.5 py-1 font-sans text-xs font-medium text-muted-foreground shadow-xs ring-1 ring-border hover:text-foreground focus-visible:outline-2 focus-visible:outline-ring"
            }
          >
            {stateLabels[item]}
          </button>
        ))}
      </fieldset>
      <ResponseStream
        text={sampleText}
        status={status}
        error={status === "failed" ? "上游模型连接超时，可从当前位置继续重试。" : undefined}
        agent={{ id: "ops", name: "Ops Assistant" }}
        steer={steers}
        meta={{ ms: 3100, tokens: 96 }}
        showRate
        escToStop={false}
        onStop={() => setStatus("stopped")}
        onContinue={() => setStatus("streaming")}
        onRetry={() => setStatus("done")}
        onDismiss={() => setStatus("streaming")}
        onRemoveSteer={(id) => setSteers((items) => items.filter((item) => item.id !== id))}
        onSteer={handleSteer}
        onRegenerate={() => setStatus("streaming")}
      />
    </div>
  );
}
