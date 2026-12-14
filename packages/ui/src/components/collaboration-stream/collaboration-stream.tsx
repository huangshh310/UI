"use client";

import { cn } from "@matt-ui/utils";
import { useState } from "react";
import { StreamComposer } from "./collaboration-stream.composer.js";
import { StreamLog } from "./collaboration-stream.log.js";
import { StreamPreview } from "./collaboration-stream.preview.js";
import { StreamTabs } from "./collaboration-stream.tabs.js";
import type {
  CollaborationStreamProps,
  StreamMessage,
  StreamAttachment,
} from "./collaboration-stream.types.js";
import { collaborationStreamVariants, streamMotion } from "./collaboration-stream.variants.js";

function useStreamChoice(
  controlled: string | null | undefined,
  notify: ((id: string | null) => void) | undefined,
) {
  const [internal, setInternal] = useState<string | null>(null);
  const value = controlled === undefined ? internal : controlled;
  function change(next: string | null) {
    if (next === value) return;
    if (controlled === undefined) setInternal(next);
    notify?.(next);
  }
  return [value, change] as const;
}
function useStreamSelection(props: CollaborationStreamProps) {
  const [selected, select] = useStreamChoice(props.selected, props.onSelectedChange);
  const [focus, setFocus] = useStreamChoice(props.focusAgent, props.onFocusAgentChange);
  const active = focus === "you" || props.agents.some((a) => a.id === focus) ? focus : null;
  function pick(id: string | null) {
    setFocus(null);
    select(id);
  }
  function filter(id: string | null) {
    select(null);
    setFocus(id);
  }
  return {
    selected: props.messages.some((m) => m.id === selected) ? selected : null,
    active,
    pick,
    filter,
  };
}
function useStreamOptions(props: CollaborationStreamProps) {
  const {
    agents,
    messages,
    task,
    title = "智能体对话",
    live = false,
    maxHeight = 520,
    placeholder = "给智能体发消息，输入 @ 提及成员",
    onSend,
    logos,
    className,
    selected,
    onSelectedChange,
    focusAgent,
    onFocusAgentChange,
    ...rest
  } = props;
  const selection = useStreamSelection({
    agents,
    messages,
    selected,
    onSelectedChange,
    focusAgent,
    onFocusAgentChange,
  });
  return {
    agents,
    messages,
    task,
    title,
    live,
    maxHeight,
    placeholder,
    onSend,
    logos,
    className,
    rest,
    selection,
  };
}
function useStreamView(props: CollaborationStreamProps) {
  const options = useStreamOptions(props);
  const { agents, onSend, selection } = options;
  const [reply, setReply] = useState<StreamMessage | null>(null);
  const [file, setFile] = useState<{ message: StreamMessage; attachment: StreamAttachment } | null>(
    null,
  );
  const label = options.task ? `${options.title} · ${options.task}` : options.title;
  const events = {
    agents,
    logos: options.logos,
    pick: selection.pick,
    reply: onSend ? setReply : undefined,
    preview,
  };
  const attachmentProps = {
    agents,
    message: file?.message,
    attachment: file?.attachment ?? null,
    onClose: () => setFile(null),
  };
  function preview(message: StreamMessage, attachment: StreamAttachment) {
    setFile({ message, attachment });
  }
  return { options, events, attachmentProps, label, reply, setReply };
}
export function CollaborationStream(props: CollaborationStreamProps) {
  const { options, events, attachmentProps, label, reply, setReply } = useStreamView(props);
  const { agents, messages, live, onSend, selection } = options;
  return (
    <div
      {...options.rest}
      data-slot="collaboration-stream"
      className={cn(collaborationStreamVariants, options.className)}
    >
      <style>{streamMotion}</style>
      <StreamTabs
        label={label}
        agents={agents}
        live={live}
        active={selection.active}
        pick={selection.filter}
      />
      <StreamLog
        messages={messages}
        label={label}
        live={live}
        maxHeight={options.maxHeight}
        selected={selection.selected}
        active={selection.active}
        events={events}
      />
      {onSend && (
        <StreamComposer
          agents={agents}
          reply={reply}
          onCancel={() => setReply(null)}
          onSend={onSend}
          placeholder={options.placeholder}
        />
      )}
      <StreamPreview {...attachmentProps} />
    </div>
  );
}
