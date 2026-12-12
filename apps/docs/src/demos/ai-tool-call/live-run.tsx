"use client";

/**
 * 示例：AiToolCall 实时执行——运行中走秒计时、展开载荷并复制、失败后重试恢复；
 * 状态流转与载荷审查编排参考 affectUI Tool Call Card。
 */
import { AiToolCall, type AiToolCallStatus } from "@matt-ui/ui";
import { RefreshCw } from "lucide-react";
import { useEffect, useRef, useState } from "react";

const SEARCH_INPUT = '{"query":"ai agent tool call","limit":8,"scope":"registry"}';
const SEARCH_RESULT = '{"hits":8,"top":["tool-call-line","ai-tool-call"],"took":"3.2s"}';
const AUDIT_INPUT = '{"surface":"contrast","themes":["light","dark"],"threshold":4.5}';
const AUDIT_ERROR = '{"error":"ETIMEDOUT","stage":"axe-scan","retryable":true}';
const AUDIT_RESULT = '{"passed":148,"failed":0,"themes":2,"took":"2.2s"}';

/** 运行中的调用：每 100ms 刷新耗时，3.2 秒后落到完成态并冻结时长 */
const RunningCall = () => {
  const startedAt = useRef(0);
  const [elapsed, setElapsed] = useState(0);
  const [status, setStatus] = useState<AiToolCallStatus>("running");
  const [duration, setDuration] = useState<string | null>(null);

  useEffect(() => {
    if (status !== "running") return;
    startedAt.current = Date.now();
    const tick = window.setInterval(() => {
      setElapsed((Date.now() - startedAt.current) / 1000);
    }, 100);
    const finish = window.setTimeout(() => {
      setDuration(`${((Date.now() - startedAt.current) / 1000).toFixed(1)}s`);
      setStatus("completed");
    }, 3200);
    return () => {
      window.clearInterval(tick);
      window.clearTimeout(finish);
    };
  }, [status]);

  const running = status === "running";
  return (
    <AiToolCall
      toolName="search_registry"
      provider="MCP · docs"
      status={status}
      durationLabel={running ? `${elapsed.toFixed(1)}s` : (duration ?? undefined)}
      tokensLabel={running ? undefined : "384 tok"}
      summary={running ? "正在检索组件 Registry 与语义索引…" : "命中 8 个工具调用组件"}
      inputJson={SEARCH_INPUT}
      outputJson={running ? undefined : SEARCH_RESULT}
      defaultExpanded
    />
  );
};

const auditSummary = (status: AiToolCallStatus) => {
  if (status === "running") return "正在重试双主题对比度扫描…";
  if (status === "error") return "扫描超时，可重试；已保留失败载荷";
  return "148 个样本全部通过 WCAG AA";
};

const auditOutput = (status: AiToolCallStatus) => {
  if (status === "error") return AUDIT_ERROR;
  if (status === "running") return undefined;
  return AUDIT_RESULT;
};

/** 失败后重试：错误态展示回执与重试按钮，重试后重新计时并落到成功载荷 */
const RetryCall = () => {
  const startedAt = useRef(0);
  const [elapsed, setElapsed] = useState(0);
  const [status, setStatus] = useState<AiToolCallStatus>("error");
  const [duration, setDuration] = useState<string | null>("310ms");

  useEffect(() => {
    if (status !== "running") return;
    startedAt.current = Date.now();
    const tick = window.setInterval(() => {
      setElapsed((Date.now() - startedAt.current) / 1000);
    }, 100);
    const finish = window.setTimeout(() => {
      setDuration(`${((Date.now() - startedAt.current) / 1000).toFixed(1)}s`);
      setStatus("completed");
    }, 2200);
    return () => {
      window.clearInterval(tick);
      window.clearTimeout(finish);
    };
  }, [status]);

  const retry = () => {
    setElapsed(0);
    setDuration(null);
    setStatus("running");
  };

  const running = status === "running";
  const failed = status === "error";
  return (
    <AiToolCall
      toolName="run_contrast_audit"
      provider="本地校验"
      status={status}
      durationLabel={running ? `${elapsed.toFixed(1)}s` : (duration ?? undefined)}
      summary={auditSummary(status)}
      inputJson={AUDIT_INPUT}
      outputJson={auditOutput(status)}
      onRetry={failed ? retry : undefined}
      defaultExpanded
    />
  );
};

export default function AiToolCallLiveRunDemo() {
  const [runKey, setRunKey] = useState(0);

  return (
    <div className="flex w-full max-w-2xl flex-col gap-3">
      <div className="flex items-center justify-between gap-2">
        <p className="m-0 font-sans text-[11px] text-muted-foreground">
          运行中的调用实时走秒；展开载荷可复制 Parameters 与 Result。
        </p>
        <button
          type="button"
          onClick={() => setRunKey((key) => key + 1)}
          className="inline-flex h-7 shrink-0 cursor-pointer items-center gap-1.5 rounded-full border border-solid border-border bg-card px-2.5 font-sans text-[11px] font-medium text-foreground transition-colors outline-none hover:bg-secondary focus-visible:ring-2 focus-visible:ring-ring dark:border-white/12"
        >
          <RefreshCw aria-hidden="true" className="size-3" />
          <span>重播</span>
        </button>
      </div>
      <RunningCall key={`search-${runKey}`} />
      <RetryCall key={`audit-${runKey}`} />
    </div>
  );
}
