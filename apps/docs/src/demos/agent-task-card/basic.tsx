"use client";

import { AgentTaskCard } from "@matt-ui/motion";
import { Button } from "@matt-ui/ui";
import { useEffect, useMemo, useState } from "react";
import { buildTaskDemoData, TASK_DEMO_STAGES } from "./data";

export default function AgentTaskCardBasicDemo() {
  const [stageIdx, setStageIdx] = useState(1);
  const [playing, setPlaying] = useState(true);
  const [notice, setNotice] = useState<string | null>(null);

  useEffect(() => {
    if (!playing) return;
    const timer = window.setInterval(
      () => setStageIdx((prev) => (prev + 1) % TASK_DEMO_STAGES.length),
      3200,
    );
    return () => window.clearInterval(timer);
  }, [playing]);

  const data = useMemo(() => buildTaskDemoData(stageIdx, setNotice), [stageIdx]);
  const stage = TASK_DEMO_STAGES[stageIdx]!;

  return (
    <div className="flex min-h-[340px] w-full flex-col items-center justify-center gap-3 p-4">
      <div className="flex flex-wrap items-center justify-center gap-2">
        <Button size="sm" variant="outline" onClick={() => setPlaying((prev) => !prev)}>
          {playing ? "暂停推进" : "继续推进"}
        </Button>
        <Button
          size="sm"
          variant="outline"
          onClick={() => setStageIdx((prev) => (prev + 1) % TASK_DEMO_STAGES.length)}
        >
          下一阶段
        </Button>
        <span className="text-xs text-muted-foreground">{stage.label}</span>
      </div>
      <AgentTaskCard data={data} defaultOpen />
      {notice ? <p className="m-0 text-xs text-muted-foreground">{notice}</p> : null}
    </div>
  );
}
