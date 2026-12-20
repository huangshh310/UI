"use client";

import { Sortable } from "@matt-ui/motion";
import { CloudUpload, RotateCcw } from "lucide-react";
import { useRef, useState } from "react";
import { PIPELINE_TASKS } from "./data";

type SaveState = "idle" | "saving" | "failed";

export default function SortablePersistedDemo() {
  const [order, setOrder] = useState(PIPELINE_TASKS.map((task) => task.id));
  const [saveState, setSaveState] = useState<SaveState>("idle");
  const pendingTimer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

  /** 模拟服务端持久化：600ms 延迟，30% 概率失败，失败则回滚到旧顺序 */
  const handleOrderChange = (next: string[]) => {
    const previous = order;
    setOrder(next);
    setSaveState("saving");
    clearTimeout(pendingTimer.current);
    pendingTimer.current = setTimeout(() => {
      if (Math.random() < 0.3) {
        setOrder(previous);
        setSaveState("failed");
      } else {
        setSaveState("idle");
      }
    }, 600);
  };

  return (
    <div className="flex w-full max-w-sm flex-col gap-2">
      <Sortable
        ariaLabel="流水线任务顺序"
        data={PIPELINE_TASKS}
        showIndex
        value={order}
        onValueChange={handleOrderChange}
      />
      <div className="flex items-center gap-1.5 font-mono text-xs">
        {saveState === "saving" && (
          <span className="inline-flex items-center gap-1 text-muted-foreground">
            <CloudUpload className="size-3.5 animate-pulse" /> 正在保存顺序…
          </span>
        )}
        {saveState === "failed" && (
          <span className="inline-flex items-center gap-1 rounded-md bg-destructive/10 px-1.5 py-0.5 text-destructive dark:bg-destructive/20">
            <RotateCcw className="size-3" /> 保存失败，已回滚到上次顺序
          </span>
        )}
        {saveState === "idle" && (
          <span className="text-muted-foreground">顺序已保存（30% 概率模拟失败回滚）</span>
        )}
      </div>
    </div>
  );
}
