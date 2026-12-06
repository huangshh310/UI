"use client";

/**
 * 示例：紧凑侧栏（compact）与实时流式回复态（支持点击底部停止按钮中止生成）。
 */
import { AiChatThread } from "@matt-ui/ui";
import { useState } from "react";

export default function AiChatThreadStreamingDemo() {
  const [stopped, setStopped] = useState(false);

  return (
    <AiChatThread
      key={stopped ? "done" : "streaming"}
      className="max-w-2xl"
      variant="compact"
      initialMessages={[
        {
          id: "c1",
          role: "user",
          content: "通勤坐地铁噪音很大，2000 元以内头戴降噪耳机怎么选更舒服？",
        },
        {
          id: "c2",
          role: "assistant",
          streaming: !stopped,
          content: stopped
            ? "已暂停生成。如果优先佩戴舒适度，**Bose QC** 夹头感最轻；若更在意地铁低频降噪与续航，**Sony WH-1000XM4** 仍是这个价位最稳妥的选择。"
            : "如果每天通勤超过一小时，**佩戴舒适度**往往比极限降噪参数更重要。这个价位里可以先看两款：一款耳罩更软、不压眼镜腿，另一款在地铁轰鸣频段的降噪更彻底…",
        },
      ]}
      followUps={stopped ? ["对比两款重量和续航", "哪款更适合戴眼镜？"] : []}
      onStop={() => setStopped(true)}
    />
  );
}
