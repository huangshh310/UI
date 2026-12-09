"use client";

import { Bubble, BubbleContent } from "@matt-ui/ui";

export default function BubbleVariantsDemo() {
  return (
    <div className="flex w-full max-w-md flex-col gap-2.5">
      <Bubble align="end" variant="signal" tail>
        <BubbleContent>signal · 信号紫微光主气泡</BubbleContent>
      </Bubble>
      <Bubble align="start" variant="paper" tail>
        <BubbleContent>paper · 雕塑感卡片气泡</BubbleContent>
      </Bubble>
      <div className="rounded-2xl border border-border/50 bg-[radial-gradient(circle_at_14%_50%,color-mix(in_oklab,var(--ui-signal)_24%,transparent),transparent_55%),radial-gradient(circle_at_88%_50%,color-mix(in_oklab,var(--ui-info)_18%,transparent),transparent_55%)] p-3">
        <Bubble align="start" variant="glass">
          <BubbleContent>glass · 磨砂通透浮舱气泡</BubbleContent>
        </Bubble>
      </div>
      <Bubble align="start" variant="tinted">
        <BubbleContent>tinted · 柔紫晕染提示气泡</BubbleContent>
      </Bubble>
      <Bubble align="start" variant="outlined">
        <BubbleContent>outlined · 极简发丝描边气泡</BubbleContent>
      </Bubble>
      <Bubble align="start" variant="destructive">
        <BubbleContent>destructive · 发送中断，请检查网络后重试</BubbleContent>
      </Bubble>
      <Bubble align="start" variant="ghost" className="max-w-full">
        <BubbleContent className="flex flex-col gap-1.5">
          <strong className="text-sm font-semibold">ghost · 无框编辑排版长回复</strong>
          <span className="text-sm text-muted-foreground">
            适合大段结构化说明或代码示例：使用{" "}
            <code className="rounded bg-secondary px-1.5 py-0.5 font-mono text-xs text-foreground">
              variant=&quot;ghost&quot;
            </code>{" "}
            去掉外框，让文字与列表自然呼吸。
          </span>
        </BubbleContent>
      </Bubble>
    </div>
  );
}
