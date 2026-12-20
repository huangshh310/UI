"use client";

import { PromptHistory, type PromptTurn } from "@matt-ui/ui";
import { useState } from "react";
import { WORKSPACE_TURNS } from "./data";

export default function PromptHistoryExtensionsDemo() {
  const [turns, setTurns] = useState<PromptTurn[]>(WORKSPACE_TURNS);
  const [head, setHead] = useState("w4");
  const [pinnedIds, setPinnedIds] = useState<string[]>(["w3"]);
  const [seq, setSeq] = useState(5);

  const togglePin = (turn: PromptTurn) => {
    setPinnedIds((prev) =>
      prev.includes(turn.id) ? prev.filter((id) => id !== turn.id) : [...prev, turn.id],
    );
  };

  const retryTurn = (turn: PromptTurn) => {
    setTurns((prev) =>
      prev.map((item) => (item.id === turn.id ? { ...item, status: "done" } : item)),
    );
  };

  const handleEdit = (turn: PromptTurn, prompt: string) => {
    const nextId = `w${seq}`;
    setSeq((n) => n + 1);
    setTurns((prev) => [
      ...prev,
      { id: nextId, parent: turn.parent, prompt, status: "done", cost: 0.03 },
    ]);
    setHead(nextId);
  };

  return (
    <div className="mx-auto w-full max-w-[640px]">
      <PromptHistory
        chat="工程协作扩展模式"
        agent={{ id: "eng-agent", name: "Architect" }}
        data={{ turns, head }}
        searchable
        filterable
        comparable
        pinnedIds={pinnedIds}
        onEdit={handleEdit}
        onOpen={(leaf) => setHead(leaf.id)}
        onTogglePin={togglePin}
        onRetryPrompt={retryTurn}
      />
    </div>
  );
}
