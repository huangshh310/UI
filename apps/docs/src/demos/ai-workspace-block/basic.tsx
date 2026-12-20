"use client";

import { AiWorkspaceBlock, type AiThread, type AiWorkspaceSendPayload } from "@matt-ui/ui";
import { useState } from "react";
import { WORKSPACE_MODELS, WORKSPACE_SUGGESTIONS, WORKSPACE_THREADS } from "./data";

const now = () => new Date().toTimeString().slice(0, 5);

const appendMessage = (
  threads: AiThread[],
  threadId: string,
  role: "user" | "assistant",
  content: string,
): AiThread[] =>
  threads.map((thread) =>
    thread.id === threadId
      ? {
          ...thread,
          updatedAt: "刚刚",
          messages: [
            ...thread.messages,
            { id: `${role}-${Date.now()}`, role, content, timestamp: now() },
          ],
        }
      : thread,
  );

export default function AiWorkspaceBlockBasicDemo() {
  const [threads, setThreads] = useState(WORKSPACE_THREADS);
  const [activeId, setActiveId] = useState(WORKSPACE_THREADS[0]?.id ?? "");
  const [sending, setSending] = useState(false);

  // 示例中用定时器模拟业务接口回复；真实场景在这里调用你的对话服务
  const handleSend = ({ text, model, threadId }: AiWorkspaceSendPayload) => {
    setThreads((prev) => appendMessage(prev, threadId, "user", text));
    setSending(true);
    window.setTimeout(() => {
      setThreads((prev) =>
        appendMessage(prev, threadId, "assistant", `[${model}] 已收到「${text}」。`),
      );
      setSending(false);
    }, 600);
  };

  const handleNewThread = () => {
    const id = `t-${Date.now()}`;
    setThreads((prev) => [
      { id, title: `新对话 ${prev.length + 1}`, updatedAt: "刚刚", messages: [] },
      ...prev,
    ]);
    setActiveId(id);
  };

  return (
    <AiWorkspaceBlock
      className="w-full"
      title="AI 工程助手"
      data={threads}
      activeThreadId={activeId}
      onActiveThreadChange={setActiveId}
      models={WORKSPACE_MODELS}
      suggestions={WORKSPACE_SUGGESTIONS}
      sending={sending}
      onSend={handleSend}
      onNewThread={handleNewThread}
      labels={{ placeholder: "输入组件问题、代码审查指令或 Token 需求…" }}
    />
  );
}
