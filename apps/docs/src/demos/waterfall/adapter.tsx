"use client";

/**
 * 示例：data 直接传入 APM 接口的扁平调用记录（微秒、HTTP 状态码），adapter 还原为步骤树并映射色调；
 * 同时以 labels 与 formatDuration 切换为英文界面。
 */
import { Waterfall } from "@matt-ui/ui";
import { APM_CALLS, toWaterfallItems } from "./data";

export default function WaterfallAdapterDemo() {
  return (
    <div className="w-full max-w-2xl">
      <Waterfall
        title="Request trace"
        showControls
        data={APM_CALLS}
        adapter={toWaterfallItems}
        defaultExpanded={["gw", "rag"]}
        formatDuration={(ms) => `${Math.round(ms)} ms`}
        labels={{
          expandAll: "Expand all",
          collapseAll: "Collapse all",
          nameColumn: "Call",
          metaColumn: "Status",
          timelineColumn: "Timeline",
        }}
      />
    </div>
  );
}
