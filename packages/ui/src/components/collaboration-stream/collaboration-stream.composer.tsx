import { cn } from "@matt-ui/utils";
import { ArrowUp, X } from "lucide-react";
import { type KeyboardEvent, useId, useLayoutEffect, useRef, useState } from "react";
import { StreamMark, streamAgentName } from "./collaboration-stream.mark.js";
import { StreamMentions } from "./collaboration-stream.mentions.js";
import type {
  CollaborationStreamLabels,
  StreamAgent,
  StreamMessage,
  StreamSend,
} from "./collaboration-stream.types.js";
import { streamButton } from "./collaboration-stream.variants.js";

type StreamComposerProps = {
  agents: readonly StreamAgent[];
  reply: StreamMessage | null;
  labels: CollaborationStreamLabels;
  onCancel: () => void;
  onSend: (value: StreamSend) => void;
  placeholder: string;
};

type StreamMention = { start: number; end: number; query: string };

function mentionAt(text: string, end: number): StreamMention | null {
  for (let start = end - 1; start >= 0; start--) {
    if (!text[start]!.trim()) break;
    if (text[start] === "@" && !text[start - 1]?.trim()) {
      return { start, end, query: text.slice(start + 1, end).toLowerCase() };
    }
  }
  return null;
}

function streamRecipients(
  agents: readonly StreamAgent[],
  body: string,
  reply: StreamMessage | null,
) {
  const to = reply ? [reply.from] : [];
  if (!body.includes("@")) return to;
  const lower = body.toLowerCase();
  const mentioned = agents.filter((agent) => {
    const token = "@" + agent.name.toLowerCase();
    for (let i = lower.indexOf(token); i !== -1; i = lower.indexOf(token, i + token.length)) {
      if (!lower[i - 1]?.trim() && !/[\p{L}\p{N}_]/u.test(lower[i + token.length] ?? ""))
        return true;
    }
    return false;
  });
  for (const agent of mentioned) if (agent.id !== reply?.from) to.push(agent.id);
  return to;
}

function useStreamField(reply: StreamMessage | null) {
  const field = useRef<HTMLTextAreaElement>(null);
  const insertionEnd = useRef<number | null>(null);
  const [text, setText] = useState("");
  const [mention, setMention] = useState<StreamMention | "button" | null>(null);
  const [index, setIndex] = useState(0);

  useLayoutEffect(() => {
    if (reply) field.current?.focus();
  }, [reply]);
  useLayoutEffect(() => {
    if (insertionEnd.current !== null) {
      field.current?.setSelectionRange(insertionEnd.current, insertionEnd.current);
      insertionEnd.current = null;
    }
  });

  function pick(agent: StreamAgent) {
    if (!mention) return;
    const input = field.current!;
    const start = mention === "button" ? input.selectionStart : mention.start;
    const end = mention === "button" ? input.selectionEnd : mention.end;
    const space = text[start - 1]?.trim() ? " " : "";
    const prefix = `${text.slice(0, start)}${space}@${agent.name} `;
    insertionEnd.current = prefix.length;
    setText(prefix + text.slice(end));
    setMention(null);
    input.focus();
  }

  return { field, text, setText, mention, setMention, pick, index, setIndex };
}

function useComposer(props: StreamComposerProps) {
  const { agents, reply, onCancel, onSend } = props;
  const draft = useStreamField(reply);
  const { mention, index, field, setText, setMention, text } = draft;
  const listId = useId();
  const query = mention && mention !== "button" ? mention.query : "";
  const choices = query
    ? agents.filter((agent) => agent.name.toLowerCase().includes(query))
    : agents;
  const open = !!mention && choices.length > 0;
  const selected = index < choices.length ? index : 0;
  const body = text.trim();

  const to = streamRecipients(agents, body, reply);
  function send() {
    if (!body) return;
    onSend({ text: body, to: to.length ? to : ["all"], ...(reply && { replyTo: reply.id }) });
    setText("");
    setMention(null);
    onCancel();
    field.current?.focus();
  }

  return { ...props, ...draft, choices, selected, open, body, to, listId, send };
}

type Draft = ReturnType<typeof useComposer>;

function navigateMentions(event: KeyboardEvent<HTMLTextAreaElement>, state: Draft) {
  const { choices, selected, setIndex, pick, setMention } = state;
  const key = event.key;
  if (key === "ArrowUp" || key === "ArrowDown") {
    event.preventDefault();
    setIndex((selected + (key === "ArrowDown" ? 1 : -1) + choices.length) % choices.length);
    return true;
  }
  if ((key === "Enter" || key === "Tab") && !event.shiftKey) {
    event.preventDefault();
    pick(choices[selected]!);
    return true;
  }
  if (["ArrowLeft", "ArrowRight", "Home", "End"].includes(key)) setMention(null);

  return false;
}

function StreamEditor({ state }: { state: Draft }) {
  const { reply, agents, field, open, selected, listId, text, labels } = state;
  const replyName = reply ? streamAgentName(agents, reply.from, labels) : "";
  return (
    <div className="relative mx-1 grid min-h-10 text-[13px] leading-5">
      <div
        aria-hidden
        dir="auto"
        className="invisible max-h-[120px] overflow-hidden whitespace-pre-wrap [overflow-wrap:anywhere]"
      >
        {text}
        {"\u200b"}
      </div>
      <textarea
        aria-label={labels.composerAria}
        aria-controls={open ? listId : undefined}
        aria-activedescendant={open ? `${listId}-${selected}` : undefined}
        aria-autocomplete="list"
        ref={field}
        placeholder={reply ? labels.replyPlaceholder(replyName) : state.placeholder}
        rows={2}
        dir="auto"
        value={text}
        onChange={(event) => {
          const { value, selectionStart } = event.currentTarget;
          state.setText(value);
          state.setMention(mentionAt(value, selectionStart));
          state.setIndex(0);
        }}
        onClick={() => state.setMention(null)}
        onBlur={() => state.setMention(null)}
        onKeyDown={(event) => {
          if (event.nativeEvent.isComposing || event.nativeEvent.keyCode === 229) return;
          if (open && navigateMentions(event, state)) return;
          if (event.key === "Enter" && !event.shiftKey) {
            event.preventDefault();
            state.send();
          }
        }}
        className="absolute inset-0 m-0 block size-full resize-none appearance-none overflow-y-auto rounded-none border-0 bg-transparent p-0 font-sans text-[length:inherit] leading-[inherit] text-inherit shadow-none outline-none placeholder:text-muted-foreground"
      />
    </div>
  );
}

function ReplyContext({ state }: { state: Draft }) {
  const { reply, agents, labels, onCancel, field } = state;
  if (!reply) return null;
  const replyName = streamAgentName(agents, reply.from, labels);
  return (
    <div className="rounded-lg bg-muted px-2 py-1 text-xs leading-[18px] text-muted-foreground">
      <div className="flex items-center gap-1">
        <span className="shrink-0">{labels.replyingPrefix}</span>
        <StreamMark agents={agents} id={reply.from} size={10} />
        <span className="truncate text-foreground">{replyName}</span>
        <button
          type="button"
          aria-label={labels.cancelReplyAria}
          className={cn(
            streamButton,
            "-my-0.5 -mr-1 ml-auto size-6 shrink-0 justify-center rounded-md hover:bg-background hover:text-foreground",
          )}
          onClick={() => {
            onCancel();
            field.current?.focus();
          }}
        >
          <X aria-hidden size={12} />
        </button>
      </div>
      <div className="truncate">{reply.text}</div>
    </div>
  );
}

function StreamRecipients({ state }: { state: Draft }) {
  const { to, agents, labels } = state;
  return (
    <div
      className="flex min-w-0 flex-1 items-center gap-2 overflow-hidden whitespace-nowrap"
      aria-live="polite"
    >
      {to.length ? labels.sendingToPrefix : labels.sendingToEveryone}
      {to.map((id) => (
        <span key={id} className="inline-flex min-w-0 items-center gap-1 text-foreground">
          <StreamMark agents={agents} id={id} size={10} />
          <span className="truncate">{streamAgentName(agents, id, labels)}</span>
        </span>
      ))}
    </div>
  );
}

function StreamActions({ state }: { state: Draft }) {
  const { agents, open, listId, setMention, setIndex, field, body, send, labels } = state;
  return (
    <div className="flex min-w-0 items-center gap-2 text-xs text-muted-foreground">
      <button
        type="button"
        aria-label={labels.mentionButtonAria}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={open ? listId : undefined}
        disabled={!agents.length}
        className={cn(
          streamButton,
          "size-7 shrink-0 justify-center rounded-full text-sm hover:bg-accent hover:text-accent-foreground aria-expanded:bg-accent aria-expanded:text-accent-foreground",
        )}
        onMouseDown={(event) => event.preventDefault()}
        onClick={() => {
          setMention(open ? null : "button");
          setIndex(0);
          field.current?.focus();
        }}
      >
        @
      </button>
      <StreamRecipients state={state} />
      <button
        type="button"
        aria-label={labels.sendAria}
        className={cn(
          streamButton,
          "size-7 shrink-0 justify-center rounded-full bg-foreground text-background motion-safe:transition-colors motion-safe:duration-(--ui-duration-fast) hover:bg-foreground/85 disabled:pointer-events-none disabled:bg-muted disabled:text-muted-foreground",
        )}
        disabled={!body}
        onClick={send}
      >
        <ArrowUp aria-hidden size={15} strokeWidth={1.75} />
      </button>
    </div>
  );
}

export function StreamComposer(props: StreamComposerProps) {
  const state = useComposer(props);
  const {
    agents,
    open,
    choices,
    listId,
    selected,
    setIndex,
    pick,
    reply,
    setMention,
    onCancel,
    field,
    labels,
  } = state;
  return (
    <div
      data-slot="stream-composer"
      className="relative min-w-0 shrink-0 pt-1.5"
      onKeyDownCapture={(event) => {
        if (event.key !== "Escape" || event.nativeEvent.isComposing || (!open && !reply)) return;
        event.preventDefault();
        event.stopPropagation();
        if (open) setMention(null);
        else onCancel();
        field.current?.focus();
      }}
    >
      {open && (
        <StreamMentions
          agents={agents}
          choices={choices}
          listId={listId}
          listboxLabel={labels.mentionListboxAria}
          selected={selected}
          onHighlight={setIndex}
          onPick={pick}
        />
      )}
      <div className="flex flex-col gap-2 rounded-2xl bg-card px-2.5 pt-3 pb-2.5 text-card-foreground shadow-xs ring-1 ring-border has-[textarea:focus-visible]:ring-ring">
        <ReplyContext state={state} />
        <StreamEditor state={state} />
        <StreamActions state={state} />
      </div>
    </div>
  );
}
