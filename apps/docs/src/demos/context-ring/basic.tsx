"use client";

/**
 * 示例：ContextRing 的用量水位。
 * 同一个上下文窗口从 31% 填到 95%：主色、琥珀警示、红色危险三档着色，以及无数据时的空环。
 */
import { ContextRing } from "@matt-ui/ui";
import { CONTEXT_RING_CASES } from "./data";

const ContextRingBasic = () => (
  <div className="flex flex-wrap items-center justify-center gap-6">
    {CONTEXT_RING_CASES.map((item) => (
      <span key={item.label} className="flex flex-col items-center gap-1.5">
        <ContextRing
          data={item.data}
          size={28}
          details={
            item.targetHint ? (
              <span className="text-xs text-muted-foreground">{item.targetHint}</span>
            ) : undefined
          }
        />
        <span className="text-xs text-muted-foreground">{item.label}</span>
      </span>
    ))}
    <span className="w-full text-center text-xs text-muted-foreground">悬停或点击表盘查看明细</span>
  </div>
);

export default ContextRingBasic;
