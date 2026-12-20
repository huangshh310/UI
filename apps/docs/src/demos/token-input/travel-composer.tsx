"use client";

/**
 * 示例：TokenInput C 端行程规划富提示词输入器，混排地点、偏好与日历胶囊。
 */
import { TokenInput } from "@matt-ui/ui";
import { TRAVEL_SEGMENTS, TRAVEL_TRIGGERS } from "./data";

export default function TokenInputTravelComposer() {
  return (
    <div className="flex w-full max-w-xl flex-col gap-2">
      <TokenInput
        aria-label="行程规划上下文"
        defaultValue={TRAVEL_SEGMENTS}
        placeholder="输入自然语言，键入 @ 插入地点或文档胶囊…"
        triggers={TRAVEL_TRIGGERS}
        labels={{
          triggerEmpty: "收藏夹里没有匹配的地点",
          removeToken: (label) => `移除胶囊 ${label}`,
        }}
      />
      <p className="m-0 px-1 text-xs text-muted-foreground">
        胶囊可随光标整体选中或退格删除，键入 <code className="font-mono text-foreground">@</code>{" "}
        可继续插入上下文实体。
      </p>
    </div>
  );
}
