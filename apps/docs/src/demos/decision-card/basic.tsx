"use client";

import { ChatComposer, DecisionCard, type Decision, type DecisionAnswer } from "@matt-ui/ui";
import { RotateCcw } from "lucide-react";
import { useRef, useState } from "react";
import { AgentGlyph } from "@/demos/agent-glyph";

const pending: Decision[] = [
  {
    id: "queue",
    task: "Ingest pipeline",
    question: "Which queue should the ingest service use?",
    options: [
      {
        id: "kafka",
        title: "Kafka",
        summary: "Replay a day of events after a failed deploy",
        recommended: true,
      },
      { id: "sqs", title: "SQS", summary: "Fully managed, with no event replay" },
      {
        id: "pg",
        title: "Postgres queue",
        summary: "Use the existing database, with less capacity for bursts",
      },
      {
        id: "nats",
        title: "NATS JetStream",
        summary: "Lightweight replay, with a smaller community",
      },
    ],
  },
  {
    id: "dashboard",
    task: "Client dashboard",
    question: "Which empty state for the dashboard?",
    kind: "pick",
    options: [
      {
        id: "image",
        title: "Illustration",
        blocks: [
          [40, 18, 20, 26],
          [28, 54, 44, 5],
          [34, 64, 32, 4, 0.07],
          [42, 76, 16, 9, 0.45],
        ],
      },
      {
        id: "steps",
        title: "Setup checklist",
        recommended: true,
        blocks: [
          [10, 14, 38, 6],
          [10, 27, 80, 4, 0.08],
          [10, 27, 28, 4, 0.45],
          [10, 43, 6, 9, 0.45],
          [22, 45, 46, 5],
          [10, 60, 6, 9, 0.08],
          [22, 62, 38, 5, 0.08],
          [10, 77, 6, 9, 0.08],
          [22, 79, 32, 5, 0.08],
        ],
      },
      {
        id: "data",
        title: "Sample data",
        blocks: [
          [28, 14, 44, 15, 0.45],
          ...[28, 40, 20, 52, 36, 60].map((height, i) => [
            12 + i * 13,
            85 - height,
            8,
            height,
            0.08,
          ]),
        ],
      },
    ],
  },
  {
    id: "weekly",
    kind: "approval",
    task: "Weekly update",
    question: "Send the weekly update to Northwind?",
    facts: [
      { label: "To", value: "Dana Reyes, Northwind" },
      { label: "Subject", value: "Week 45: ingest is live, dashboard in review" },
      {
        label: "Body",
        value:
          "Ingest is running on staging. All events from Tuesday’s traffic spike were processed.",
      },
    ],
  },
];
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
export function DecisionCardBasic() {
  const [queue, setQueue] = useState(pending);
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
                setQueue(pending);
                setMessage(initialMessage);
              }
        }
      />
      <DecisionCard decisions={queue} onDecide={decide} />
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
