"use client";

import { ChatComposer, DecisionCard, type DecisionAnswer } from "@matt-ui/ui";
import { RotateCcw } from "lucide-react";
import { useRef, useState } from "react";
import { AgentGlyph } from "@/demos/agent-glyph";
import { PENDING_DECISIONS } from "./data";

const initialMessage = "Three tasks wait on you – everything else keeps running.";
function Message({ message, restart }: { message: string; restart?: () => void }) {
  return (
    <div className="mb-3 flex min-w-0 items-center gap-2.5 px-3 text-[13px] text-muted-foreground">
      <AgentGlyph className="text-info" />
      <span className="min-w-0 truncate">{message}</span>
      {restart && (
        <button
          type="button"
          className="ml-auto cursor-pointer rounded-md p-1 hover:bg-muted"
          aria-label="Restart decisions"
          onClick={restart}
        >
          <RotateCcw size={14} />
        </button>
      )}
    </div>
  );
}
export default function DecisionCardBasic() {
  const [queue, setQueue] = useState(PENDING_DECISIONS);
  const [message, setMessage] = useState(initialMessage);
  const composer = useRef<HTMLDivElement>(null);
  const file = useRef<HTMLInputElement>(null);
  function decide(id: string, answer: DecisionAnswer) {
    const current = queue.find((d) => d.id === id)!;
    const choice =
      typeof answer === "string"
        ? answer
        : "text" in answer
          ? answer.text
          : current.options?.find((o) => o.id === answer.option)?.title;
    setQueue(queue.filter((d) => d.id !== id));
    setMessage(`${choice} · ${current.task}`);
    if (queue.length === 1) composer.current?.querySelector("textarea")?.focus();
  }
  return (
    <div className="mx-auto grid w-full max-w-[560px] min-w-0 gap-1.5">
      <Message
        message={message}
        restart={
          queue.length
            ? undefined
            : () => {
                setQueue(PENDING_DECISIONS);
                setMessage(initialMessage);
              }
        }
      />
      {queue.length > 0 && <DecisionCard data={queue} onDecide={decide} />}
      <Attachment file={file} pick={setMessage} />
      <ChatComposer
        ref={composer}
        className="[&_[data-slot=composer-write]]:rounded-xl [&_[data-slot=composer-write]]:pt-3 [&_[data-slot=composer-field]]:min-h-11 [&_[data-slot=composer-field]]:text-[13px] [&_[data-slot=composer-tools]]:mt-2 [&_[data-slot=composer-tools]_button]:text-xs"
        tray={false}
        placeholder="Ask for anything…"
        onSend={setMessage}
        onAttach={(action) => {
          if (action === "files") file.current?.click();
          else setMessage(`Selected: ${action}`);
        }}
      />
    </div>
  );
}

function Attachment({
  file,
  pick,
}: {
  file: React.RefObject<HTMLInputElement | null>;
  pick: (name: string) => void;
}) {
  return (
    <input
      ref={file}
      hidden
      type="file"
      onChange={(event) => {
        const attachment = event.target.files?.[0];
        if (attachment) pick(attachment.name);
      }}
    />
  );
}
