"use client";

/**
 * 示例：TraceWaterfall 以 live 模式复现一次发布页面上线运行。
 * 编排者下嵌套规划、研究与编码子代理；运行中的 LLM 条带随内部时钟伸长，
 * now 竖线右移，失败工具以红色呈现，最慢调用带「最慢」徽标，子代理子树可用 chevron 折叠；
 * 展开行受控，当前展开的跨度显示在面板下方。
 */
import { TraceWaterfall } from "@matt-ui/ui";
import { useState } from "react";
import { LAUNCH_TRACE, NOW } from "./data";

export default function TraceWaterfallBasicDemo() {
  const [openId, setOpenId] = useState<string | undefined>("checkout");

  return (
    <div className="flex w-full max-w-2xl flex-col gap-2">
      <TraceWaterfall
        data={LAUNCH_TRACE}
        now={NOW}
        live
        title="Trace · 上线定价页面"
        openId={openId}
        onOpenChange={setOpenId}
      />
      <p className="m-0 px-1 font-mono text-xs text-muted-foreground">openId: {openId ?? "—"}</p>
    </div>
  );
}
