"use client";

/**
 * 示例：EmailDraft 展示续费助手起草的订阅续费邮件。
 * 收件人点击循环切换，附件可移除撤回，正文行内编辑，三档语气切换换文案；
 * 发送回调返回 Promise，模拟接口耗时后才进入已发送，撤回与丢弃均由使用者处理。
 */
import { EmailDraft } from "@matt-ui/ui";
import { RENEWAL_DRAFT, RENEWAL_TONES } from "./data";

const wait = (ms: number) => new Promise<void>((resolve) => setTimeout(resolve, ms));

export default function EmailDraftBasicDemo() {
  return (
    <EmailDraft
      className="max-w-xl"
      data={RENEWAL_DRAFT}
      tones={RENEWAL_TONES}
      onSend={() => wait(800)}
      onUndoSend={() => {}}
      onDiscard={() => {}}
      onUndoDiscard={() => {}}
      onRemoveAttachment={() => {}}
      onRestoreAttachment={() => {}}
    />
  );
}
