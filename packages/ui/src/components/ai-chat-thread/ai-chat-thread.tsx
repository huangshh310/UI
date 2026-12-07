"use client";

/**
 * AiChatThread：去 AI 味的 C 端编辑式对话消息流，
 * 采用柔和用户胶囊、画布直排正文、合并式轻声过程披露、交互来源核验与清爽追问输入条。
 */
import { cn } from "@matt-ui/utils";
import { useRef, useState } from "react";
import {
  AssistantMetaHeader,
  AssistantProse,
  FollowUpBar,
  MessageActions,
  UserBubble,
} from "./ai-chat-thread.parts.js";
import { ChatFollowUpComposer } from "./ai-chat-thread.composer.js";
import {
  ChatAttachmentCard,
  ChatCheckpointsRail,
  ChatCitationsRow,
  ChatComparisonTable,
  ChatDivider,
  ChatProcessDisclosure,
} from "./ai-chat-thread.rich.js";
import type { AiChatMessage, AiChatThreadProps } from "./ai-chat-thread.types.js";
import {
  CHAT_DEFAULT_FOLLOWUPS,
  CHAT_DEFAULT_MESSAGES,
  CHAT_FOLLOWUP_REPLIES,
  chatThreadVariants,
} from "./ai-chat-thread.variants.js";

interface AssistantBubbleProps {
  msg: AiChatMessage;
  variantIdx: number;
  vote: "up" | "down" | null;
  showTimestamps: boolean;
  onSetVariant: (next: number) => void;
  onRegenerate?: () => void;
  onCopy: (text: string) => void;
  onVote: (v: "up" | "down") => void;
}

const AssistantHeaderBlock = ({
  msg,
  showTimestamps,
}: {
  msg: AiChatMessage;
  showTimestamps: boolean;
}) => {
  if (msg.thinking || msg.webSearch) {
    return (
      <ChatProcessDisclosure
        thinking={msg.thinking}
        webSearch={msg.webSearch}
        streaming={msg.streaming}
      />
    );
  }
  return <AssistantMetaHeader msg={msg} showTimestamps={showTimestamps} />;
};

const AssistantAttachments = ({ msg }: { msg: AiChatMessage }) => (
  <>
    {msg.table && <ChatComparisonTable table={msg.table} />}
    {msg.attachment && <ChatAttachmentCard attachment={msg.attachment} />}
    {msg.citations && msg.citations.length > 0 && <ChatCitationsRow citations={msg.citations} />}
  </>
);

const AssistantBubble = (p: AssistantBubbleProps) => {
  const variants = p.msg.variants?.length ? p.msg.variants : [p.msg.content];
  const idx = ((p.variantIdx % variants.length) + variants.length) % variants.length;
  const activeText = variants[idx] ?? p.msg.content;

  return (
    <div className="flex flex-col">
      <AssistantHeaderBlock msg={p.msg} showTimestamps={p.showTimestamps} />
      <AssistantProse text={activeText} streaming={p.msg.streaming} />
      <AssistantAttachments msg={p.msg} />
      {!p.msg.streaming && (
        <MessageActions
          text={activeText}
          variantIdx={idx}
          variantCount={variants.length}
          vote={p.vote}
          onPrevVariant={() => p.onSetVariant(idx - 1)}
          onNextVariant={() => p.onSetVariant(idx + 1)}
          onRegenerate={() => {
            if (p.onRegenerate) p.onRegenerate();
            else p.onSetVariant(idx + 1);
          }}
          onCopy={() => p.onCopy(activeText)}
          onVote={p.onVote}
        />
      )}
    </div>
  );
};

const createFollowUpTurn = (prompt: string, seq: number): AiChatMessage[] => [
  { id: `u-${seq}`, role: "user", content: prompt, timestamp: "刚刚" },
  {
    id: `a-${seq}`,
    role: "assistant",
    timestamp: "刚刚",
    thinking: {
      duration: "1 秒",
      defaultOpen: false,
      steps: [{ title: "衔接当前话题", detail: `结合上文节奏补充「${prompt}」的具体建议。` }],
    },
    content:
      CHAT_FOLLOWUP_REPLIES[prompt] ??
      `好的，已结合前文帮你补充关于「${prompt}」的具体建议，你可以继续告诉我预算、同行人数或偏好的节奏。`,
  },
];

const ThreadMessageItem = ({
  msg,
  variantIdx,
  vote,
  showTimestamps,
  onSetVariant,
  onRegenerate,
  onCopy,
  onVote,
}: {
  msg: AiChatMessage;
  variantIdx: number;
  vote: "up" | "down" | null;
  showTimestamps: boolean;
  onSetVariant: (next: number) => void;
  onRegenerate?: () => void;
  onCopy: (text: string) => void;
  onVote: (v: "up" | "down") => void;
}) => (
  <div className="flex flex-col gap-3">
    {msg.divider && <ChatDivider label={msg.divider} />}
    {msg.role === "user" ? (
      <UserBubble content={msg.content} timestamp={msg.timestamp} showTimestamps={showTimestamps} />
    ) : (
      <AssistantBubble
        msg={msg}
        variantIdx={variantIdx}
        vote={vote}
        showTimestamps={showTimestamps}
        onSetVariant={onSetVariant}
        onRegenerate={onRegenerate}
        onCopy={onCopy}
        onVote={onVote}
      />
    )}
  </div>
);

const DEFAULT_THREAD_CONFIG = {
  variant: "card" as const,
  showTimestamps: false,
  initialMessages: CHAT_DEFAULT_MESSAGES,
  followUps: CHAT_DEFAULT_FOLLOWUPS,
  showComposer: true,
  composerPlaceholder: "继续聊聊，或补充你的偏好…",
  showCheckpoints: false,
};

const ThreadMessageList = (p: {
  messages: AiChatMessage[];
  variants: Record<string, number>;
  votes: Record<string, "up" | "down">;
  showTimestamps: boolean;
  onSetVariant: (id: string, next: number) => void;
  onRegenerate?: (id: string) => void;
  onCopy: (text: string) => void;
  onVote: (id: string, v: "up" | "down") => void;
}) => (
  <div className="flex flex-col gap-5">
    {p.messages.map((msg) => (
      <ThreadMessageItem
        key={msg.id}
        msg={msg}
        variantIdx={p.variants[msg.id] ?? 0}
        vote={p.votes[msg.id] ?? null}
        showTimestamps={p.showTimestamps}
        onSetVariant={(next) => p.onSetVariant(msg.id, next)}
        onRegenerate={p.onRegenerate ? () => p.onRegenerate!(msg.id) : undefined}
        onCopy={p.onCopy}
        onVote={(v) => p.onVote(msg.id, v)}
      />
    ))}
  </div>
);

const useChatThreadState = (props: AiChatThreadProps, initialMessages: AiChatMessage[]) => {
  const [innerMessages, setInnerMessages] = useState<AiChatMessage[]>(initialMessages);
  const messages = props.messages ?? innerMessages;
  const [variants, setVariants] = useState<Record<string, number>>({});
  const [votes, setVotes] = useState<Record<string, "up" | "down">>({});
  const seqRef = useRef(0);

  const askFollowUp = (prompt: string) => {
    if (props.messages === undefined) {
      seqRef.current += 1;
      setInnerMessages((prev) => [...prev, ...createFollowUpTurn(prompt, seqRef.current)]);
    }
    props.onSend?.(prompt);
    props.onFollowUp?.(prompt);
  };
  const handleVote = (id: string, vote: "up" | "down") => {
    setVotes((prev) => ({ ...prev, [id]: vote }));
    props.onFeedback?.(id, vote);
  };
  const setVariant = (id: string, next: number) => setVariants((prev) => ({ ...prev, [id]: next }));

  return { messages, variants, votes, askFollowUp, handleVote, setVariant };
};

export const AiChatThread = (props: AiChatThreadProps) => {
  const cfg = { ...DEFAULT_THREAD_CONFIG, ...props };
  const s = useChatThreadState(props, cfg.initialMessages);
  const userTurns = s.messages.filter((m) => m.role === "user").length;

  return (
    <div
      data-slot="ai-chat-thread"
      data-variant={cfg.variant}
      className={cn(chatThreadVariants({ variant: cfg.variant }), props.className)}
    >
      {cfg.showCheckpoints && <ChatCheckpointsRail count={userTurns} activeIndex={userTurns - 1} />}
      <ThreadMessageList
        messages={s.messages}
        variants={s.variants}
        votes={s.votes}
        showTimestamps={cfg.showTimestamps}
        onSetVariant={s.setVariant}
        onRegenerate={props.onRegenerate}
        onCopy={(text) => props.onCopy?.(text)}
        onVote={s.handleVote}
      />
      <FollowUpBar items={cfg.followUps} onPick={s.askFollowUp} />
      {cfg.showComposer && (
        <ChatFollowUpComposer
          placeholder={cfg.composerPlaceholder}
          streaming={s.messages.some((m) => m.streaming)}
          modelName={props.modelName}
          effortLabel={props.effortLabel}
          footerNote={props.footerNote}
          onSubmit={s.askFollowUp}
          onStop={props.onStop}
        />
      )}
    </div>
  );
};
