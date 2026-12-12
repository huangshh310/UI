"use client";

/**
 * 示例：ContextRing 的用量水位。
 * 同一个上下文窗口从 31% 填到 95%：主色、琥珀警示、红色危险三档着色，
 * 悬停或点击环形表盘查看明细浮层。
 */
import { ContextRing } from "@matt-ui/ui";

const MAX = 200_000;
const CASES = [
  { label: "日常对话", value: 62_000, paceAt: undefined },
  { label: "长会话", value: 152_000, paceAt: 0.6 },
  { label: "接近满载", value: 190_000, paceAt: 0.45 },
  { label: "尚无数据", value: null, paceAt: undefined },
] as const;

export const ContextRingBasic = () => (
  <div className="flex flex-wrap items-center justify-center gap-6">
    {CASES.map((item) => (
      <span key={item.label} className="flex flex-col items-center gap-1.5">
        <ContextRing
          value={item.value}
          max={MAX}
          paceAt={item.paceAt}
          size={28}
          details={
            item.value !== null ? (
              <span className="text-xs text-muted-foreground">自动压缩目标 160.0K</span>
            ) : undefined
          }
        />
        <span className="text-xs text-muted-foreground">{item.label}</span>
      </span>
    ))}
    <span className="w-full text-center text-xs text-muted-foreground">悬停或点击表盘查看明细</span>
  </div>
);
