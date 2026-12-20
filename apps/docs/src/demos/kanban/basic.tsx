"use client";

import { Kanban, type KanbanCardItem } from "@matt-ui/ui";
import { useRef, useState } from "react";
import { BASIC_COLUMNS, BASIC_TASKS } from "./data";

export default function KanbanBasicDemo() {
  const [message, setMessage] = useState("");
  const seq = useRef(0);

  return (
    <div className="grid w-full max-w-4xl gap-2">
      <Kanban
        defaultData={{ columns: BASIC_COLUMNS, items: BASIC_TASKS }}
        onMoveItem={({ cardId, toColumnId, toIndex }) =>
          setMessage(`卡片 ${cardId} 移至 ${toColumnId} 第 ${toIndex + 1} 位`)
        }
        onCardClick={(card) => setMessage(`打开「${card.title}」详情`)}
        onAddItem={({ columnId, title }): KanbanCardItem => {
          seq.current += 1;
          setMessage(`已创建「${title}」`);
          return { id: `new-${seq.current}`, columnId, title, priority: "medium" };
        }}
      />
      <output className="min-h-4 text-xs text-muted-foreground">{message}</output>
    </div>
  );
}
