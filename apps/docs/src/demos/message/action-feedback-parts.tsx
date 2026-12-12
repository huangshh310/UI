"use client";

/**
 * Message 操作条示例的展示部件：原因选择、反馈原因行、操作栏与助手消息外壳。
 */
import {
  Message,
  MessageAction,
  MessageActions,
  MessageBranch,
  MessageBranchContent,
  MessageBranchSelector,
  MessageContent,
} from "@matt-ui/ui";
import { Copy, RotateCcw, Send, ThumbsDown, ThumbsUp, Volume2 } from "lucide-react";
import { useEffect, type RefObject } from "react";
import {
  DRAFTS,
  REASONS,
  type FeedbackState,
  type RegenerationState,
  type Vote,
} from "./use-action-feedback";

/** 朗读态的四根跳动词条，减弱动效偏好下保持静止 */
const Equalizer = () => (
  <span aria-hidden="true" className="flex h-3.5 items-end gap-0.5">
    {[7, 12, 9, 14].map((height, index) => (
      <span
        key={height}
        className="w-0.5 animate-pulse rounded-full bg-signal motion-reduce:animate-none"
        style={{ height, animationDelay: `${index * 120}ms`, animationDuration: "720ms" }}
      />
    ))}
  </span>
);

const ReasonChips = ({
  selected,
  onSelect,
}: {
  selected: string | null;
  onSelect: (reason: string) => void;
}) => (
  <fieldset className="m-0 flex min-w-0 flex-wrap items-center gap-1.5 border-0 p-0">
    <legend className="sr-only">反馈原因</legend>
    {REASONS.map((reason) => (
      <button
        key={reason}
        type="button"
        aria-pressed={selected === reason}
        onClick={() => onSelect(reason)}
        className={`cursor-pointer rounded-full border border-solid px-2.5 py-1 font-sans text-[11px] font-medium transition-colors outline-none focus-visible:ring-1 focus-visible:ring-ring focus-visible:ring-inset ${
          selected === reason
            ? "border-border bg-secondary text-foreground dark:border-white/15"
            : "border-border/70 bg-transparent text-muted-foreground hover:bg-secondary/60 hover:text-foreground dark:border-white/10"
        }`}
      >
        {reason}
      </button>
    ))}
  </fieldset>
);

interface FeedbackBodyProps {
  reason: string | null;
  other: string;
  onReason: (reason: string) => void;
  onOther: (value: string) => void;
  onSend: () => void;
}

const FeedbackBody = ({ reason, other, onReason, onOther, onSend }: FeedbackBodyProps) => {
  const canSend = reason !== null && (reason !== "其他" || other.trim().length > 0);
  return (
    <div className="mt-1.5 flex flex-col gap-2 rounded-xl border border-solid border-border bg-card/70 p-2.5 dark:border-white/10 dark:bg-white/[0.03]">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="font-sans text-[11px] text-muted-foreground">哪里不满意？</span>
        <ReasonChips selected={reason} onSelect={onReason} />
      </div>
      {reason === "其他" && (
        <input
          value={other}
          onChange={(event) => onOther(event.target.value)}
          onKeyDown={(event) => {
            if (event.key === "Enter" && canSend) onSend();
          }}
          placeholder="补充一句原因，回车发送"
          aria-label="其他反馈原因"
          className="h-8 w-full rounded-lg border border-solid border-border bg-background px-2.5 font-sans text-xs text-foreground outline-none placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-1 focus-visible:ring-ring focus-visible:ring-inset dark:border-white/10 dark:bg-black/20"
        />
      )}
      <div className="flex justify-end">
        <button
          type="button"
          disabled={!canSend}
          onClick={onSend}
          className="inline-flex h-7 cursor-pointer items-center gap-1.5 rounded-lg border border-solid border-transparent bg-primary px-2.5 font-sans text-[11px] font-medium text-primary-foreground transition-opacity hover:opacity-90 disabled:pointer-events-none disabled:opacity-40"
        >
          <Send aria-hidden="true" className="size-3" />
          <span>发送反馈</span>
        </button>
      </div>
    </div>
  );
};

interface FeedbackPanelProps extends FeedbackBodyProps {
  id: string;
  open: boolean;
  onClose: () => void;
}

/** 原因行：0fr → 1fr 行高过渡开合，关闭时 inert 阻断隐藏内容聚焦 */
const FeedbackPanel = ({ id, open, onClose, ...body }: FeedbackPanelProps) => {
  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      event.preventDefault();
      onClose();
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  return (
    <div
      id={id}
      className="grid transition-[grid-template-rows] duration-(--ui-duration-normal) ease-out motion-reduce:transition-none"
      style={{ gridTemplateRows: open ? "1fr" : "0fr" }}
    >
      <div className="overflow-hidden" inert={!open}>
        <FeedbackBody {...body} />
      </div>
    </div>
  );
};

interface VoteActionsProps {
  vote: Vote;
  open: boolean;
  speaking: boolean;
  panelId: string;
  downWrapRef: RefObject<HTMLSpanElement | null>;
  onVote: (kind: "up" | "down") => void;
  onToggleSpeak: () => void;
}

const VoteActions = ({
  vote,
  open,
  speaking,
  panelId,
  downWrapRef,
  onVote,
  onToggleSpeak,
}: VoteActionsProps) => (
  <>
    <MessageAction label="赞同回复" active={vote === "up"} onClick={() => onVote("up")}>
      <ThumbsUp aria-hidden="true" className="size-3.5" />
    </MessageAction>
    <span ref={downWrapRef} className="inline-flex">
      <MessageAction
        label="反对回复"
        tone="destructive"
        active={vote === "down"}
        aria-expanded={open}
        aria-controls={panelId}
        onClick={() => onVote("down")}
      >
        <ThumbsDown aria-hidden="true" className="size-3.5" />
      </MessageAction>
    </span>
    <MessageAction
      label={speaking ? "停止朗读" : "朗读回复"}
      active={speaking}
      onClick={onToggleSpeak}
    >
      {speaking ? <Equalizer /> : <Volume2 aria-hidden="true" className="size-3.5" />}
    </MessageAction>
  </>
);

const ActionBar = ({
  text,
  regenerating,
  onRegenerate,
  ...votes
}: VoteActionsProps & {
  text: string;
  regenerating: boolean;
  onRegenerate: () => void;
}) => (
  <MessageActions revealOnHover>
    <MessageBranchSelector />
    <MessageAction label="复制回复" copyText={text}>
      <Copy aria-hidden="true" className="size-3.5" />
    </MessageAction>
    <MessageAction
      label="重新生成回复"
      aria-busy={regenerating}
      onClick={() => {
        if (!regenerating) onRegenerate();
      }}
    >
      <RotateCcw
        aria-hidden="true"
        className={`size-3.5 ${regenerating ? "animate-spin motion-reduce:animate-none" : ""}`}
      />
    </MessageAction>
    <VoteActions {...votes} />
  </MessageActions>
);

const FeedbackSection = ({
  feedback,
  panelId,
  onSendFeedback,
}: {
  feedback: FeedbackState;
  panelId: string;
  onSendFeedback: () => void;
}) => (
  <>
    <FeedbackPanel
      id={panelId}
      open={feedback.open}
      reason={feedback.reason}
      other={feedback.other}
      onReason={feedback.setReason}
      onOther={feedback.setOther}
      onSend={onSendFeedback}
      onClose={feedback.close}
    />
    {feedback.sent && (
      <output className="m-0 font-sans text-[11px] text-muted-foreground">
        已记录反馈，感谢。
      </output>
    )}
  </>
);

export const AssistantMessage = ({
  text,
  feedback,
  regeneration,
  speaking,
  toggleSpeak,
  panelId,
  onSendFeedback,
}: {
  text: string;
  feedback: FeedbackState;
  regeneration: RegenerationState;
  speaking: boolean;
  toggleSpeak: () => void;
  panelId: string;
  onSendFeedback: () => void;
}) => (
  <Message from="assistant" author="Matt AI" model="Matt Pro 4" timestamp="14:22">
    <MessageBranch branch={regeneration.version} onBranchChange={regeneration.select}>
      <MessageBranchContent>
        {DRAFTS.map((draft) => (
          <div key={draft.slice(0, 8)}>
            <MessageContent>{draft}</MessageContent>
          </div>
        ))}
      </MessageBranchContent>
      <ActionBar
        text={text}
        regenerating={regeneration.regenerating}
        onRegenerate={regeneration.regenerate}
        vote={feedback.vote}
        open={feedback.open}
        speaking={speaking}
        panelId={panelId}
        downWrapRef={feedback.downWrapRef}
        onVote={feedback.toggleVote}
        onToggleSpeak={toggleSpeak}
      />
    </MessageBranch>
    <FeedbackSection feedback={feedback} panelId={panelId} onSendFeedback={onSendFeedback} />
  </Message>
);
