"use client";

import { CollaborationStream, type StreamMessage, type StreamSend } from "@matt-ui/ui";
import { useEffect, useMemo, useState } from "react";
import { DEMO_AGENTS, DEMO_CONVERSATION, DEMO_LOGOS } from "./data";

function usePlayback(stopped: boolean) {
  const [step, advance] = useState(5);
  const [paused, pause] = useState(false);
  const next = DEMO_CONVERSATION[step];
  const [typing, write] = useState(false);

  useEffect(() => {
    if (!next || paused || stopped || window.matchMedia("(prefers-reduced-motion: reduce)").matches)
      return;
    const timer = window.setTimeout(
      () => {
        if (!typing && next.kind !== "spawn") {
          write(true);
          return;
        }
        write(false);
        advance(step + 1);
      },
      typing ? 1600 : 3600,
    );
    return () => window.clearTimeout(timer);
  }, [next, step, typing, stopped, paused]);

  return { step, advance, typing, write, next, pause };
}

function useRun() {
  const [sent, append] = useState<StreamMessage[]>([]);
  const { step, advance, typing, write, next, pause } = usePlayback(!!sent.length);

  function send({ text, to, replyTo }: StreamSend) {
    const at = new Intl.DateTimeFormat(undefined, {
      hour: "2-digit",
      minute: "2-digit",
    }).format(new Date());
    append((previous) => [
      ...previous,
      ...to.map((recipient) => ({
        id: `sent-${previous.length}-${recipient}`,
        from: "you",
        to: recipient,
        kind: "reply" as const,
        text,
        replyTo,
        at,
      })),
    ]);
    write(false);
  }

  const data = useMemo(() => {
    const messages = DEMO_CONVERSATION.slice(0, step);
    if (next && typing) messages.push({ ...next, typing: true, text: "" });
    return { agents: DEMO_AGENTS, messages: messages.concat(sent) };
  }, [step, next, typing, sent]);

  return {
    data,
    send,
    pause,
    finish: () => {
      advance(DEMO_CONVERSATION.length);
      write(false);
    },
    done: !next,
  };
}

export default function CollaborationStreamBasic() {
  const run = useRun();
  return (
    <div
      className="w-full max-w-[756px] min-w-0"
      onFocus={() => run.pause(true)}
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget)) run.pause(false);
      }}
    >
      <CollaborationStream
        data={run.data}
        maxHeight={500}
        live
        task="定价页改版"
        logos={DEMO_LOGOS}
        onSend={run.send}
      />
      {!run.done && (
        <div className="mt-2 text-right">
          <button
            type="button"
            className="cursor-pointer rounded-md text-xs text-muted-foreground hover:text-foreground focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-ring"
            onClick={run.finish}
          >
            查看完整对话
          </button>
        </div>
      )}
    </div>
  );
}
