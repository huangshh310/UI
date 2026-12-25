"use client";

import { HandoffRequest, type HandoffRequestData } from "@matt-ui/motion";
import { Button } from "@matt-ui/ui";
import { useCallback, useState } from "react";

interface ExternalTicketPayload {
  requester: string;
  category: string;
  queuedSeconds: number;
  origin: "email" | "chat";
  originLabel: string;
  ticketNumber: string;
  attemptedAssistants: readonly { code: string; title: string; accent: string }[];
}

const EXTERNAL_TICKET: ExternalTicketPayload = {
  requester: "周予安",
  category: "退款核验",
  queuedSeconds: 108,
  origin: "chat",
  originLabel: "在线会话",
  ticketNumber: "2841",
  attemptedAssistants: [
    { code: "triage", title: "分流助手", accent: "var(--ui-palette-blue)" },
    { code: "verify", title: "核验助手", accent: "var(--ui-palette-purple)" },
    { code: "search", title: "检索助手", accent: "var(--ui-palette-teal)" },
  ],
};

const adaptTicketPayload = (raw: ExternalTicketPayload): HandoffRequestData => ({
  customer: raw.requester,
  topic: raw.category,
  waitSeconds: raw.queuedSeconds,
  channel: raw.originLabel,
  channelKind: raw.origin,
  ticket: raw.ticketNumber,
  agents: raw.attemptedAssistants.map((bot) => ({
    id: bot.code,
    name: bot.title,
    color: bot.accent,
  })),
});

export default function HandoffRequestAdapterDemo() {
  const [taken, setTaken] = useState(false);

  const handleTakeOver = useCallback(async () => {
    await new Promise<void>((resolve) => {
      window.setTimeout(resolve, 300);
    });
    setTaken(true);
  }, []);

  const handleHandBack = useCallback(async () => {
    await new Promise<void>((resolve) => {
      window.setTimeout(resolve, 300);
    });
    setTaken(false);
  }, []);

  return (
    <div className="mx-auto flex min-h-[180px] w-full max-w-[420px] flex-col items-center gap-4 p-2">
      <div className="flex items-center justify-center gap-2">
        <Button size="sm" variant="outline" onClick={() => setTaken((prev) => !prev)}>
          {taken ? "外部交还智能体" : "外部接手会话"}
        </Button>
      </div>
      <HandoffRequest
        data={EXTERNAL_TICKET}
        adapter={adaptTicketPayload}
        taken={taken}
        onTakeOver={handleTakeOver}
        onHandBack={handleHandBack}
      />
    </div>
  );
}
