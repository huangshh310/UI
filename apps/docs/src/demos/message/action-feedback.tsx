"use client";

/**
 * 示例：Message 操作条完整交互——复制翻转为勾选、重新生成旋转并切换候选版本、
 * 点踩展开原因行、朗读切换均衡器；交互编排参考 affectUI Message Actions。
 */
import { Message, MessageContent } from "@matt-ui/ui";
import { useCallback, useId, useState } from "react";
import { AssistantMessage } from "./action-feedback-parts";
import { DRAFTS, useFeedbackPanel, useReadAloud, useRegeneration } from "./use-action-feedback";

export default function MessageActionFeedbackDemo() {
  const [announcement, setAnnouncement] = useState("");
  const announce = useCallback((text: string) => setAnnouncement(text), []);
  const feedback = useFeedbackPanel();
  const regeneration = useRegeneration(feedback.reset, announce);
  const text = DRAFTS[regeneration.version] ?? DRAFTS[0]!;
  const { speaking, toggleSpeak } = useReadAloud(text);
  const panelId = useId();

  const sendFeedback = () => {
    const reason = feedback.send();
    announce(reason ? `已记录反馈：${reason}` : "已记录反馈");
  };

  return (
    <div className="flex w-full max-w-2xl flex-col gap-6 px-2 py-4">
      <Message from="user">
        <MessageContent>压测里结算链路超时最严重，先改哪一处收益最大？</MessageContent>
      </Message>
      <AssistantMessage
        text={text}
        feedback={feedback}
        regeneration={regeneration}
        speaking={speaking}
        toggleSpeak={toggleSpeak}
        panelId={panelId}
        onSendFeedback={sendFeedback}
      />
      <output className="sr-only" aria-live="polite">
        {announcement}
      </output>
    </div>
  );
}
