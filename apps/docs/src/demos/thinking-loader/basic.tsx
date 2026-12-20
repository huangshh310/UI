"use client";

import { ThinkingLoader } from "@matt-ui/motion";
import { useEffect, useState } from "react";

const PHASES = [
  "正在拆解查询意图…",
  "正在检索知识库片段…",
  "正在校验引用一致性…",
  "正在整理结构化回答…",
] as const;

export function ThinkingLoaderBasic() {
  const [phaseIdx, setPhaseIdx] = useState(0);
  const [done, setDone] = useState(false);

  useEffect(() => {
    const timer = window.setInterval(() => {
      setPhaseIdx((prev) => {
        if (prev >= PHASES.length) {
          setDone(false);
          return 0;
        }
        const next = prev + 1;
        if (next === PHASES.length) setDone(true);
        return next;
      });
    }, 1700);
    return () => window.clearInterval(timer);
  }, []);

  return (
    <div className="mx-auto flex w-full max-w-[26rem] flex-col gap-3">
      <div className="self-end rounded-2xl rounded-br-md bg-muted/85 px-3.5 py-2 text-xs leading-5 text-foreground">
        对比 10 人销售团队的 CRM 方案，并检查当前开放商机。
      </div>
      <div className="flex items-center">
        <ThinkingLoader
          done={done}
          doneLabel="已思考 6 秒"
          phase={Math.min(phaseIdx, PHASES.length - 1)}
          phases={PHASES}
          variant="pill"
        />
      </div>
    </div>
  );
}
