"use client";

/**
 * EmailDraft：智能体起草、等待人工确认发送的邮件卡片。数据由使用者提供（data，可经 adapter 转换），
 * 组件负责渲染摘要、收件人切换、附件、行内正文编辑与语气切换；发送、丢弃、撤回与附件移除
 * 只在提供对应回调时渲染入口，发送结果以 onSend 的返回值为准（Promise 兑现后才进入已发送）。
 */
import { cn } from "@matt-ui/utils";
import { useMemo, type KeyboardEvent, type ReactNode } from "react";
import { DataState, resolveDataStatus, useAdaptedData } from "../data-state/index.js";
import { BodySection } from "./body-section.js";
import { DEFAULT_EMAIL_DRAFT_LABELS } from "./email-draft.model.js";
import { DraftFooter, DraftShell, DraftSummary, ToneRow } from "./email-draft.parts.js";
import { DiscardedBar, SentReceipt } from "./email-draft.receipts.js";
import type {
  EmailDraftBaseProps,
  EmailDraftData,
  EmailDraftLabels,
  EmailDraftProps,
} from "./email-draft.types.js";
import { RecipientRow } from "./recipient-row.js";
import { useEmailDraft, type EmailDraftState } from "./use-email-draft.js";

interface CardProps {
  draft: EmailDraftData;
  state: EmailDraftState;
  props: EmailDraftBaseProps;
  labels: EmailDraftLabels;
}

const SubjectLine = ({ subject, labels }: { subject: string; labels: EmailDraftLabels }) => (
  <p
    data-slot="email-draft-subject"
    className="m-0 border-b border-solid border-border/60 px-4 pt-2.5 text-xs font-medium text-muted-foreground dark:border-white/8"
  >
    {labels.subject(subject)}
  </p>
);

const DraftCard = ({ draft, state, props, labels }: CardProps) => (
  <div
    data-slot="email-draft-card"
    className={cn(
      "overflow-hidden rounded-2xl border border-solid border-border/75 bg-card shadow-sm transition-opacity duration-(--ui-duration-slow) motion-reduce:transition-none dark:border-white/10",
      state.phase === "discarded" && "opacity-40",
    )}
  >
    <DraftSummary draft={draft} />
    <RecipientRow
      recipient={state.recipient}
      recipientCount={draft.to.length}
      attachments={draft.attachments ?? []}
      removedAttachments={state.removedAttachments}
      onCycle={state.cycleRecipient}
      onRemoveAttachment={props.onRemoveAttachment && state.removeAttachment}
      onRestoreAttachment={props.onRestoreAttachment && state.restoreAttachment}
      labels={labels}
    />
    {draft.subject.trim().length > 0 && <SubjectLine subject={draft.subject} labels={labels} />}
    <BodySection
      body={state.body}
      editing={state.editing}
      toneId={state.activeTone?.id}
      label={labels.body}
      onStartEditing={() => state.setEditing(true)}
      onChange={state.setBody}
      onBlur={() => state.setEditing(false)}
    />
    <ToneRow
      tones={state.toneList}
      activeToneId={state.activeTone?.id}
      editing={state.editing}
      onToneChange={state.changeTone}
      onToggleEditing={() => state.setEditing((prev) => !prev)}
      label={labels.toneGroup}
    />
    <DraftFooter
      agent={draft.agent}
      phase={state.phase}
      canSend={state.canSend}
      onDiscard={props.onDiscard && state.discard}
      onSend={props.onSend && state.send}
      labels={labels}
    />
  </div>
);

const CollapseWrap = ({ collapsed, children }: { collapsed: boolean; children: ReactNode }) => (
  <div
    className="grid transition-[grid-template-rows,opacity] duration-(--ui-duration-slow) ease-out motion-reduce:transition-none"
    style={{ gridTemplateRows: collapsed ? "0fr" : "1fr" }}
  >
    <div className="min-h-0 overflow-hidden" inert={collapsed} aria-hidden={collapsed}>
      {children}
    </div>
  </div>
);

const DraftContent = ({ draft, state, props, labels }: CardProps) => {
  if (state.phase === "sent") {
    return (
      <SentReceipt
        recipientName={state.recipient?.name}
        onUndo={props.onUndoSend && state.undoSend}
        labels={labels}
      />
    );
  }
  const discarded = state.phase === "discarded";
  return (
    <>
      <CollapseWrap collapsed={discarded}>
        <DraftCard draft={draft} state={state} props={props} labels={labels} />
      </CollapseWrap>
      {discarded && (
        <DiscardedBar onUndo={props.onUndoDiscard && state.undoDiscard} labels={labels} />
      )}
    </>
  );
};

/** 去掉组件自身的属性，剩余原生属性透传到根节点 */
function nativeSectionProps<TSource>(props: EmailDraftProps<TSource>) {
  const {
    data: _data,
    adapter: _adapter,
    status: _status,
    error: _error,
    onRetry: _onRetry,
    loadingState: _loadingState,
    emptyState: _emptyState,
    errorState: _errorState,
    tones: _tones,
    tone: _tone,
    defaultTone: _defaultTone,
    onToneChange: _onToneChange,
    body: _body,
    defaultBody: _defaultBody,
    onBodyChange: _onBodyChange,
    recipient: _recipient,
    defaultRecipient: _defaultRecipient,
    onRecipientChange: _onRecipientChange,
    phase: _phase,
    defaultPhase: _defaultPhase,
    onPhaseChange: _onPhaseChange,
    onSend: _onSend,
    onUndoSend: _onUndoSend,
    onDiscard: _onDiscard,
    onUndoDiscard: _onUndoDiscard,
    onRemoveAttachment: _onRemoveAttachment,
    onRestoreAttachment: _onRestoreAttachment,
    labels: _labels,
    className: _className,
    onKeyDown: _onKeyDown,
    ...rest
  } = props;
  return rest;
}

export function EmailDraft<TSource = EmailDraftData>(props: EmailDraftProps<TSource>) {
  const draft = useAdaptedData(props);
  const status = resolveDataStatus(props.status, draft === undefined);
  const labels = useMemo(
    () => ({ ...DEFAULT_EMAIL_DRAFT_LABELS, ...props.labels }),
    [props.labels],
  );
  const state = useEmailDraft({ ...props, draft });

  // ⌘/Ctrl + Enter 快捷发送：只响应卡片内部的按键，页面上多张草稿互不干扰
  const handleKeyDown = (event: KeyboardEvent<HTMLElement>) => {
    props.onKeyDown?.(event);
    if (event.defaultPrevented || !props.onSend) return;
    if ((event.metaKey || event.ctrlKey) && event.key === "Enter") {
      event.preventDefault();
      state.send();
    }
  };

  return (
    <DraftShell
      aria-label={labels.region}
      aria-busy={status === "loading" || undefined}
      data-status={status}
      data-phase={state.phase}
      className={props.className}
      onKeyDown={handleKeyDown}
      {...nativeSectionProps(props)}
    >
      <DataState
        status={status}
        error={props.error}
        onRetry={props.onRetry}
        loadingState={props.loadingState}
        emptyState={props.emptyState}
        errorState={props.errorState}
        labels={labels}
        skeletonRows={5}
      >
        {draft && <DraftContent draft={draft} state={state} props={props} labels={labels} />}
      </DataState>
    </DraftShell>
  );
}
