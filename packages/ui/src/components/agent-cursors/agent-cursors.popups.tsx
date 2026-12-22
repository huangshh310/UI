"use client";

import { Popover } from "@base-ui/react/popover";
import { ArrowUp, Check, X } from "lucide-react";
import { useState } from "react";
import { AnnotationFace, AnnotationPopup } from "./agent-cursors.annotation.js";
import type {
  AgentCursorsBaseProps,
  AgentCursorsLabels,
  CursorAgent,
  DocComment,
  DocSuggestion,
} from "./agent-cursors.types.js";

const actionBtn =
  "m-0 box-border inline-flex h-7 shrink-0 cursor-pointer appearance-none items-center justify-center gap-1 rounded-full border-0 py-0 font-sans text-xs font-medium whitespace-nowrap outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-solid focus-visible:outline-ring disabled:cursor-not-allowed disabled:opacity-50";
const primaryBtn = `${actionBtn} bg-foreground text-background hover:bg-foreground/90`;
const iconBtn = `${primaryBtn} w-7 px-0`;

function SuggestionActions({
  onAccept,
  onReject,
  suggestion,
  labels,
}: {
  suggestion: DocSuggestion;
  onAccept: AgentCursorsBaseProps["onAccept"];
  onReject: AgentCursorsBaseProps["onReject"];
  labels: AgentCursorsLabels;
}) {
  if (!onReject && !onAccept) return null;
  return (
    <div className="flex flex-wrap justify-end gap-1.5">
      {onReject && (
        <Popover.Close
          onClick={() => onReject(suggestion)}
          className={`${actionBtn} bg-secondary px-3 text-secondary-foreground hover:bg-accent`}
        >
          <X aria-hidden="true" size={14} />
          {labels.reject}
        </Popover.Close>
      )}
      {onAccept && (
        <Popover.Close onClick={() => onAccept(suggestion)} className={`${primaryBtn} px-3`}>
          <Check aria-hidden="true" size={14} />
          {labels.accept}
        </Popover.Close>
      )}
    </div>
  );
}

const SuggestionDiff = ({
  suggestion,
  removed,
  insert,
  color,
}: {
  suggestion: DocSuggestion;
  removed: string;
  insert: string;
  color?: string;
}) => (
  <span style={{ color }}>
    {removed && (
      <del data-source={suggestion.at} className="bg-current/5 line-through opacity-70">
        {removed}
      </del>
    )}
    {insert && (
      <ins data-insert={suggestion.id} className="bg-current/10 underline underline-offset-4">
        {insert}
      </ins>
    )}
  </span>
);

const describeChange = (removed: string, insert: string, labels: AgentCursorsLabels) => {
  if (!removed) return labels.changeInsert(insert);
  return insert ? labels.changeReplace(removed, insert) : labels.changeDelete(removed);
};

export interface SuggestionTextProps {
  suggestion: DocSuggestion;
  agent: CursorAgent | undefined;
  removed: string;
  onAccept: AgentCursorsBaseProps["onAccept"];
  onReject: AgentCursorsBaseProps["onReject"];
  labels: AgentCursorsLabels;
}

export function SuggestionText(props: SuggestionTextProps) {
  const { suggestion, agent, removed, onAccept, onReject, labels } = props;
  const name = agent?.name ?? suggestion.agent;
  const insert = suggestion.insert ?? "";
  return (
    <AnnotationPopup
      label={labels.suggestionTrigger(name, removed, insert)}
      trigger={
        <SuggestionDiff
          suggestion={suggestion}
          removed={removed}
          insert={insert}
          color={agent?.color}
        />
      }
    >
      <Popover.Title className="m-0 flex items-center gap-2 text-sm font-semibold">
        <AnnotationFace agent={agent} name={name} />
        {labels.suggestionTitle(name)}
      </Popover.Title>
      <Popover.Description className="m-0 whitespace-pre-wrap">
        {describeChange(removed, insert, labels)}
      </Popover.Description>
      {suggestion.note && (
        <p className="m-0 text-xs leading-5 whitespace-pre-wrap text-muted-foreground">
          {suggestion.note}
        </p>
      )}
      <SuggestionActions
        suggestion={suggestion}
        onAccept={onAccept}
        onReject={onReject}
        labels={labels}
      />
    </AnnotationPopup>
  );
}

function ReplyField({
  comment,
  onReply,
  labels,
}: {
  comment: DocComment;
  onReply: NonNullable<AgentCursorsBaseProps["onReply"]>;
  labels: AgentCursorsLabels;
}) {
  const [draft, setDraft] = useState("");
  const reply = draft.trim();
  const send = () => {
    if (!reply) return;
    onReply(comment, reply);
    setDraft("");
  };
  return (
    <div className="flex items-center gap-1.5">
      <input
        aria-label={labels.replyLabel}
        placeholder={labels.replyPlaceholder}
        value={draft}
        onChange={(event) => setDraft(event.target.value)}
        onKeyDown={(event) => {
          if (event.key !== "Enter" || event.nativeEvent.isComposing) return;
          event.preventDefault();
          send();
        }}
        className="m-0 box-border h-8 min-w-0 flex-1 appearance-none rounded-lg border border-solid border-border bg-background px-2.5 py-0 font-sans text-sm text-foreground outline-none placeholder:text-muted-foreground focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-solid focus-visible:outline-ring"
      />
      <button
        type="button"
        aria-label={labels.sendReply}
        className={iconBtn}
        disabled={!reply}
        onClick={send}
      >
        <ArrowUp aria-hidden="true" size={16} />
      </button>
    </div>
  );
}

export function CommentPin({
  comment,
  agent,
  onResolveComment,
  onReply,
  labels,
}: {
  comment: DocComment;
  agent: CursorAgent | undefined;
  onResolveComment: AgentCursorsBaseProps["onResolveComment"];
  onReply: AgentCursorsBaseProps["onReply"];
  labels: AgentCursorsLabels;
}) {
  const name = agent?.name ?? comment.agent;
  return (
    <AnnotationPopup
      key={comment.open ? "auto" : "manual"}
      initiallyOpen={!!comment.open}
      pinId={comment.id}
      label={labels.commentTrigger(name)}
      trigger={<AnnotationFace agent={agent} name={name} />}
    >
      <div className="flex items-center justify-between gap-2">
        <Popover.Title className="m-0 flex items-center gap-2 text-sm font-semibold">
          <AnnotationFace agent={agent} name={name} />
          {name}
          <span className="sr-only">{labels.commentSuffixSr}</span>
        </Popover.Title>
        {onResolveComment && (
          <Popover.Close
            aria-label={labels.resolveComment}
            className={iconBtn}
            onClick={() => onResolveComment(comment)}
          >
            <Check aria-hidden="true" size={16} />
          </Popover.Close>
        )}
      </div>
      <Popover.Description data-comment-text={comment.id} className="m-0 whitespace-pre-wrap">
        {comment.text}
      </Popover.Description>
      {onReply && <ReplyField comment={comment} onReply={onReply} labels={labels} />}
    </AnnotationPopup>
  );
}
