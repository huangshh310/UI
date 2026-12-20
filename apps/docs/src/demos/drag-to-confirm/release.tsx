"use client";

import { DragToConfirm } from "@matt-ui/motion";
import { RotateCcw } from "lucide-react";
import { useEffect, useRef, useState } from "react";

export default function DragToConfirmReleaseDemo() {
  const [phase, setPhase] = useState<"idle" | "loading" | "confirmed">("idle");
  const timerRef = useRef<ReturnType<typeof setTimeout>>(undefined);

  useEffect(() => () => clearTimeout(timerRef.current), []);

  const triggerRollback = () => {
    setPhase("loading");
    clearTimeout(timerRef.current);
    timerRef.current = setTimeout(() => setPhase("confirmed"), 900);
  };

  return (
    <div className="flex flex-col items-center gap-2.5">
      <DragToConfirm
        tone="destructive"
        icon={<RotateCcw className="size-4" aria-hidden="true" />}
        confirmed={phase === "confirmed"}
        loading={phase === "loading"}
        labels={{
          slide: "滑动触发全量边缘回滚",
          loading: "正在下发回滚指令…",
          confirmed: "已下发回滚指令",
        }}
        onConfirm={triggerRollback}
      />
      <div className="flex items-center gap-2 font-mono text-xs text-muted-foreground">
        <span>
          {phase === "loading"
            ? "等待边缘节点确认…"
            : phase === "confirmed"
              ? "回滚任务已进入队列"
              : "支持拖拽或聚焦滑块后按 Enter 确认"}
        </span>
        {phase === "confirmed" && (
          <button
            type="button"
            onClick={() => setPhase("idle")}
            className="cursor-pointer rounded-md border border-border bg-card px-2 py-0.5 text-foreground hover:bg-muted"
          >
            重置
          </button>
        )}
      </div>
    </div>
  );
}
