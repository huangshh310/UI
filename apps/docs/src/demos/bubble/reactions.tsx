"use client";

import { Bubble, BubbleContent, BubbleReaction, BubbleReactions } from "@matt-ui/ui";
import { useState } from "react";

interface ReactionItem {
  id: string;
  emoji: string;
  count: number;
  active: boolean;
}

const INITIAL: ReactionItem[] = [
  { id: "spark", emoji: "✨", count: 4, active: true },
  { id: "palette", emoji: "🎨", count: 2, active: false },
  { id: "fire", emoji: "🔥", count: 1, active: false },
];

export default function BubbleReactionsDemo() {
  const [reactions, setReactions] = useState<ReactionItem[]>(INITIAL);

  const toggle = (id: string) =>
    setReactions((prev) =>
      prev.map((item) =>
        item.id === id
          ? { ...item, active: !item.active, count: item.count + (item.active ? -1 : 1) }
          : item,
      ),
    );

  return (
    <div className="flex w-full max-w-md flex-col gap-5 pb-1">
      <Bubble align="start" variant="paper" tail>
        <BubbleContent>
          把边缘反应栏做成了半嵌立体贴纸，点击任意表情可以实时切换点亮状态。
        </BubbleContent>
        <BubbleReactions>
          {reactions.map((item) => (
            <BubbleReaction
              key={item.id}
              emoji={item.emoji}
              count={item.count}
              active={item.active}
              onClick={() => toggle(item.id)}
            />
          ))}
        </BubbleReactions>
      </Bubble>

      <Bubble align="end" variant="signal" tail>
        <BubbleContent>微抬动画和深色模式下的鸢尾高亮环都很自然！</BubbleContent>
        <BubbleReactions>
          <BubbleReaction emoji="👏" count={2} active />
        </BubbleReactions>
      </Bubble>
    </div>
  );
}
