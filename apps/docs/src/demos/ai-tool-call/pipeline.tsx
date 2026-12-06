"use client";

/**
 * 示例：AiToolCall 多步 C 端旅行助手串联工具调用（已完成 + 执行中 + 排队中）。
 */
import { AiToolCall } from "@matt-ui/ui";

export default function AiToolCallPipelineDemo() {
  return (
    <div className="flex w-full max-w-xl flex-col gap-2.5">
      <AiToolCall
        toolName="search_flights"
        provider="Travel MCP"
        status="completed"
        durationLabel="186ms"
        tokensLabel="420 tok"
        summary="找到 6 班直飞东京羽田航班，最低往返 ¥2,480"
        inputJson='{\n  "from": "SHA",\n  "to": "HND",\n  "date": "2026-11-28"\n}'
        outputJson='{\n  "best": "NH968 · 09:30 → 13:15",\n  "priceCny": 2480\n}'
      />
      <AiToolCall
        toolName="check_hotel_rooms"
        provider="Travel MCP"
        status="running"
        durationLabel="0.8s"
        summary="正在核对代官山与中目黑周边 3 家精品酒店空房…"
        variant="compact"
      />
      <AiToolCall
        toolName="build_itinerary_card"
        provider="Workspace"
        status="pending"
        durationLabel="等待中"
        summary="待航班与酒店结果返回后生成离线行程卡"
        variant="compact"
      />
    </div>
  );
}
