"use client";

import { AiResponse } from "@matt-ui/motion";
import { useState } from "react";
import { BASIC_RESPONSE } from "./data";

export default function AiResponseBasicDemo() {
  const [note, setNote] = useState<string | null>(null);

  return (
    <div className="flex w-full max-w-2xl flex-col gap-2">
      <AiResponse
        model="Matt Pro 4"
        modelBadge="200K"
        timestamp="0.8s"
        data={BASIC_RESPONSE}
        onRegenerate={() => setNote("已触发重新生成")}
        onFeedbackChange={(type) => setNote(type === "up" ? "已记录正向反馈" : "已记录改进建议")}
      />
      {note && (
        <p className="m-0 px-2 text-right font-mono text-[11px] text-muted-foreground">{note}</p>
      )}
    </div>
  );
}
