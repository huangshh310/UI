"use client";

import { AgentCursors, acceptSuggestion } from "@matt-ui/ui";
import { useState } from "react";
import { COLLAB_SESSION_RESPONSE, toAgentCursorsData, type CollabSessionResponse } from "./data";

export default function AgentCursorsAdapterDemo() {
  const [response, setResponse] = useState<CollabSessionResponse>(COLLAB_SESSION_RESPONSE);

  const accept = (id: string) => {
    const adapted = toAgentCursorsData(response);
    const next = acceptSuggestion(adapted.blocks, adapted.suggestions ?? [], id);
    setResponse((prev) => ({
      ...prev,
      nodes: prev.nodes.map((node) => {
        const updated = next.blocks.find((b) => b.id === node.key);
        return updated?.text !== undefined ? { ...node, body: updated.text } : node;
      }),
      proposals: prev.proposals.filter((p) => next.suggestions.some((s) => s.id === p.id)),
    }));
  };

  return (
    <AgentCursors
      className="mx-auto w-full max-w-[700px]"
      title={response.docName}
      data={response}
      adapter={toAgentCursorsData}
      onAccept={({ id }) => accept(id)}
      onReject={({ id }) =>
        setResponse((prev) => ({ ...prev, proposals: prev.proposals.filter((p) => p.id !== id) }))
      }
      labels={{
        accept: "Accept",
        reject: "Reject",
        suggestionsCount: (count) => `${count} suggestions`,
        presentCount: (count) => `${count} online`,
        suggestionTitle: (name) => `${name} suggested`,
      }}
    />
  );
}
