"use client";

/**
 * 示例：Context 平铺面板形态（variant="inline"），支持点击图例高亮单一分段。
 */
import { Context } from "@matt-ui/ui";
import { INLINE_CONTEXT_DATA } from "./data";

export default function ContextInlineDemo() {
  return (
    <div className="w-full max-w-md">
      <Context variant="inline" surface="default" data={INLINE_CONTEXT_DATA} />
    </div>
  );
}
