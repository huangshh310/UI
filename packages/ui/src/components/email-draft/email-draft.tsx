"use client";

/**
 * EmailDraft：智能体起草、等待人工确认发送的邮件卡片。
 * 顶部订阅摘要（编号 + 金额 + amber 续费徽章）；收件人循环切换；
 * 附件 chip 可移除可撤回；正文点击行内编辑；三档语气切换换文案；
 * Send 后变形为绿色确认行，Discard 后折叠为可撤回的一行。
 */
import { useEffect } from "react";
import { cn } from "@matt-ui/utils";
import { BodySection } from "./body-section.js";
import {
  DiscardedBar,
  DraftFooter,
  DraftShell,
  DraftSummary,
  SentReceipt,
  ToneRow,
} from "./email-draft.parts.js";
import type { EmailDraftProps } from "./email-draft.types.js";
import { RecipientRow } from "./recipient-row.js";
import { useEmailDraft } from "./use-email-draft.js";
import type { EmailDraftState } from "./use-email-draft.js";

const DEFAULT_TONES = ["亲切", "简洁", "正式"];

const SubjectLine = ({ subject }: { subject: string }) => (
  <p className="m-0 border-b border-solid border-border/60 px-4 pt-2.5 text-xs font-medium text-muted-foreground dark:border-white/8">
    主题：{subject}
  </p>
);

const DraftCard = ({
  draft,
  state,
  recipient,
}: {
  draft: EmailDraftProps["draft"];
  state: EmailDraftState;
  recipient: EmailDraftProps["draft"]["to"][number] | undefined;
}) => (
  <div
    className={cn(
      "overflow-hidden rounded-2xl border border-solid border-border/75 bg-card shadow-sm transition-opacity duration-300 motion-reduce:transition-none dark:border-white/10",
      state.discarded && "opacity-40",
    )}
  >
    <DraftSummary draft={draft} />
    <RecipientRow
      recipient={recipient}
      recipientCount={draft.to.length}
      attachments={draft.attachments ?? []}
      removedAttachments={state.removedAttachments}
      onCycle={state.cycleRecipient}
      onRemoveAttachment={state.removeAttachment}
      onUndoRemoveAttachment={state.undoRemoveAttachment}
    />
    {draft.subject.trim().length > 0 && <SubjectLine subject={draft.subject} />}
    <BodySection
      body={state.body}
      editing={state.editing}
      toneId={state.toneId}
      onStartEditing={() => state.setEditing(true)}
      onChange={state.setBody}
      onBlur={() => state.setEditing(false)}
    />
    <ControlRows draft={draft} state={state} />
  </div>
);

const ControlRows = ({
  draft,
  state,
}: {
  draft: EmailDraftProps["draft"];
  state: EmailDraftState;
}) => (
  <>
    <ToneRow
      tones={state.toneList}
      activeToneId={state.toneId}
      editing={state.editing}
      onToneChange={state.changeTone}
      onToggleEditing={() => state.setEditing((prev) => !prev)}
    />
    <DraftFooter
      agent={draft.agent}
      canSend={state.canSend}
      onDiscard={state.discard}
      onSend={state.send}
    />
  </>
);

export const EmailDraft = ({
  draft,
  tones = DEFAULT_TONES,
  onSend,
  onDiscard,
  onUndoDiscard,
  onToneChange,
  onRemoveAttachment,
  onRecipientChange,
  className,
  ...props
}: EmailDraftProps) => {
  const state = useEmailDraft({
    draft,
    tones,
    onSend,
    onDiscard,
    onUndoDiscard,
    onToneChange,
    onRemoveAttachment,
    onRecipientChange,
  });
  const recipient = draft.to[Math.min(state.recipientIndex, draft.to.length - 1)];

  // ⌘/Ctrl + Enter 快捷发送
  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key === "Enter") {
        event.preventDefault();
        state.send();
      }
    };
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  });

  if (state.sent) {
    return (
      <DraftShell className={className} {...props}>
        <SentReceipt recipientName={recipient?.name} onUndo={() => state.setSent(false)} />
      </DraftShell>
    );
  }

  return (
    <DraftShell className={className} {...props}>
      <CollapseWrap collapsed={state.discarded}>
        <DraftCard draft={draft} state={state} recipient={recipient} />
      </CollapseWrap>
      {state.discarded && <DiscardedBar onUndo={state.undoDiscard} />}
    </DraftShell>
  );
};

const CollapseWrap = ({
  collapsed,
  children,
}: {
  collapsed: boolean;
  children: React.ReactNode;
}) => (
  <div
    className="grid transition-[grid-template-rows,opacity] duration-300 ease-out motion-reduce:transition-none"
    style={{ gridTemplateRows: collapsed ? "0fr" : "1fr" }}
  >
    <div className="min-h-0 overflow-hidden" inert={collapsed} aria-hidden={collapsed}>
      {children}
    </div>
  </div>
);
