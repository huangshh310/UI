"use client";

/**
 * 示例：紧凑侧栏（compact）与实时流式回复态（支持点击底部停止按钮中止生成）。
 */
import { AiChatThread } from "@matt-ui/ui";
import { useState } from "react";
import { STREAMING_FOLLOWUPS, STREAMING_MESSAGES } from "./data";

export default function AiChatThreadStreamingDemo() {
  const [stopped, setStopped] = useState(false);

  return (
    <AiChatThread
      className="max-w-2xl"
      variant="compact"
      data={STREAMING_MESSAGES(stopped)}
      followUps={stopped ? STREAMING_FOLLOWUPS : []}
      onSend={() => setStopped(false)}
      onStop={() => setStopped(true)}
    />
  );
}
