"use client";

/**
 * Adapter：data 直接传入后端流水线原始响应，adapter 递归转换为 TraceNode[]；
 * 同时演示经 labels 把状态徽章换成英文。
 */
import { Trace } from "@matt-ui/ui";
import { PIPELINE_RESPONSE, toTraceNodes, type PipelineResponse } from "./data";

const adaptPipeline = (response: PipelineResponse) => toTraceNodes(response.jobs);

export default function TraceAdapterDemo() {
  return (
    <div className="flex w-full max-w-md flex-col gap-2">
      <p className="px-1 text-xs font-medium text-foreground">{PIPELINE_RESPONSE.pipeline}</p>
      <div className="rounded-2xl border border-solid border-border/80 bg-card p-2">
        <Trace
          aria-label="Release pipeline"
          data={PIPELINE_RESPONSE}
          adapter={adaptPipeline}
          defaultExpanded={["matrix", "node-22"]}
          labels={{ pending: "Queued", running: "Running", success: "Passed", failed: "Failed" }}
        />
      </div>
    </div>
  );
}
