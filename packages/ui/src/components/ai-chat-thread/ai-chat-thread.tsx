"use client";

/**
 * AiChatThread：去 AI 味的 C 端编辑式对话消息流，
 * 消息由使用者经 data 提供（可经 adapter 转换），采用柔和用户胶囊、画布直排正文、
 * 合并式轻声过程披露、交互来源核验与清爽追问输入条。
 */
import { cn } from "@matt-ui/utils";
import { useMemo } from "react";
import { DataState, resolveDataStatus, useAdaptedData } from "../data-state/index.js";
import { ChatFollowUpComposer } from "./ai-chat-thread.composer.js";
import {
  AssistantMetaHeader,
  AssistantProse,
  FollowUpBar,
  MessageActions,
  UserBubble,
} from "./ai-chat-thread.parts.js";
import {
  ChatAttachmentCard,
  ChatCheckpointsRail,
  ChatCitationsRow,
  ChatComparisonTable,
  ChatDivider,
  ChatProcessDisclosure,
} from "./ai-chat-thread.rich.js";
import { nativeThreadDivProps, useChatThreadState } from "./ai-chat-thread.state.js";
import type {
  AiChatActiveVariants,
  AiChatFeedback,
  AiChatMessage,
  AiChatThreadBaseProps,
  AiChatThreadData,
  AiChatThreadLabels,
  AiChatThreadProps,
  AiChatVote,
} from "./ai-chat-thread.types.js";
import { chatThreadVariants, DEFAULT_AI_CHAT_THREAD_LABELS } from "./ai-chat-thread.variants.js";

const EMPTY_MESSAGES: AiChatMessage[] = [];
const EMPTY_FOLLOWUPS: string[] = [];

interface AssistantBubbleProps {
  msg: AiChatMessage;
  variantIdx: number;
  vote: AiChatVote | null;
  showTimestamps: boolean;
  labels: AiChatThreadLabels;
  onSetVariant: (next: number) => void;
  onRegenerate?: () => void;
  onCopy: (text: string) => void;
  onVote: (v: AiChatVote) => void;
}

const AssistantHeaderBlock = ({
  msg,
  showTimestamps,
  labels,
}: {
  msg: AiChatMessage;
  showTimestamps: boolean;
  labels: AiChatThreadLabels;
}) =>
  msg.thinking || msg.webSearch ? (
    <ChatProcessDisclosure
      labels={labels}
      thinking={msg.thinking}
      webSearch={msg.webSearch}
      streaming={msg.streaming}
    />
  ) : (
    <AssistantMetaHeader
      msg={msg}
      showTimestamps={showTimestamps}
      generatingLabel={labels.generating}
    />
  );

const AssistantAttachments = ({
  msg,
  labels,
}: {
  msg: AiChatMessage;
  labels: AiChatThreadLabels;
}) => (
  <>
    {msg.table && <ChatComparisonTable table={msg.table} cornerLabel={labels.tableCorner} />}
    {msg.attachment && <ChatAttachmentCard attachment={msg.attachment} />}
    {msg.citations && msg.citations.length > 0 && (
      <ChatCitationsRow citations={msg.citations} labels={labels} />
    )}
  </>
);

const AssistantBubble = (p: AssistantBubbleProps) => {
  const variants = p.msg.variants?.length ? p.msg.variants : [p.msg.content];
  const idx = ((p.variantIdx % variants.length) + variants.length) % variants.length;
  const activeText = variants[idx] ?? p.msg.content;

  return (
    <div className="flex flex-col">
      <AssistantHeaderBlock msg={p.msg} showTimestamps={p.showTimestamps} labels={p.labels} />
      <AssistantProse text={activeText} streaming={p.msg.streaming} />
      <AssistantAttachments msg={p.msg} labels={p.labels} />
      {!p.msg.streaming && (
        <MessageActions
          text={activeText}
          variantIdx={idx}
          variantCount={variants.length}
          vote={p.vote}
          labels={p.labels}
          onPrevVariant={() => p.onSetVariant(idx - 1)}
          onNextVariant={() => p.onSetVariant(idx + 1)}
          onRegenerate={p.onRegenerate}
          onCopy={() => p.onCopy(activeText)}
          onVote={p.onVote}
        />
      )}
    </div>
  );
};

interface ThreadListProps {
  messages: AiChatMessage[];
  variants: AiChatActiveVariants;
  votes: AiChatFeedback;
  showTimestamps: boolean;
  labels: AiChatThreadLabels;
  onSetVariant: (id: string, next: number) => void;
  onRegenerate?: (id: string) => void;
  onCopy: (text: string) => void;
  onVote: (id: string, v: AiChatVote) => void;
}

const ThreadMessageList = (p: ThreadListProps) => (
  <div
    data-slot="ai-chat-messages"
    aria-live="polite"
    aria-label={p.labels.messages}
    className="flex flex-col gap-5"
  >
    {p.messages.map((msg) => (
      <div key={msg.id} className="flex flex-col gap-3">
        {msg.divider && <ChatDivider label={msg.divider} />}
        {msg.role === "user" ? (
          <UserBubble
            content={msg.content}
            timestamp={msg.timestamp}
            showTimestamps={p.showTimestamps}
          />
        ) : (
          <AssistantBubble
            msg={msg}
            variantIdx={p.variants[msg.id] ?? 0}
            vote={p.votes[msg.id] ?? null}
            showTimestamps={p.showTimestamps}
            labels={p.labels}
            onSetVariant={(next) => p.onSetVariant(msg.id, next)}
            onRegenerate={p.onRegenerate ? () => p.onRegenerate!(msg.id) : undefined}
            onCopy={p.onCopy}
            onVote={(v) => p.onVote(msg.id, v)}
          />
        )}
      </div>
    ))}
  </div>
);

function ThreadFooter({
  props,
  labels,
  streaming,
  onFollowUp,
}: {
  props: AiChatThreadBaseProps;
  labels: AiChatThreadLabels;
  streaming: boolean;
  onFollowUp: (prompt: string) => void;
}) {
  const followUps = props.followUps ?? EMPTY_FOLLOWUPS;
  const showFollowUps = followUps.length > 0 && Boolean(props.onFollowUp || props.onSend);
  const showComposer =
    (props.showComposer ?? true) && Boolean(props.onSend || (streaming && props.onStop));
  return (
    <>
      {showFollowUps && <FollowUpBar items={followUps} onPick={onFollowUp} />}
      {showComposer && (
        <ChatFollowUpComposer
          labels={labels}
          streaming={streaming}
          modelName={props.modelName}
          effortLabel={props.effortLabel}
          footerNote={props.footerNote}
          onSubmit={props.onSend}
          onStop={props.onStop}
        />
      )}
    </>
  );
}

function ThreadBody({
  props,
  messages,
  state,
  labels,
}: {
  props: AiChatThreadBaseProps;
  messages: AiChatMessage[];
  state: ReturnType<typeof useChatThreadState>;
  labels: AiChatThreadLabels;
}) {
  return (
    <ThreadMessageList
      messages={messages}
      variants={state.variants}
      votes={state.feedback}
      showTimestamps={Boolean(props.showTimestamps)}
      labels={labels}
      onSetVariant={state.setVariant}
      onRegenerate={props.onRegenerate}
      onCopy={(text) => props.onCopy?.(text)}
      onVote={state.handleVote}
    />
  );
}

export function AiChatThread<TSource = AiChatThreadData>(props: AiChatThreadProps<TSource>) {
  const messages = useAdaptedData(props) ?? EMPTY_MESSAGES;
  const status = resolveDataStatus(props.status, messages.length === 0);
  const labels = useMemo(
    () => ({ ...DEFAULT_AI_CHAT_THREAD_LABELS, ...props.labels }),
    [props.labels],
  );
  const state = useChatThreadState(props);
  const variant = props.variant ?? "card";
  const isSuccess = status === "success";
  const streaming = isSuccess && messages.some((m) => m.streaming);
  const userTurns = isSuccess ? messages.filter((m) => m.role === "user").length : 0;

  return (
    <div
      {...nativeThreadDivProps(props)}
      data-slot="ai-chat-thread"
      data-variant={variant}
      className={cn(chatThreadVariants({ variant }), props.className)}
    >
      {props.showCheckpoints && (
        <ChatCheckpointsRail count={userTurns} activeIndex={userTurns - 1} />
      )}
      <DataState
        status={status}
        error={props.error}
        onRetry={props.onRetry}
        loadingState={props.loadingState}
        emptyState={props.emptyState}
        errorState={props.errorState}
        labels={labels}
      >
        <ThreadBody props={props} messages={messages} state={state} labels={labels} />
      </DataState>
      <ThreadFooter
        props={props}
        labels={labels}
        streaming={streaming}
        onFollowUp={state.handleFollowUp}
      />
    </div>
  );
}
