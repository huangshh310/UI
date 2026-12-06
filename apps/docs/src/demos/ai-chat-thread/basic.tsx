"use client";

/**
 * 示例：去 AI 味的 C 端对话消息流（京都红叶慢游规划：默认折叠过程、直排正文、交互来源核验、多版本切换与情境化追问）。
 */
import { AiChatThread } from "@matt-ui/ui";

export default function AiChatThreadBasicDemo() {
  return (
    <AiChatThread
      className="max-w-2xl"
      footerNote="行程建议基于近期公开信息整理，出发前可再核对寺院开放时间"
    />
  );
}
