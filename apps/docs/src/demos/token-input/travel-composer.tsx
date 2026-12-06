"use client";

/**
 * 示例：TokenInput C 端行程规划富提示词输入器，混排地点、偏好与日历胶囊。
 */
import { TokenInput, type TokenInputSegment, type TokenTriggerSource } from "@matt-ui/ui";

const INITIAL_SEGMENTS: TokenInputSegment[] = [
  "帮我基于 ",
  { type: "file", value: "京都收藏夹", label: "京都收藏夹", tone: "signal" },
  " 安排周六行程，避开 ",
  { type: "tag", value: "排队超30分钟", label: "排队超30分钟", tone: "warning" },
  " 的景点，并同步到 ",
  { type: "skill", value: "个人日历", label: "个人日历", tone: "success" },
];

const TRAVEL_TRIGGERS: TokenTriggerSource[] = [
  {
    char: "@",
    type: "file",
    items: [
      { value: "鸭川餐厅清单", label: "鸭川餐厅清单", badge: "美食" },
      { value: "雨天备选美术馆", label: "雨天备选美术馆", badge: "备选" },
      { value: "航班确认单.pdf", label: "航班确认单.pdf", badge: "PDF" },
    ],
  },
];

export function TokenInputTravelComposer() {
  return (
    <div className="flex w-full max-w-xl flex-col gap-2">
      <TokenInput
        ariaLabel="行程规划上下文"
        defaultValue={INITIAL_SEGMENTS}
        placeholder="输入自然语言，键入 @ 插入地点或文档胶囊…"
        triggers={TRAVEL_TRIGGERS}
      />
      <p className="m-0 px-1 text-xs text-muted-foreground">
        胶囊可随光标整体选中或退格删除，键入 <code className="font-mono text-foreground">@</code>{" "}
        可继续插入上下文实体。
      </p>
    </div>
  );
}
