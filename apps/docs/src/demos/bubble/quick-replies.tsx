"use client";

import { Bubble, BubbleChoice, BubbleContent, BubbleGroup } from "@matt-ui/ui";
import { Sparkles } from "lucide-react";
import { useState } from "react";

const OPTIONS = ["生成拍立得画廊", "检查双主题对比度", "导出 Registry 源码"] as const;

export default function BubbleQuickRepliesDemo() {
  const [picked, setPicked] = useState<string | null>(null);

  return (
    <div className="flex w-full max-w-md flex-col gap-3">
      <Bubble align="start" variant="paper" tail>
        <BubbleContent>附件卡片已经就绪，接下来想先处理哪一项？</BubbleContent>
      </Bubble>

      {picked ? (
        <BubbleGroup align="end">
          <Bubble tail>
            <BubbleContent>{picked}</BubbleContent>
          </Bubble>
        </BubbleGroup>
      ) : (
        <div className="flex flex-wrap justify-end gap-2">
          {OPTIONS.map((option) => (
            <BubbleChoice key={option} onClick={() => setPicked(option)}>
              <Sparkles className="size-3.5 text-info" aria-hidden="true" />
              <span>{option}</span>
            </BubbleChoice>
          ))}
        </div>
      )}
    </div>
  );
}
