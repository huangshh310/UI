"use client";

import { JudgeBracket } from "@matt-ui/ui";
import { useState } from "react";
import { NOTICE_CONTENDERS, NOTICE_STREAM } from "./data";

export default function JudgeBracketLive() {
  const [count, setCount] = useState(0);
  const [selected, setSelected] = useState<string | null>(null);
  const finished = count === NOTICE_STREAM.length;
  return (
    <div className="mx-auto w-full min-w-0 max-w-[680px]">
      <JudgeBracket
        title="通知评审"
        task="写一条报表维护公告"
        data={{
          contenders: NOTICE_CONTENDERS,
          verdicts: Object.fromEntries(NOTICE_STREAM.slice(0, count)),
          judging: NOTICE_STREAM[count]?.[0],
        }}
        selectedMatch={selected}
        onSelectedMatchChange={setSelected}
      />
      <div className="mt-3 flex items-center justify-end gap-3">
        <span className="text-xs text-muted-foreground">
          {selected ? `固定查看 ${selected}` : "跟随当前评审"}
        </span>
        <button
          type="button"
          className="min-h-8 cursor-pointer rounded-lg bg-foreground px-3 text-xs text-card hover:bg-foreground/90 focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring pointer-coarse:min-h-11"
          onClick={() => {
            setCount(finished ? 0 : count + 1);
            if (finished) setSelected(null);
          }}
        >
          {finished ? "重新评审" : "接收下一条裁决"}
        </button>
      </div>
    </div>
  );
}
