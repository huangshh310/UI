"use client";

import { Bubble, BubbleContent, BubbleGroup, BubbleMeta } from "@matt-ui/ui";

export default function BubbleGroupedDemo() {
  return (
    <div className="flex w-full max-w-md flex-col gap-4">
      <BubbleGroup align="start">
        <Bubble>
          <BubbleContent>早上好，刚把三个目录层级拆完了。</BubbleContent>
        </Bubble>
        <Bubble>
          <BubbleContent>核心组件留在 /components，480 个交互样本归到 /blocks。</BubbleContent>
        </Bubble>
        <Bubble tail>
          <BubbleContent>整页级骨架独立进了 /templates，导航清爽很多。</BubbleContent>
          <BubbleMeta>产品设计 · 10:12</BubbleMeta>
        </Bubble>
      </BubbleGroup>

      <BubbleGroup align="end">
        <Bubble>
          <BubbleContent>太顺眼了！</BubbleContent>
        </Bubble>
        <Bubble tail>
          <BubbleContent>同一发送者连发时内侧圆角自动收紧，看着像一整组雕塑。</BubbleContent>
          <BubbleMeta>10:13</BubbleMeta>
        </Bubble>
      </BubbleGroup>
    </div>
  );
}
