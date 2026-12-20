"use client";

import { PromptHistory, type PromptTurn } from "@matt-ui/ui";
import { RotateCcw } from "lucide-react";
import { useState } from "react";
import { INITIAL_TURNS } from "./data";

export default function PromptHistoryBasicDemo() {
  const [turns, setTurns] = useState<PromptTurn[]>(INITIAL_TURNS);
  const [head, setHead] = useState("t5");
  const [seq, setSeq] = useState(6);

  const handleEdit = (turn: PromptTurn, prompt: string) => {
    const nextId = `t${seq}`;
    setSeq((n) => n + 1);
    setTurns((prev) => [
      ...prev,
      {
        id: nextId,
        parent: turn.parent,
        prompt,
        status: "done",
        files: turn.files ?? ["launch-email.docx"],
        cost: 0.03,
      },
    ]);
    setHead(nextId);
  };

  return (
    <div className="mx-auto flex w-full max-w-[600px] flex-col gap-3">
      <PromptHistory
        chat="发布公告邮件"
        agent={{ id: "writer-agent", name: "Writer" }}
        data={{ turns, head }}
        onEdit={handleEdit}
        onOpen={(leaf) => setHead(leaf.id)}
      />
      <div className="flex items-center justify-between gap-2 text-xs text-muted-foreground">
        <span>点击蓝色当前路径项行内编辑新建分支，点击淡出旧分支即可切回</span>
        <button
          type="button"
          onClick={() => {
            setTurns(INITIAL_TURNS);
            setHead("t5");
            setSeq(6);
          }}
          className="inline-flex cursor-pointer items-center gap-1 rounded-md border border-border bg-card px-2.5 py-1 text-xs font-medium text-foreground transition-colors hover:bg-muted"
        >
          <RotateCcw className="size-3" />
          重置演示
        </button>
      </div>
    </div>
  );
}
