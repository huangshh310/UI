"use client";

import { PromptHistory, type PromptTurn } from "@matt-ui/ui";
import { useState } from "react";

const WORKSPACE_TURNS: PromptTurn[] = [
  {
    id: "w1",
    prompt: "重构模型路由器流光路径动画为逐帧驱动",
    status: "done",
    files: ["model-router.flow.tsx", "model-router.streaks.ts"],
    cost: 0.05,
    model: "Claude Opus 5.5",
  },
  {
    id: "w2",
    parent: "w1",
    prompt: "使用 CSS keyframes 驱动单条短线",
    status: "done",
    files: ["model-router.variants.ts"],
    cost: 0.02,
    model: "GPT-5.5",
  },
  {
    id: "w3",
    parent: "w1",
    prompt: "使用 12 层同心渐变流光与按占比加权生成脉冲",
    status: "done",
    files: ["model-router.streaks.ts", "model-router.variants.ts"],
    cost: 0.04,
    model: "Claude Opus 5.5",
  },
  {
    id: "w4",
    parent: "w3",
    prompt: "补充 360px 窄屏无横向溢出端到端断言",
    status: "failed",
    files: ["model-router.spec.ts"],
    cost: 0.02,
    model: "Gemini 3 Flash",
  },
];

export function PromptHistoryExtensionsDemo() {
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
        turns={turns}
        head={head}
        searchable
        filterable
        comparable
        pinnedIds={pinnedIds}
        onEdit={handleEdit}
        onOpen={(leaf) => setHead(leaf.id)}
        onTogglePin={togglePin}
        onRetry={retryTurn}
      />
    </div>
  );
}
