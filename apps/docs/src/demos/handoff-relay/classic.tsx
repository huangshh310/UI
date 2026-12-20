"use client";

import { HandoffRelay } from "@matt-ui/ui";
import { useState } from "react";
import { RELEASE_RELAY_DATA } from "./data";

export default function HandoffRelayClassic() {
  const [timeMs, setTimeMs] = useState(4800);

  return (
    <div className="mx-auto flex w-full max-w-[460px] flex-col gap-3">
      <HandoffRelay
        title="发布接力"
        task="外部受控时钟与 Classic 双层内井风格"
        surface="classic"
        data={RELEASE_RELAY_DATA}
        time={timeMs}
      />
      <label className="flex items-center gap-3 rounded-xl bg-muted/60 px-3 py-2 text-[12px] text-muted-foreground ring-1 ring-border">
        <span className="shrink-0 font-medium text-foreground">外部时钟</span>
        <input
          type="range"
          min={0}
          max={6200}
          step={200}
          value={timeMs}
          aria-label="外部时钟进度"
          onChange={(e) => setTimeMs(Number(e.target.value))}
          className="h-1.5 flex-1 cursor-pointer accent-primary"
        />
        <span className="w-10 text-right font-mono text-foreground tabular-nums">
          {(timeMs / 1000).toFixed(1)}s
        </span>
      </label>
    </div>
  );
}
