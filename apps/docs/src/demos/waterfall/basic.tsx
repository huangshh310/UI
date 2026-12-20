"use client";

/**
 * 示例：Waterfall 智能体多步调用耗时火焰图，展示嵌套工具追踪、TTFT 里程碑与选中节点详情联动。
 */
import { Waterfall, type WaterfallItem } from "@matt-ui/ui";
import { useState } from "react";
import { TRACE_SPANS } from "./data";

const WaterfallBasic = () => {
  const [selected, setSelected] = useState<WaterfallItem | undefined>(TRACE_SPANS[0]);

  return (
    <div className="flex w-full max-w-2xl flex-col gap-2">
      <Waterfall
        title="多步工具编排追踪"
        showControls
        labels={{ metaColumn: "负载" }}
        data={TRACE_SPANS}
        defaultExpanded={["turn-root", "parallel-tools"]}
        milestones={[{ time: 790, label: "首帧 TTFT" }]}
        onValueChange={(_, span) => setSelected(span)}
      />
      <div
        data-testid="waterfall-selected-span"
        className="flex items-center justify-between px-1.5 font-mono text-xs text-muted-foreground tabular-nums"
      >
        <span>{selected ? selected.label : "—"}</span>
        <span>{selected ? `+${selected.start}ms · ${selected.duration}ms` : ""}</span>
      </div>
    </div>
  );
};

export default WaterfallBasic;
